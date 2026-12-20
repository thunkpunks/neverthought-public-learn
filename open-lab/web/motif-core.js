/* Neverthought Open Lab. A browser adapter for the frozen Onset/Offset Rosetta fixture. */
(function (global) {
  'use strict';
  const RATE = 48000, PERIOD = 28800, TICKS = 480, ORIGIN = 24000;
  const operations = {
    identity: 'Original excerpt',
    event_plus_one_tick: 'Move event +1 tick',
    translate_both_24_ticks: 'Move event and cue +24 ticks',
    event_snap_120_ticks: 'Snap event to a 120-tick grid'
  };
  function roundEven(value) {
    const floor = Math.floor(value), remainder = value - floor;
    return remainder < .5 ? floor : remainder > .5 ? floor + 1 : floor % 2 === 0 ? floor : floor + 1;
  }
  function decodeWave(encoded) {
    const binary = atob(encoded), bytes = Uint8Array.from(binary, x => x.charCodeAt(0));
    const view = new DataView(bytes.buffer);
    if (view.getUint32(24, true) !== RATE || view.getUint16(22, true) !== 2 || view.getUint16(34, true) !== 16 || bytes.length !== 57644) throw new Error('Unexpected reference excerpt format.');
    const cue = new Int16Array(14400), event = new Int16Array(14400);
    for (let i = 0; i < 14400; i++) {
      cue[i] = view.getInt16(44 + 4 * i, true);
      event[i] = view.getInt16(46 + 4 * i, true);
    }
    return {event, cue};
  }
  function peak(values) {
    let p = 0;
    for (const value of values) p = Math.max(p, Math.abs(value));
    return p;
  }
  function firstHit(values, thresholdPercent) {
    if (![2.5, 50].includes(thresholdPercent)) throw new Error('Use one of the audited detector thresholds.');
    const p = peak(values);
    if (p === 0) return null;
    const threshold = p * thresholdPercent / 100;
    for (let i = 0; i < values.length; i++) if (Math.abs(values[i]) > threshold) return ORIGIN + i;
    return null;
  }
  function shift(values, amount, length) {
    const next = new Int16Array(length);
    for (let i = 0; i < values.length; i++) {
      const destination = i + amount;
      if (destination >= 0 && destination < length) next[destination] = values[i];
      else if (values[i] !== 0) throw new Error('This intervention would crop nonzero samples.');
    }
    return next;
  }
  function evaluate(fixture, eventPercent, cuePercent, operation = 'identity') {
    if (!Object.hasOwn(operations, operation)) throw new Error('Unknown intervention.');
    let eventShift = 0, cueShift = 0;
    if (operation === 'event_plus_one_tick') eventShift = PERIOD / TICKS;
    if (operation === 'translate_both_24_ticks') eventShift = cueShift = 24 * PERIOD / TICKS;
    if (operation === 'event_snap_120_ticks') {
      const grid = 120 * PERIOD / TICKS;
      eventShift = roundEven(fixture.programmed_event_sample / grid) * grid - fixture.programmed_event_sample;
    }
    const decoded = decodeWave(fixture.clip_base64);
    const length = decoded.event.length + Math.max(0, eventShift, cueShift);
    const tracks = {event: shift(decoded.event, eventShift, length), cue: shift(decoded.cue, cueShift, length)};
    const e = firstHit(tracks.event, eventPercent), r = firstHit(tracks.cue, cuePercent);
    const E = fixture.programmed_event_sample + eventShift, R = fixture.programmed_cue_sample + cueShift;
    const gap = e === null || r === null ? null : e - r;
    return {
      tracks, operation, event_percent: eventPercent, cue_percent: cuePercent,
      sample_shifts: {event: eventShift, cue: cueShift},
      programmed: {event_sample: E, cue_sample: R, gap_samples: E - R},
      measured: {event_sample: e, cue_sample: r, gap_samples: gap,
        event_delay_samples: e === null ? null : e - E,
        cue_delay_samples: r === null ? null : r - R,
        gap_error_samples: gap === null ? null : gap - (E - R)}
    };
  }
  function waveBytes(tracks) {
    const length = tracks.event.length;
    if (tracks.cue.length !== length) throw new Error('Channel lengths differ.');
    const buffer = new ArrayBuffer(44 + length * 4), view = new DataView(buffer);
    function ascii(offset, value) {for (let i = 0; i < value.length; i++) view.setUint8(offset + i, value.charCodeAt(i));}
    ascii(0, 'RIFF'); view.setUint32(4, buffer.byteLength - 8, true); ascii(8, 'WAVE'); ascii(12, 'fmt ');
    view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 2, true);
    view.setUint32(24, RATE, true); view.setUint32(28, RATE * 4, true); view.setUint16(32, 4, true); view.setUint16(34, 16, true);
    ascii(36, 'data'); view.setUint32(40, length * 4, true);
    for (let i = 0; i < length; i++) {view.setInt16(44 + 4 * i, tracks.cue[i], true); view.setInt16(46 + 4 * i, tracks.event[i], true);}
    return new Uint8Array(buffer);
  }
  function makeRecord(data, key, result, options = {}) {
    const fixture = data.fixtures[key];
    const at = options.recorded_at || new Date().toISOString();
    return {
      schema: 'neverthought.motif.run.v0.1',
      run_id: options.run_id || 'motif-' + at.replace(/[^0-9]/g, '') + '-' + key,
      recorded_at: at,
      experiment: 'NT-ROSETTA-ONSET-OFFSET',
      adapter_version: '0.1.0',
      fixture: {id: key, source_commit: data.source_commit,
        reference_archive_sha256: data.reference_archive_sha256,
        original_wav_sha256: fixture.source_wav_sha256, original_midi_sha256: fixture.source_midi_sha256,
        original_excerpt_wav_sha256: fixture.excerpt_wav_sha256,
        declared_source_operation: fixture.declared_source_operation},
      observation_rule: {kind: 'first_absolute_PCM_sample_strictly_greater_than_channel_peak_fraction',
        event_percent: result.event_percent, cue_percent: result.cue_percent,
        peak_basis: 'entire_available_excerpt', sample_rate_hz: RATE,
        origin_sample: ORIGIN, window_frames: result.tracks.event.length, period_samples: PERIOD},
      intervention: {name: result.operation, sample_shifts: result.sample_shifts,
        note: 'One adapter operation applied to the original excerpt; changes do not compose across selections.'},
      programmed: result.programmed,
      measured: result.measured,
      derived_wav: {sha256: options.derived_wav_sha256 ?? null,
        digest_status: options.derived_wav_sha256 ? 'COMPUTED_ON_EXPORTED_PCM' : 'UNAVAILABLE',
        bytes: 44 + result.tracks.event.length * 4},
      footing: {regime: 'in_silico', acquisition: 'frozen_synthetic_PCM_fixture',
        observer: 'motif-core.js local browser adapter', independence: 'NOT_ESTABLISHED'},
      standing: {kind: 'LOCAL_MEASUREMENT', external_authority: 'NOT_ASSESSED',
        perceptual_claim: 'NOT_TESTED', physical_effect: 'NOT_TESTED'},
      limits: ['Open-book exercise; not a blind evaluation.',
        'A first accepted sample does not establish when a physical process began.',
        'No human audibility, musical significance or live timing claim.',
        'A digest identifies exported bytes; it does not independently witness the measurement.']
    };
  }
  const api = {RATE, PERIOD, TICKS, ORIGIN, operations, roundEven, decodeWave, peak, firstHit, evaluate, waveBytes, makeRecord};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.NeverthoughtMotif = api;
})(globalThis);
