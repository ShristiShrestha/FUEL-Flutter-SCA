#!/usr/bin/env python3
"""Build the dashboard data for tosem-fuel-flutter-sca.

Reads ../data/Supplement Data.zip (never extracted to disk) and writes
  site/data/*.json        – study summary, per-screen issue validation, classifications, prompts
  site/files/screens/...  – app screenshots
  site/files/*            – exit survey / IRB PDFs and the original zip

Usage:  python dashboard/build_data.py
"""
from __future__ import annotations

import io
import json
import re
import shutil
import zipfile
from pathlib import Path, PurePosixPath

import docx
import openpyxl

HERE = Path(__file__).resolve().parent
ZIP = HERE.parent / "data" / "Supplement Data.zip"
OUT = HERE / "site" / "data"
FILES = HERE / "site" / "files"
ROOT = "Data/"
SAMPLES = ROOT + "Flutter code samples/"
IMG_EXT = {".jpg", ".jpeg", ".png", ".gif", ".webp"}

DISPLAY = {"Stroypad": "StoryPad"}  # typo in the source sheet
ALIASES = {"stroypad": "storypad", "applyflow": "appflowy", "opennutri": "opennutritracker", "onikoin": "oinkoin"}


def norm(s: str) -> str:
    k = re.sub(r"[^a-z0-9]", "", str(s).lower())
    return ALIASES.get(k, k)


