#!/usr/bin/env python3
"""Check publication boundaries, source identities and local links after build.py.

Copyright 2026 Mebs Loghdey and contributors. SPDX-License-Identifier: Apache-2.0
"""
from __future__ import annotations

import hashlib
import json
import re
import zipfile
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"


class Links(HTMLParser):
    def __init__(self):
        super().__init__(); self.links = []
    def handle_starttag(self, tag, attrs):
        data = dict(attrs)
        for key in ("href", "src"):
            if key in data:
                self.links.append(data[key])


def main():
    manifest = json.loads((DIST / "manifest.json").read_text())
    archive = DIST / manifest["source_archive"]["path"]
    assert hashlib.sha256(archive.read_bytes()).hexdigest() == manifest["source_archive"]["sha256"]
    prefix = "neverthought-open-lab-" + manifest["version"] + "/"
    with zipfile.ZipFile(archive) as zf:
        names = zf.namelist()
        assert len(names) == len(set(names)), "Duplicate source members"
        assert all(n.startswith(prefix) and ".." not in Path(n).parts for n in names)
        forbidden = {".working", ".git", ".openai", "runs", "__pycache__", ".env", ".codex"}
        assert not any(forbidden.intersection(Path(n).parts) for n in names), "Private/build state in source archive"
        for item in manifest["files"]:
            data = zf.read(prefix + item["path"])
            assert hashlib.sha256(data).hexdigest() == item["sha256"], item["path"]
        assert prefix + "LICENSE" in names
        assert prefix + "LICENSE-CONTENT.md" in names
        assert prefix + "NOTICE.md" in names
    reference = ROOT / "experiments/onset-offset/reference.zip"
    with zipfile.ZipFile(reference) as zf:
        bundled = set(zf.namelist())
        assert {"LICENSE", "LICENSE-CONTENT.md", "NOTICE.md"}.issubset(bundled), "Standalone reference download needs its licences and notice"
    parsed_json = 0
    for path in DIST.rglob("*.json"):
        json.loads(path.read_text(encoding="utf-8")); parsed_json += 1
    broken = []
    link_count = 0
    # Source snapshots may refer to files elsewhere in their original repository.
    # Check the newly authored visitor routes; their links must work in this release.
    pages = [DIST / "index.html", DIST / "web/motif.html"]
    pages += list((DIST / "docs").glob("*.html"))
    pages += [DIST / n for n in ("README.html", "CONTRIBUTING.html", "AGENTS.html", "NOTICE.html", "LICENSE-CONTENT.html", "experiments/README.html")]
    for page in pages:
        assert page.is_file(), f"Missing visitor page: {page}"
        parser = Links(); parser.feed(page.read_text(encoding="utf-8"))
        for link in parser.links:
            url = urlsplit(link)
            if url.scheme or url.netloc or not url.path:
                continue
            target = (DIST / unquote(url.path).lstrip("/")) if url.path.startswith("/") else (page.parent / unquote(url.path))
            target = target.resolve()
            if target.is_dir():
                target /= "index.html"
            link_count += 1
            if not target.is_relative_to(DIST.resolve()) or not target.is_file():
                broken.append((str(page.relative_to(DIST)), link))
    assert not broken, "Broken local routes: " + json.dumps(broken)
    secret_patterns = [r"gh[pousr]_[A-Za-z0-9]{30,}", r"sk-[A-Za-z0-9]{30,}", r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----"]
    for item in manifest["files"]:
        path = ROOT / item["path"]
        if path.suffix not in {".zip", ".wav", ".mid", ".png"}:
            value = path.read_text(encoding="utf-8")
            assert not any(re.search(pattern, value) for pattern in secret_patterns), f"Credential-like content in {item['path']}"
    print(json.dumps({"status": "PASS", "source_members": len(names), "json_files": parsed_json, "local_visitor_links": link_count, "standalone_reference_licences": "PRESENT", "private_state": "EXCLUDED", "scope": "Publication and local integrity checks; not an independent scientific validation."}, indent=2))


if __name__ == "__main__":
    main()
