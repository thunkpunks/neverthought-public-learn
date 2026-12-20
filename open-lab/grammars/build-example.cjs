/* Generate the schema example from the actual adapter and current retained data. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
require('../web/motif-data.js');
const motif = require('../web/motif-core.js');
const data = globalThis.NeverthoughtMotifData;
if (!data) throw new Error('motif-data.js did not expose NeverthoughtMotifData.');
const result = motif.evaluate(data.fixtures.A, 2.5, 2.5, 'identity');
const derived = crypto.createHash('sha256').update(motif.waveBytes(result.tracks)).digest('hex');
const example = motif.makeRecord(data, 'A', result, {
  run_id: 'EXAMPLE-A-IDENTITY-025',
  recorded_at: '2026-12-20T00:00:00Z',
  derived_wav_sha256: derived
});
fs.writeFileSync(path.join(__dirname, 'motif-run.example.json'), JSON.stringify(example, null, 2) + '\n');
console.log('Generated motif-run.example.json from the current fixture and adapter.');
