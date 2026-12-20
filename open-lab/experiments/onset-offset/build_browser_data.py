"""Build browser excerpts directly from the frozen WAV fixtures. Standard library only."""
from fractions import Fraction
import base64
import csv
import hashlib
import io
import json
from pathlib import Path
import wave
import zipfile

directory = Path(__file__).resolve().parent
project = directory.parents[1]
provenance = json.loads((directory / 'sources.json').read_text())
archive = directory / 'reference.zip'
assert hashlib.sha256(archive.read_bytes()).hexdigest() == provenance['reference_zip_sha256']
records = {}
with zipfile.ZipFile(archive) as source:
    expected = [{k: (int(v) if k not in ('case', 'event_pct', 'cue_pct', 'gap_ms') else float(v) if k != 'case' else v)
                 for k, v in row.items()}
                for row in csv.DictReader(io.StringIO(source.read('measurements.csv').decode())) if row['repeat'] == '1']
    manifest = json.loads(source.read('manifest.v1.json'))
    digests = {item['href'].split('/')[-1]: item['sha256'] for item in manifest['fixtures']}
    for receipt in json.loads(source.read('receipts.v1.json'))['receipts']:
        name = receipt['destination']['sha256'][:8] + ('s' if receipt['id'] == 'F' else '') + '.wav'
        full = source.read('fixtures/' + name)
        assert hashlib.sha256(full).hexdigest() == digests[name]
        with wave.open(io.BytesIO(full), 'rb') as wav:
            assert (wav.getframerate(), wav.getnchannels(), wav.getsampwidth()) == (48000, 2, 2)
            wav.setpos(24000)
            frames = wav.readframes(14400)
        stream = io.BytesIO()
        with wave.open(stream, 'wb') as wav:
            wav.setnchannels(2)
            wav.setsampwidth(2)
            wav.setframerate(48000)
            wav.writeframes(frames)
        clip = stream.getvalue()
        event = Fraction(receipt['source']['event']) + 1
        cue = Fraction(receipt['source']['reference']) + 1
        if receipt['transform']['name'] == 'quantise':
            event = Fraction(round(event * 4), 4)
        records[receipt['id']] = {
            'id': receipt['id'],
            'programmed_event_sample': int(event * 28800),
            'programmed_cue_sample': int(cue * 28800),
            'midi_event_tick': receipt['measurement']['event_first_tick'],
            'midi_cue_tick': receipt['measurement']['reference_first_tick'],
            'midi_offset': receipt['measurement']['offset'],
            'declared_source_operation': receipt['transform']['name'],
            'source_wav_sha256': digests[name],
            'source_midi_sha256': receipt['destination']['sha256'],
            'excerpt_wav_sha256': hashlib.sha256(clip).hexdigest(),
            'excerpt_start_sample': 24000,
            'excerpt_frames': 14400,
            'clip_base64': base64.b64encode(clip).decode()
        }
data = {
    'source_commit': provenance['source_commit'],
    'reference_archive_sha256': provenance['reference_zip_sha256'],
    'sample_rate': 48000,
    'period_samples': 28800,
    'period_ticks': 480,
    'fixtures': records
}
target = project / 'web' / 'motif-data.js'
target.parent.mkdir(exist_ok=True)
target.write_text('/* Generated from reference.zip by build_browser_data.py. Original PCM, 500–800 ms. */\n' +
                  'globalThis.NeverthoughtMotifData = ' + json.dumps(data, separators=(',', ':')) + ';\n')
(directory / 'expected-readings.json').write_text(json.dumps(expected, indent=2) + '\n')
print('Wrote ' + str(target))
