#!/usr/bin/env python3
"""Build the static Open Lab and its deterministic source ZIP. Standard library only.

Copyright 2026 Mebs Loghdey and contributors. SPDX-License-Identifier: Apache-2.0
"""
from __future__ import annotations

import hashlib
import html
import json
import re
import shutil
import zipfile
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
VERSION = "0.1.0"
ORIGIN = "https://neverthought-open-lab.mebsloghdey.chatgpt.site"
SOURCE_URL = "https://github.com/thunkpunks/neverthought-public-learn/tree/main/open-lab"
ISSUES_URL = "https://github.com/thunkpunks/neverthought-public-learn/issues/new"
ROOT_FILES = (".gitignore", "README.md", "LICENSE", "LICENSE-CONTENT.md", "NOTICE.md", "CONTRIBUTING.md", "AGENTS.md", "CITATION.cff", "CHANGELOG.md", "release-verification.json")
PUBLIC_DIRS = ("web", "docs", "grammars", "experiments", "tools")
EXCLUDED_DIRS = {".working", "__pycache__", "runs", ".git", ".openai", "node_modules", ".codex"}


def public_files():
    selected = [ROOT / name for name in ROOT_FILES if (ROOT / name).is_file()]
    for name in PUBLIC_DIRS:
        folder = ROOT / name
        if not folder.exists():
            continue
        for path in folder.rglob("*"):
            rel = path.relative_to(ROOT)
            if path.is_file() and not any(p in EXCLUDED_DIRS or p.startswith(".") for p in rel.parts):
                if path.suffix not in {".pyc", ".bak", ".tmp"}:
                    selected.append(path)
    return sorted(set(selected), key=lambda p: str(p.relative_to(ROOT)))


def inline(text):
    """A deliberately small, escaped Markdown subset for this static documentation."""
    text = html.escape(text, quote=True)
    code = []
    def protect(match):
        code.append("<code>" + match.group(1) + "</code>")
        return f"\x00CODE{len(code)-1}\x00"
    text = re.sub(r"`([^`]+)`", protect, text)
    def link(match):
        label, href = match.group(1), html.unescape(match.group(2))
        if urlsplit(href).scheme not in {"", "https", "http", "mailto"}:
            return label
        if not urlsplit(href).scheme:
            href = re.sub(r"\.md(?=$|#)", ".html", href)
            if href == "LICENSE":
                href = "LICENSE.txt"
        return f'<a href="{html.escape(href, quote=True)}">{label}</a>'
    text = re.sub(r"\[([^\]]+)\]\(([^\s)]+)\)", link, text)
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"(?<!\*)\*([^*]+)\*(?!\*)", r"<em>\1</em>", text)
    for i, value in enumerate(code):
        text = text.replace(f"\x00CODE{i}\x00", value)
    return text


def markdown(text):
    lines = text.splitlines()
    result = []
    para = []
    current_list = None
    def flush():
        if para:
            result.append("<p>" + inline(" ".join(para)) + "</p>")
            para.clear()
    def close_list():
        nonlocal current_list
        if current_list:
            result.append(f"</{current_list}>")
            current_list = None
    i = 0
    while i < len(lines):
        line = lines[i]
        if line.startswith("```"):
            flush(); close_list(); i += 1; block = []
            while i < len(lines) and not lines[i].startswith("```"):
                block.append(lines[i]); i += 1
            result.append("<pre><code>" + html.escape("\n".join(block)) + "</code></pre>")
        elif not line.strip():
            flush(); close_list()
        elif re.match(r"^#{1,6} ", line):
            flush(); close_list()
            level = len(line) - len(line.lstrip("#")); label = line[level+1:]
            anchor = re.sub(r"[^a-z0-9]+", "-", label.lower()).strip("-")
            result.append(f'<h{level} id="{anchor}">{inline(label)}</h{level}>')
        elif line.startswith("|") and i + 1 < len(lines) and re.match(r"^\|[\s:|\-]+\|?\s*$", lines[i+1]):
            flush(); close_list()
            cells = lambda row: [c.strip() for c in row.strip().strip("|").split("|")]
            result.append("<table><thead><tr>" + "".join("<th>"+inline(c)+"</th>" for c in cells(line)) + "</tr></thead><tbody>")
            i += 2
            while i < len(lines) and lines[i].startswith("|"):
                result.append("<tr>" + "".join("<td>"+inline(c)+"</td>" for c in cells(lines[i])) + "</tr>"); i += 1
            result.append("</tbody></table>"); i -= 1
        elif re.match(r"^\s*(?:[-*]|\d+\.) ", line):
            flush()
            kind = "ol" if re.match(r"^\s*\d+\.", line) else "ul"
            if current_list != kind:
                close_list(); result.append(f"<{kind}>"); current_list = kind
            result.append("<li>" + inline(re.sub(r"^\s*(?:[-*]|\d+\.) ", "", line)) + "</li>")
        elif line.startswith("> "):
            flush(); close_list(); result.append("<blockquote><p>" + inline(line[2:]) + "</p></blockquote>")
        elif line.strip() in {"---", "***"}:
            flush(); close_list(); result.append("<hr>")
        else:
            close_list(); para.append(line)
        i += 1
    flush(); close_list()
    return "\n".join(result)


