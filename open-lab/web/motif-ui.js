(function () {
  'use strict';
  const core = globalThis.NeverthoughtMotif, data = globalThis.NeverthoughtMotifData;
  const $ = id => document.getElementById(id);
  const descriptions = {
    A: ['Late event', 'The programmed event follows its cue by 24 ticks: 30 ms, or 1/20 of a period.', 'In the original excerpts, A and C have the same signed gap at different positions. Snap only the event and compare their different responses in the table.'],
    B: ['A after event quantisation', 'The event in A has been snapped to the cue’s grid position. Its programmed gap is zero.', 'Compare B with C. Their events share a programmed position, but the cue and signed gap differ.'],
    C: ['Earlier cue', 'The event is already on the grid. Moving its cue earlier produces the same programmed gap as A.', 'Compare C with D. Their retained audio and MIDI bytes agree; endpoint agreement does not identify which operation actually occurred.'],
    D: ['C after a no-op event snap', 'The declared operation snaps the event already on the grid. These fixture bytes remain unchanged.', 'The declared recipe differs from C while the retained bytes agree. A declaration of an operation is not independent evidence of historical execution.'],
    E: ['A difference in encoding resolution', 'A programmed 6 ms gap is 4.8 MIDI ticks. The frozen MIDI rounds it to five ticks, or 6.25 ms.', 'The original MIDI and PCM readbacks differ in resolution. Keep the representation and requested precision attached to the result.'],
    F: ['A detector-sensitive event', 'A and F share their MIDI timing. F has a different event waveform and its first accepted sample depends strongly on the detector.', 'Change only the event detector. The PCM bytes stay fixed while the measured onset and gap change. This demonstrates method dependence, not human perception.']
  };
  let key = 'A', current, audioURL, audioIdentity;
  const ms = samples => samples === null ? 'undefined' : (samples / 48).toFixed(3);
  function reportError(error) {$('error').style.display = 'block'; $('error').textContent = error.message || String(error);}
  function settings() {return [Number($('eventThreshold').value), Number($('cueThreshold').value), $('operation').value];}
  function draw() {
    const canvas = $('waveform'), ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(320, canvas.clientWidth), height = canvas.clientHeight;
    canvas.width = width * ratio; canvas.height = height * ratio;
    const ctx = canvas.getContext('2d'); ctx.scale(ratio, ratio);
    const start = 550 * 48, end = 835 * 48, left = 12, right = width - 12;
    const x = sample => left + (sample - start) / (end - start) * (right - left);
    ctx.font = '11px system-ui'; ctx.textAlign = 'center';
    for (let t = 560; t <= 820; t += width < 500 ? 40 : 20) {ctx.fillStyle = '#284e4b';ctx.fillRect(x(t * 48), 16, 1, height - 42);ctx.fillStyle = '#bcd0c6';ctx.fillText(t + ' ms', x(t * 48), height - 6);}
    ['event', 'cue'].forEach((name, index) => {
      const values = current.tracks[name], p = core.peak(values), center = index ? height * .67 : height * .25, amplitude = height * .16;
      ctx.strokeStyle = index ? '#83dfc8' : '#ffda85';ctx.lineWidth = 1.2;ctx.beginPath();
      let started = false;
      for (let sample = start; sample < Math.min(end, core.ORIGIN + values.length); sample++) {const point = center - (p ? values[sample - core.ORIGIN] / p : 0) * amplitude; if (!started) {ctx.moveTo(x(sample), point);started=true;}else ctx.lineTo(x(sample), point);}
      ctx.stroke(); const observed = current.measured[name + '_sample'];
      ctx.fillStyle = ctx.strokeStyle; if (observed !== null) ctx.fillRect(x(observed) - 1.5, center - amplitude - 5, 3, 2 * amplitude + 10);
      ctx.save();ctx.setLineDash([3, 4]);ctx.strokeStyle='#e9efe1';ctx.beginPath();const declared=x(current.programmed[name+'_sample']);ctx.moveTo(declared,center-amplitude-5);ctx.lineTo(declared,center+amplitude+5);ctx.stroke();ctx.restore();
      ctx.textAlign='left';ctx.fillText(name.toUpperCase(), 16, center - amplitude - 12);ctx.textAlign='center';
    });
  }
  function render() {
    try {
      $('error').style.display='none';const [eventPercent, cuePercent, operation] = settings();
      current = core.evaluate(data.fixtures[key], eventPercent, cuePercent, operation);
      $('caseTitle').textContent = key + ' / ' + descriptions[key][0];
      $('caseDescription').textContent=descriptions[key][1];$('observationNote').textContent=descriptions[key][2];
      for(const button of $('receipts').children)button.setAttribute('aria-pressed',String(button.dataset.case===key));
      $('eventValue').textContent=ms(current.measured.event_sample);$('cueValue').textContent=ms(current.measured.cue_sample);$('gapValue').textContent=ms(current.measured.gap_samples);
      $('operationLabel').textContent=core.operations[operation]+' · event '+eventPercent+'% / cue '+cuePercent+'%';
      $('delayExplanation').textContent='Detector delay in samples: event '+current.measured.event_delay_samples+' − cue '+current.measured.cue_delay_samples+' = gap error '+current.measured.gap_error_samples+'. Solid = detected; dashed = programmed.';
      const identity=key+':'+operation;
      if(audioIdentity!==identity){if(audioURL)URL.revokeObjectURL(audioURL);audioURL=URL.createObjectURL(new Blob([core.waveBytes(current.tracks)],{type:'audio/wav'}));$('audio').src=audioURL;audioIdentity=identity;}
      $('comparison').replaceChildren();
      for(const id of Object.keys(data.fixtures)){
        const result=core.evaluate(data.fixtures[id],eventPercent,cuePercent,operation),fixture=data.fixtures[id];
        const tr=document.createElement('tr');if(id===key)tr.className='current';
        const values=[id,ms(result.programmed.gap_samples)+' ms',((fixture.midi_event_tick-fixture.midi_cue_tick)*1.25).toFixed(3)+' ms',ms(result.measured.gap_samples)+' ms',descriptions[id][0]];
        for(const value of values){const td=document.createElement('td');td.textContent=value;tr.appendChild(td);} $('comparison').appendChild(tr);
      }
      $('exportStatus').textContent='';draw();
    }catch(error){reportError(error);}
  }
  function download(bytes, filename, type){const url=URL.createObjectURL(new Blob([bytes],{type}));const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);}
  async function digest(bytes){if(!globalThis.crypto?.subtle)return null;const result=await crypto.subtle.digest('SHA-256',bytes);return Array.from(new Uint8Array(result),x=>x.toString(16).padStart(2,'0')).join('');}
  for(const id of Object.keys(data.fixtures)){const b=document.createElement('button');b.type='button';b.textContent=id;b.dataset.case=id;b.setAttribute('aria-label','Select case '+id+': '+descriptions[id][0]);b.onclick=()=>{key=id;render();};$('receipts').appendChild(b);}
  for(const id of ['eventThreshold','cueThreshold','operation'])$(id).addEventListener('change',render);
  $('reset').onclick=()=>{key='A';$('eventThreshold').value=$('cueThreshold').value='2.5';$('operation').value='identity';render();};
  $('exportWAV').onclick=()=>{download(core.waveBytes(current.tracks),'neverthought-motif-'+key+'-'+current.operation+'.wav','audio/wav');$('exportStatus').textContent='WAV download requested. The run JSON can bind these same PCM bytes.';};
  $('exportJSON').onclick=async()=>{const button=$('exportJSON');button.disabled=true;try{const captured=current,capturedKey=key;const checksum=await digest(core.waveBytes(captured.tracks));const record=core.makeRecord(data,capturedKey,captured,{derived_wav_sha256:checksum});download(JSON.stringify(record,null,2)+'\n',record.run_id+'.json','application/json');$('exportStatus').textContent=checksum?'Run JSON exported with a digest of the derived WAV bytes.':'Run JSON exported. This browser could not compute a digest; digest_status is UNAVAILABLE.';}catch(error){reportError(error);}finally{button.disabled=false;}};
  for(const button of document.querySelectorAll('[data-preset]'))button.onclick=()=>{const preset=button.dataset.preset;key=preset==='observer'?'F':'A';$('eventThreshold').value=$('cueThreshold').value='2.5';$('operation').value=preset==='translation'?'translate_both_24_ticks':'identity';render();$('receipts').scrollIntoView({block:'center',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});};
  window.addEventListener('resize',()=>{if(current)draw();});render();
})();
