"""ARC (SBB) -> data/biblia/, sem alterar nenhum caractere do texto.

Lê licenca-pendente/arc-sbb-1995/<USFM>.json e grava:
  data/biblia/books.json            índice dos 66 livros
  data/biblia/<USFM>/<n>.json       {"book","chapter","verses":[{"n","text"}]}
Depois relê tudo e confere que cada versículo saiu idêntico ao da origem.
"""

import json
import re
import sys
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "licenca-pendente" / "arc-sbb-1995"
OUT = ROOT / "data" / "biblia"
EXPECTED = (66, 1189)


def slugify(name):
    s = unicodedata.normalize("NFD", name)
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    return s.lower().replace(" ", "-")


def write(path, obj):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(obj, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")


def main():
    files = sorted(
        (p for p in SRC.glob("*.json") if re.fullmatch(r"[1-3A-Z]{3}\.json", p.name)),
        key=lambda p: json.loads(p.read_text(encoding="utf-8"))["id"],
    )
    books = []
    for p in files:
        src = json.loads(p.read_text(encoding="utf-8"))
        chapters = src["chapters"]
        books.append({
            "order": src["id"],
            "usfm": src["code"],
            "name": src["name"],
            "abbr": src["abbrev"],
            "slug": slugify(src["name"]),
            "testament": "VT" if src["id"] <= 39 else "NT",
            "chapters": len(chapters),
            "verses": [len(c["verses"]) for c in chapters],
        })
        for c in chapters:
            write(OUT / src["code"] / f"{c['number']}.json", {
                "book": src["code"],
                "chapter": c["number"],
                "verses": [{"n": v["number"], "text": v["text"]} for v in c["verses"]],
            })
    write(OUT / "books.json", books)

    verses = 0
    for p in files:
        src = json.loads(p.read_text(encoding="utf-8"))
        for c in src["chapters"]:
            got = json.loads((OUT / src["code"] / f"{c['number']}.json").read_text(encoding="utf-8"))
            for a, b in zip(c["verses"], got["verses"]):
                if a["number"] != b["n"] or a["text"] != b["text"]:
                    raise SystemExit(f"texto divergiu em {src['code']} {c['number']}:{a['number']}")
            if len(c["verses"]) != len(got["verses"]):
                raise SystemExit(f"número de versículos divergiu em {src['code']} {c['number']}")
            verses += len(c["verses"])

    total = (len(books), sum(b["chapters"] for b in books))
    if total != EXPECTED:
        raise SystemExit(f"contagem inesperada: {total}")
    print(f"ok: {total[0]} livros, {total[1]} capítulos, {verses} versículos, texto idêntico à origem")
    return 0


if __name__ == "__main__":
    sys.exit(main())