def doc_page(path, text):
    rel = path.relative_to(ROOT)
    prefix = "../" * (len(rel.parts) - 1)
    title = next((l[2:] for l in text.splitlines() if l.startswith("# ")), path.stem)
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{html.escape(title)} · Neverthought Open Lab</title><link rel="stylesheet" href="{prefix}styles.css"></head><body>
<header class="site-header wrap"><a class="wordmark" href="{prefix}index.html"><span class="sigil" aria-hidden="true">{{&lt;[con]&gt;}}</span><span>Neverthought<small>OPEN LAB</small></span></a><nav aria-label="Main navigation"><a href="{prefix}web/motif.html">Experiment</a><a href="{prefix}docs/framework.html">Framework</a><a href="{prefix}CONTRIBUTING.html">Contribute</a><a href="{prefix}downloads/neverthought-open-lab-{VERSION}.zip">Source</a></nav></header>
<main class="doc-page wrap">{markdown(text)}<p class="doc-source">Open Lab {VERSION} · <a href="{html.escape(path.name)}">Original Markdown</a></p></main>
<footer class="wrap"><p>Neverthought · 2026</p><div><a href="{prefix}LICENSE.txt">Apache-2.0 code</a><a href="{prefix}LICENSE-CONTENT.html">CC BY 4.0 content</a><a href="{prefix}index.html">Open Lab</a></div></footer></body></html>'''


def build():
    files = public_files()
    required = ["web/index.html", "web/motif.html", "web/styles.css", "experiments/run.py", "docs/framework.md", "docs/grammars.md", "docs/primitives.md", "docs/first-experiment.md"]
    missing = [p for p in required if not (ROOT / p).is_file()]
    if missing:
        raise SystemExit("Release files are not ready: " + ", ".join(missing))
    if DIST.exists():
        shutil.rmtree(DIST)
    DIST.mkdir()
    for path in files:
        rel = path.relative_to(ROOT)
        destination = DIST / rel
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(path, destination)
        if path.suffix == ".md":
            destination.with_suffix(".html").write_text(doc_page(path, path.read_text(encoding="utf-8")), encoding="utf-8")
    for name in ("index.html", "styles.css", "home.js"):
        shutil.copyfile(ROOT / "web" / name, DIST / name)
    shutil.copyfile(ROOT / "LICENSE", DIST / "LICENSE.txt")
    # The home has a canonical root route; this copied variant must not resolve links from /web/.
    (DIST / "web" / "index.html").write_text('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=../index.html"><title>Neverthought Open Lab</title></head><body><a href="../index.html">Open Lab</a></body></html>', encoding="utf-8")
    downloads = DIST / "downloads"; downloads.mkdir()
    archive = downloads / f"neverthought-open-lab-{VERSION}.zip"
    with zipfile.ZipFile(archive, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        for path in files:
            rel = path.relative_to(ROOT)
            info = zipfile.ZipInfo(f"neverthought-open-lab-{VERSION}/{rel.as_posix()}", date_time=(2026,12,20,0,0,0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o100644 << 16
            zf.writestr(info, path.read_bytes())
    digest = hashlib.sha256(archive.read_bytes()).hexdigest()
    manifest = {
        "schema": "neverthought.open-lab.release.v0.1", "version": VERSION,
        "date": "2026-12-20", "scope": "disclosed computational and synthetic reference experiments",
        "licences": {"code": "Apache-2.0", "content": "CC-BY-4.0"},
        "source_repository": SOURCE_URL, "contribution_url": ISSUES_URL,
        "source_archive": {"path": f"downloads/{archive.name}", "sha256": digest, "bytes": archive.stat().st_size},
        "entry_points": {"human": "/", "motif": "/web/motif.html", "agent": "/AGENTS.md", "framework": "/docs/framework.md", "grammars": "/docs/grammars.md", "primitives": "/docs/primitives.md"},
        "files": [{"path": p.relative_to(ROOT).as_posix(), "sha256": hashlib.sha256(p.read_bytes()).hexdigest(), "bytes": p.stat().st_size} for p in files],
        "authority": "No external authority is conferred by a local result.",
        "independence": "The released fixtures and expected outcomes are open-book. Independent validation is not asserted."
    }
    (DIST / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    (downloads / "SHA256SUMS").write_text(f"{digest}  {archive.name}\n", encoding="utf-8")
    (DIST / "llms.txt").write_text(f'''# Neverthought Open Lab

Open experimental reference toolkit {VERSION}. Source code Apache-2.0; documentation, schemas and experimental content CC BY 4.0.

## Start here
- [Agent instructions]({ORIGIN}/AGENTS.md)
- [Framework]({ORIGIN}/docs/framework.md)
- [First experiment]({ORIGIN}/docs/first-experiment.md)
- [Grammar guide]({ORIGIN}/docs/grammars.md)
- [Primitives]({ORIGIN}/docs/primitives.md)
- [Release and file manifest]({ORIGIN}/manifest.json)
- [Source archive]({ORIGIN}/downloads/{archive.name})
- [Contribution guide]({ORIGIN}/CONTRIBUTING.md)
- [Public repository]({SOURCE_URL})

## Scope
Run disclosed Onset / Offset Rosetta fixtures locally. Keep programmed inputs, observed measurements, interpretation and permission distinct. The reference experiments are synthetic and open-book. Do not infer human perception, independent witnessing, physical safety or external authority. No remote execution or automated acceptance endpoint is provided.
''', encoding="utf-8")
    print(json.dumps({"version": VERSION, "source_files": len(files), "archive": str(archive), "archive_bytes": archive.stat().st_size, "sha256": digest, "dist": str(DIST)}, indent=2))


if __name__ == "__main__":
    build()