def slug(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", str(s).lower()).strip("-")


def num(v):
    if v is None or isinstance(v, str) and not v.strip():
        return None
    try:
        f = float(str(v).replace(",", "").strip())
    except ValueError:
        return None
    return int(f) if f.is_integer() else round(f, 3)


def text(v):
    return str(v).strip() if v is not None and str(v).strip() else None


def dump(name, obj):
    OUT.mkdir(parents=True, exist_ok=True)
    p = OUT / f"{name}.json"
    p.write_text(json.dumps(obj, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"  data/{name}.json  {p.stat().st_size / 1024:,.0f} KB")


def is_section(a: str, word: str) -> bool:
    return a.lower().replace("usuability", "usability").replace("accessbility", "accessibility").startswith(word)


def parse_app_sheet(ws):
    """Per-screen sheet: LLM issues with 3 developers' validity votes (0/1) and fix ratings (0–2),
    then each developer's own issue list, then policy votes."""
    rows = [[ws.cell(r, c).value for c in range(1, 11)] for r in range(1, ws.max_row + 1)]
    hdr = next(i for i, r in enumerate(rows) if isinstance(r[1], str) and re.fullmatch(r"[Pp]\d+", r[1].strip()))
    participants = [str(rows[hdr][c]).strip().upper() for c in (1, 2, 3)]
    issues, dev, policies = [], {p: [] for p in participants}, []
    section, i = "usability", hdr + 1
    while i < len(rows):
        a = text(rows[i][0])
        if a and re.fullmatch(r"[Pp]\d+", a) or a == "Policy":
            break
        if a and (is_section(a, "accessibility") or is_section(a, "usability")):
            section = "accessibility" if is_section(a, "accessibility") else "usability"
        elif a and num(rows[i][1]) is not None:
            r = rows[i]
            issues.append({
                "issue": a, "type": section, "votes": [num(r[1]), num(r[2]), num(r[3])], "valid": bool(num(r[4])),
                "fix": [num(r[5]), num(r[6]), num(r[7])] if num(r[5]) is not None else None, "fixMean": num(r[8]),
            })
        i += 1
    who, section = None, "usability"
    while i < len(rows):
        a = text(rows[i][0])
        if a == "Policy":
            heads = [str(rows[i][c]).strip().upper() for c in (1, 2, 3)]
            for r in rows[i + 1:]:
                if text(r[0]):
                    policies.append({"policy": text(r[0]), "votes": dict(zip(heads, [num(r[1]), num(r[2]), num(r[3])]))})
            break
        if a and re.fullmatch(r"[Pp]\d+", a):
            who, section = a.upper(), "usability"
        elif a and (is_section(a, "accessibility") or is_section(a, "usability")):
            section = "accessibility" if is_section(a, "accessibility") else "usability"
        elif a and who:
            dev.setdefault(who, []).append({"issue": a.rstrip(":"), "type": section})
        i += 1
    return participants, issues, dev, policies


def parse_classification(ws):
    cats = [text(ws.cell(1, c).value) for c in range(3, 8)]
    items, totals = [], None
    for r in range(2, ws.max_row + 1):
        a = text(ws.cell(r, 1).value)
        flags = [cats[c - 3] for c in range(3, 8) if num(ws.cell(r, c).value) == 1]
        if a:
            items.append({"issue": a, "categories": flags})
        elif num(ws.cell(r, 3).value) is not None:
            totals = {cats[c - 3]: num(ws.cell(r, c).value) for c in range(3, 8)}
    return {"categories": cats, "issues": items, "totals": totals}


def gpt_blocks(data: bytes):
    paras = [p.text.rstrip() for p in docx.Document(io.BytesIO(data)).paragraphs]
    blocks = []
    for i, t in enumerate(paras):
        s = t.strip()
        if not s:
            continue
        nxt = next((p.strip() for p in paras[i + 1:] if p.strip()), "")
        if re.match(r"^(usability|accessibility)( issues)?\b|^policy( violations)?\b|^\*\*", s, re.I) and len(s) < 60:
            blocks.append({"k": "section", "t": s.strip("*# ")})
        elif nxt.lower().startswith("issue") and not s.lower().startswith(("issue", "fix")):
            blocks.append({"k": "issue", "t": s})
        else:
            blocks.append({"k": "text", "t": s})
    return blocks


def dev_table(data: bytes):
    d = docx.Document(io.BytesIO(data))
    if not d.tables:
        return {"text": "\n".join(p.text for p in d.paragraphs if p.text.strip())}
    t = d.tables[0]
    rows = [[c.text.strip() for c in r.cells] for r in t.rows]
    heads = [h.strip().upper() for h in rows[0]]
    cols = {h: {"usability": [], "accessibility": []} for h in heads}
    section = "usability"
    for r in rows[1:]:
        if all(is_section(c, "usability") for c in r if c):
            section = "usability"
            continue
        if all(is_section(c, "accessibility") for c in r if c) and any(r):
            section = "accessibility"
            continue
        for h, c in zip(heads, r):
            cols[h][section] += [x.strip() for x in c.splitlines() if x.strip()]
    return {"participants": cols}


def main():
    print(f"Reading {ZIP.relative_to(HERE.parent)}")
    if FILES.exists():
        shutil.rmtree(FILES)
    (FILES / "screens").mkdir(parents=True)
    with zipfile.ZipFile(ZIP) as z:
        names = [n for n in z.namelist() if not PurePosixPath(n).name.startswith("._") and "__MACOSX" not in n and not n.endswith("/")]
        wb = openpyxl.load_workbook(io.BytesIO(z.read(ROOT + "Data analysis.xlsx")), data_only=True)
        ws = wb["App and subject summary"]

        apps = {}
        for r in range(2, 17):
            name = text(ws.cell(r, 1).value)
            if name:
                apps[norm(name)] = {"name": DISPLAY.get(name, name), "category": text(ws.cell(r, 2).value), "stars": text(ws.cell(r, 3).value),
                                    "downloads": text(ws.cell(r, 4).value), "screen": text(ws.cell(r, 5).value), "loc": num(ws.cell(r, 6).value)}
        for r in range(22, 37):
            k = norm(ws.cell(r, 2).value)
            if k in apps:
                apps[k]["summary"] = {
                    "usability": {"issues": num(ws.cell(r, 5).value), "valid": num(ws.cell(r, 6).value), "fix": num(ws.cell(r, 7).value), "devUnique": num(ws.cell(r, 8).value), "overlap": num(ws.cell(r, 9).value)},
                    "accessibility": {"issues": num(ws.cell(r, 10).value), "valid": num(ws.cell(r, 11).value), "fix": num(ws.cell(r, 12).value), "devUnique": num(ws.cell(r, 13).value), "overlap": num(ws.cell(r, 14).value)},
                }
        participants = []
        for r in range(46, 61):
            pid = text(ws.cell(r, 1).value)
            if pid:
                participants.append({"id": pid, "startup": text(ws.cell(r, 2).value), "age": num(ws.cell(r, 3).value),
                                     "experience": num(ws.cell(r, 4).value), "minutes": num(ws.cell(r, 5).value)})
        structured = []
        for r in range(75, 90):
            k = norm(ws.cell(r, 2).value)
            if k:
                structured.append({"app": apps.get(k, {}).get("name", text(ws.cell(r, 2).value)), "screen": text(ws.cell(r, 1).value),
                                   "usability": {"overlap": num(ws.cell(r, 3).value), "unique": num(ws.cell(r, 4).value), "total": num(ws.cell(r, 7).value)},
                                   "accessibility": {"overlap": num(ws.cell(r, 5).value), "unique": num(ws.cell(r, 6).value), "total": num(ws.cell(r, 8).value)}})

        sheet_for = {norm(s): s for s in wb.sheetnames}
        folders = sorted({n[len(SAMPLES):].split("/")[0] for n in names if n.startswith(SAMPLES) and "/" in n[len(SAMPLES):]})
        folder_for = {norm(f): f for f in folders}
        screens = []
        for key, app in apps.items():
            rec = dict(app)
            if key in sheet_for:
                rec["participants"], rec["issues"], rec["devIssues"], rec["policies"] = parse_app_sheet(wb[sheet_for[key]])
            folder = folder_for.get(key)
            rec["files"] = {}
            if folder:
                prefix = SAMPLES + folder + "/"
                inside = [n for n in names if n.startswith(prefix)]
                shots = sorted(n for n in inside if PurePosixPath(n).suffix.lower() in IMG_EXT)
                rec["screenshots"] = []
                for i, n in enumerate(shots, 1):
                    dst = FILES / "screens" / slug(app["name"]) / f"{i:02d}{PurePosixPath(n).suffix.lower()}"
                    dst.parent.mkdir(parents=True, exist_ok=True)
                    dst.write_bytes(z.read(n))
                    rec["screenshots"].append(str(dst.relative_to(HERE / "site")))
                for n in inside:
                    base = PurePosixPath(n).name
                    if n in shots:
                        continue
                    if base.endswith(".dart"):
                        rec["code"] = {"name": re.sub(r"(\.dart)+$", ".dart", base), "text": z.read(n).decode("utf-8", errors="replace")}
                    elif base.lower().startswith("structured_promot"):
                        rec["structuredPrompt"] = z.read(n).decode("utf-8", errors="replace").strip()
                    elif base.endswith("_GPT4o_Results.docx"):
                        rec["gpt"] = gpt_blocks(z.read(n))
                    elif base == "Developer_Results.docx":
                        rec["developer"] = dev_table(z.read(n))
                    elif base == "meta.md":
                        rec["meta"] = z.read(n).decode("utf-8", errors="replace")
            screens.append(rec)

        classes = {"usability": parse_classification(wb["Usability Issue Classification"]),
                   "accessibility": parse_classification(wb["Access. Issue Classification"])}
        dump("study", {"apps": [{k: v for k, v in a.items() if k not in ("issues", "devIssues", "policies", "gpt", "developer", "code", "structuredPrompt", "meta", "screenshots", "files")} for a in screens],
                       "participants": participants, "structured": structured, "classes": classes})
        for a in screens:
            a.pop("files", None)
            dump(f"screen-{slug(a['name'])}", a)
        dump("screens", [{"name": a["name"], "slug": slug(a["name"]), "screen": a["screen"]} for a in screens])
        dump("prompts", {"structured": z.read(ROOT + "Structured_promot.txt").decode("utf-8", errors="replace"),
                         "thematic": z.read(ROOT + "Thematic analysis prompt.txt").decode("utf-8", errors="replace"),
                         "readme": z.read(ROOT + "ReadMe.txt").decode("utf-8", errors="replace")})

        for src, dst in {"Exit Survey.pdf": "exit-survey.pdf", "IRB/Consent_Form.pdf": "consent-form.pdf",
                         "IRB/Study - Background and motivation.pdf": "study-background.pdf", "IRB/Procedure.pdf": "procedure.pdf",
                         "IRB/Recruitment email.pdf": "recruitment-email.pdf"}.items():
            (FILES / dst).write_bytes(z.read(ROOT + src))
    shutil.copyfile(ZIP, FILES / "supplement-data.zip")
    print(f"Done. {len(screens)} screens.")


if __name__ == "__main__":
    main()
