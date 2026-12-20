# Onset / Offset Rosetta

**One motif, several questions.** Find out what survives when you change the representation, observation rule or one declared intervention.

Open `web/motif.html` in a modern browser. The instrument runs locally, uses embedded recordings and needs no account or API key. Audio starts only when you press the audio player's play control.

## First five minutes

1. Select **A**, with both detectors at **2.5%** and **Original excerpt**. The measured event is at 630 ms, the cue at 600 ms and the gap is 30 ms.
2. Select **C**. The event is now at 600 ms and the cue at 570 ms. The same gap does not determine the same event onset.
3. Select **Snap event to a 120-tick grid**. Compare A and C again: A's gap becomes zero; C's remains 30 ms. Equal original gaps do not predict the same response to this intervention.
4. Restore **Original excerpt**, select **F** and change only the event detector from **2.5%** to **50%**. The same PCM recording produces a different measured onset. Hold the cue detector fixed to isolate the event observer.
5. Export the run JSON. Change exactly one setting and export again. Explain the question, changed setting, observed difference and scope before contributing your result.

This is an **open-book exercise**. All expected outcomes are visible. Do not use it as a blind participant evaluation without a separately designed protocol and unexposed materials.

## Run the original audit

From the toolkit root, with Python 3.10 or later:

```bash
python3 experiments/run.py
```

The runner needs only Python's standard library. It verifies the selected source archive and its member digests, extracts into a new `runs/motif-.../reference/` directory and executes the unchanged archived `audit.py`. It saves the original stdout/stderr, measured tables and a run record. It refuses to overwrite a nonempty output directory.

To choose a destination:

```bash
python3 experiments/run.py --output runs/my-first-reproduction
```

The expected end state is `LOCAL_CONFORMANCE_PASS`. This means agreement with the frozen synthetic fixture and its declared rules. It establishes neither independent acquisition nor a human perceptual effect.

## What the cases show

All programmed times use the original file origin. The period is 600 ms (100 BPM), with 480 MIDI ticks per period and 48,000 PCM samples per second. Here “offset” means **signed event minus cue**, not the end of a note.

| Case | Programmed event / cue | Original MIDI gap | PCM gap at 2.5% / 2.5% | PCM gap at 50% / 50% | Question |
| --- | --- | --- | --- | --- | --- |
| A | 630 / 600 ms | 30 ms | 30 ms | 30 ms | Late event |
| B | 600 / 600 ms | 0 ms | 0 ms | 0 ms | A after event snap |
| C | 600 / 570 ms | 30 ms | 30 ms | 30 ms | Earlier cue |
| D | 600 / 570 ms | 30 ms | 30 ms | 30 ms | C after a declared no-op event snap |
| E | 606 / 600 ms | 6.25 ms | 6 ms | 6 ms | Different encoding resolutions |
| F | 630 / 600 ms | 30 ms | 31.229167 ms | 55.916667 ms | Detector-sensitive event |

At 50%, the detected event and cue in A–E each move three samples after their programmed positions. Their gap hides this common delay. In F, changing only the event detector adds 1,188 samples (24.75 ms) to the measured gap; changing only the cue detector subtracts three samples.

C and D have identical retained WAV and MIDI bytes. Their declared operations differ. Endpoint equality cannot establish which operation actually occurred historically. A recipe declaration needs trustworthy execution evidence for that separate claim.

## Browser adapter and original source

The original `NT-ROSETTA-ONSET-001.zip` supplied the frozen PCM and MIDI fixtures, receipts, observation contract, audit, binary-trace seed and expected tables. `onset-offset/reference.zip` contains a selected subset. The selected `audit.py` and `seed.py`, fixture bytes, receipt data and tables are unchanged. The manifest was narrowed to fixture metadata and scope; legacy judge and handoff fields were omitted. `onset-offset/sources.json` records the source archive digest, upstream source commit and per-file relationships.

The standalone reference ZIP also includes the release's `LICENSE`, `LICENSE-CONTENT.md` and `NOTICE.md`, copied byte for byte from the toolkit root. These preserve the Apache-2.0 code licence, CC-BY-4.0 content licence and attribution when the reference bundle is downloaded separately.

The browser interface is a new adapter. It decodes exact stereo excerpts from **500–800 ms** of the retained WAVs. Its threshold results are checked against the full-recording audit for all 24 case/threshold combinations at the first occurrence. The original audit verifies all eight occurrences in each full fixture.

Browser interventions translate PCM samples. They do not rerun the MIDI encoder. The table keeps the **original MIDI readback** visibly separate from the transformed PCM measurements. Each intervention starts from the original excerpt; selections do not compose.

The browser exports the experiment-specific profile `neverthought.motif.run.v0.1`. It records the original source identities, available observation window, detector rules, intervention, programmed positions, measured positions and current limits. When available, Web Crypto computes a digest of the exact derived WAV bytes. A browser without that capability exports an explicit `UNAVAILABLE` digest state. Neither case supplies an independent witness or external authority.

## Rebuild and verify the browser adapter

With Python 3.10+ and Node.js 18+:

```bash
python3 experiments/onset-offset/build_browser_data.py
node experiments/check-motif.cjs
```

The builder reads the selected reference ZIP and reconstructs `web/motif-data.js` directly from the frozen WAV bytes. It also extracts the 24 first-occurrence reference rows into `onset-offset/expected-readings.json`.

The Node check compares those rows to the adapter's measurements and verifies exact baseline excerpt identity. It checks 72 declared transformation conditions, A/C query dependence, C/D identical bytes, E's encoding mismatch, F's observer dependence, missing-hit handling and export limits. These are correlated development checks, not independent trials. Browser interaction and rendering require their own inspection.

## What this experiment does not establish

- A first accepted sample does not establish the beginning of a physical process.
- A threshold that depends on the entire available recording is retrospective; its timestamp does not prove an observer knew the result at that time.
- A synthetic timing difference is not an audibility, musical-significance or human-agency result.
- Two readers of the same controlled fixtures do not automatically supply independent evidence.
- These records do not authorize physical actions and do not automatically acquire standing in another runtime.

## Useful contributions

Bring a reproduction, a counterexample, a new observer, a representation adapter or a smaller implementation. Include the exact source version, changed variable, retained signal/clock convention, run exports, expected and observed outcomes, and what your result permits us to conclude. State who acquired the observations and which dependencies are shared. Keep a disagreement or missing observation visible rather than replacing it with zero or an assumed pass.
