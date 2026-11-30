"""Confere o site gerado em public/.

1. Cada página de capítulo traz exatamente os versículos de data/biblia, na ordem.
   Espaços repetidos contam como um só, como o navegador sempre exibe; os
   versículos da origem com espaço repetido são listados à parte.
2. Todo link interno aponta para uma página que existe.
"""

import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
DATA = ROOT / "data" / "biblia"
SPACES = re.compile(r"\s+")
VERSE_RE = re.compile(r'<p class="?versiculo"? id="?v(\d+)"?><a [^>]*>\d+</a>(.*?)</p>')
LINK_RE = re.compile(r'href=(?:"([^"]*)"|([^\s>]+))')


def main():
    errors = []
    books = json.loads((DATA / "books.json").read_text(encoding="utf-8"))
    pages = 0
    spaced = []
    for b in books:
        for n in range(1, b["chapters"] + 1):
            page = PUBLIC / b["slug"] / str(n) / "index.html"
            if not page.is_file():
                errors.append(f"página ausente: {b['slug']}/{n}")
                continue
            got = [(int(v), html.unescape(t)) for v, t in VERSE_RE.findall(page.read_text(encoding="utf-8"))]
            src = json.loads((DATA / b["usfm"] / f"{n}.json").read_text(encoding="utf-8"))
            want = [(v["n"], SPACES.sub(" ", v["text"])) for v in src["verses"]]
            spaced.extend(f"{b['abbr']} {n}:{v['n']}" for v in src["verses"] if "  " in v["text"])
            if [(v, SPACES.sub(" ", t)) for v, t in got] != want:
                errors.append(f"texto diverge: {b['slug']}/{n}")
            pages += 1

    links = 0
    for page in PUBLIC.rglob("*.html"):
        for m in LINK_RE.finditer(page.read_text(encoding="utf-8")):
            href = m.group(1) or m.group(2)
            if not href.startswith("/") or href.startswith("//"):
                continue
            path = href.split("#")[0].split("?")[0]
            target = PUBLIC / path.lstrip("/")
            if path.endswith("/"):
                target = target / "index.html"
            if not target.exists():
                errors.append(f"link quebrado em {page.relative_to(PUBLIC)}: {href}")
            links += 1

    for e in errors[:30]:
        print("erro:", e)
    if errors:
        print(f"{len(errors)} erro(s)")
        return 1
    print(f"ok: {pages} capítulos com texto idêntico aos dados, {links} links internos válidos")
    if spaced:
        print(f"aviso: {len(spaced)} versículo(s) da origem com espaço repetido, exibido como um: {', '.join(spaced)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
