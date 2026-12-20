#!/usr/bin/env python3
"""Replay the frozen Onset/Offset Rosetta audit using only Python's standard library."""
from __future__ import annotations

import argparse
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import zipfile


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, help='A new or empty output directory (default: runs/motif-UTC-time)')
    args = parser.parse_args()
    project = Path(__file__).resolve().parents[1]
    source = project / 'experiments' / 'onset-offset'
    archive = source / 'reference.zip'
    provenance = json.loads((source / 'sources.json').read_text())
    if hashlib.sha256(archive.read_bytes()).hexdigest() != provenance['reference_zip_sha256']:
        raise SystemExit('Reference archive does not match sources.json; replay withheld.')
    stamp = datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')
    output = (args.output or project / 'runs' / ('motif-' + stamp)).resolve()
    if output.exists() and any(output.iterdir()):
        raise SystemExit('Output directory must be new or empty; existing results were not changed.')
    output.mkdir(parents=True, exist_ok=True)
    reference = output / 'reference'
    reference.mkdir()
    with zipfile.ZipFile(archive) as bundle:
        expected = {item['path']: item['sha256'] for item in provenance['files']}
        if set(bundle.namelist()) != set(expected):
            raise SystemExit('Archive inventory differs from sources.json.')
        for name, digest in expected.items():
            content = bundle.read(name)
            if hashlib.sha256(content).hexdigest() != digest:
                raise SystemExit('Reference member differs: ' + name)
            target = (reference / name).resolve()
            if not target.is_relative_to(reference.resolve()):
                raise SystemExit('Invalid archive member path.')
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(content)
    result = subprocess.run([sys.executable, str(reference / 'audit.py')], cwd=reference, text=True, capture_output=True)
    (output / 'audit.stdout.txt').write_text(result.stdout)
    (output / 'audit.stderr.txt').write_text(result.stderr)
    receipt = {
        'schema': 'neverthought.motif.audit.v0.1',
        'run_id': 'motif-' + stamp,
        'recorded_at': datetime.now(timezone.utc).isoformat(),
        'experiment': 'NT-ROSETTA-ONSET-001',
        'status': 'LOCAL_CONFORMANCE_PASS' if result.returncode == 0 else 'LOCAL_CONFORMANCE_FAIL',
        'source_commit': provenance['source_commit'],
        'reference_archive_sha256': provenance['reference_zip_sha256'],
        'python': sys.version.split()[0],
        'command': [sys.executable, 'audit.py'],
        'returncode': result.returncode,
        'outputs': {name: hashlib.sha256((reference / name).read_bytes()).hexdigest() for name in ('measurements.csv', 'subsets.csv')},
        'scope': 'Frozen synthetic fixtures and declared observation rules. These are correlated development checks, not independent trials.',
        'independence': 'NOT_ESTABLISHED',
        'perceptual_result': 'NOT_TESTED',
        'physical_effect': 'NOT_TESTED',
        'external_authority': 'NOT_ASSESSED'
    }
    (output / 'run.json').write_text(json.dumps(receipt, indent=2) + '\n')
    print(result.stdout, end='')
    if result.stderr:
        print(result.stderr, file=sys.stderr, end='')
    print('\n' + receipt['status'])
    print('Results: ' + str(output))
    print('Next: open web/motif.html, change one detector or intervention, then export that run.')
    return result.returncode


if __name__ == '__main__':
    raise SystemExit(main())
