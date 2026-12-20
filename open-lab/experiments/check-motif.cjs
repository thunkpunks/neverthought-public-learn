'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.join(__dirname,'..');
require(path.join(root,'web/motif-data.js'));
const data=globalThis.NeverthoughtMotifData,core=require(path.join(root,'web/motif-core.js'));
const rows=JSON.parse(fs.readFileSync(path.join(__dirname,'onset-offset/expected-readings.json'),'utf8'));
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
let count=0;
for(const row of rows){
  const f=data.fixtures[row.case],r=core.evaluate(f,row.event_pct,row.cue_pct);
  assert.equal(r.measured.event_sample,row.e);assert.equal(r.measured.cue_sample,row.r);assert.equal(r.measured.gap_samples,row.gap);
  assert.equal(r.measured.gap_error_samples,row.bias);assert.equal(r.programmed.event_sample,row.E);assert.equal(r.programmed.cue_sample,row.R);
  assert.equal(sha(core.waveBytes(r.tracks)),f.excerpt_wav_sha256);count++;
}
console.log(count+' frozen first-occurrence rows match the archived full-WAV audit; identity excerpts retain their exact bytes.');
for(const f of Object.values(data.fixtures)){
 for(const event of [2.5,50])for(const cue of [2.5,50]){
  const baseline=core.evaluate(f,event,cue),shifted=core.evaluate(f,event,cue,'translate_both_24_ticks');
  assert.equal(shifted.measured.event_sample,baseline.measured.event_sample+1440);assert.equal(shifted.measured.cue_sample,baseline.measured.cue_sample+1440);assert.equal(shifted.measured.gap_samples,baseline.measured.gap_samples);
  const moved=core.evaluate(f,event,cue,'event_plus_one_tick');assert.equal(moved.measured.gap_samples,baseline.measured.gap_samples+60);assert.equal(moved.measured.cue_sample,baseline.measured.cue_sample);
  const snapped=core.evaluate(f,event,cue,'event_snap_120_ticks');assert.equal(snapped.programmed.event_sample,28800);assert.equal(snapped.measured.gap_samples,baseline.measured.gap_samples+28800-f.programmed_event_sample);
 }
}
console.log('72 transformed conditions preserve the declared PCM translation relations.');
const A=core.evaluate(data.fixtures.A,2.5,2.5),C=core.evaluate(data.fixtures.C,2.5,2.5),D=core.evaluate(data.fixtures.D,2.5,2.5);
assert.equal(A.measured.gap_samples,C.measured.gap_samples);assert.notEqual(A.measured.event_sample,C.measured.event_sample);
assert.deepEqual(core.waveBytes(C.tracks),core.waveBytes(D.tracks));
assert.notEqual(data.fixtures.C.declared_source_operation,data.fixtures.D.declared_source_operation);
assert.equal(core.evaluate(data.fixtures.A,2.5,2.5,'event_snap_120_ticks').measured.gap_samples,0);
assert.equal(core.evaluate(data.fixtures.C,2.5,2.5,'event_snap_120_ticks').measured.gap_samples,1440);
assert.equal(core.evaluate(data.fixtures.F,50,2.5).measured.gap_samples-core.evaluate(data.fixtures.F,2.5,2.5).measured.gap_samples,1188);
assert.equal(core.evaluate(data.fixtures.E,2.5,2.5).measured.gap_samples,288);assert.equal((data.fixtures.E.midi_event_tick-data.fixtures.E.midi_cue_tick)*60,300);
console.log('A/C query loss, C/D unchanged bytes, F detector dependence and E encoding mismatch remain visible.');
assert.equal(core.firstHit(new Int16Array(5),2.5),null);assert.throws(()=>core.firstHit([1],-2));assert.throws(()=>core.evaluate(data.fixtures.A,2.5,2.5,'unknown'));
assert.deepEqual([.5,1.5,2.5,-.5,-1.5].map(core.roundEven),[0,2,2,0,-2]);
const record=core.makeRecord(data,'A',A,{recorded_at:'2026-12-20T00:00:00Z',run_id:'test',derived_wav_sha256:sha(core.waveBytes(A.tracks))});
assert.equal(record.schema,'neverthought.motif.run.v0.1');assert.equal(record.footing.independence,'NOT_ESTABLISHED');assert.equal(record.standing.external_authority,'NOT_ASSESSED');assert.equal(record.derived_wav.sha256,data.fixtures.A.excerpt_wav_sha256);assert.equal(record.measured.gap_samples,1440);
const unavailable=core.makeRecord(data,'A',A);assert.equal(unavailable.derived_wav.sha256,null);assert.equal(unavailable.derived_wav.digest_status,'UNAVAILABLE');
console.log('Missing hits, invalid settings, tie rounding and bounded run exports behave as specified.');
console.log('PASS — local development checks; no browser rendering, listener study or independent witness is established by this command.');
