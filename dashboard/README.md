# LLM-Assisted Usability & Accessibility Review of Flutter Code — dashboard

An interactive, accessible dashboard for this project's supplementary data (`data/Supplement Data.zip`).

GPT-4o reviewed one screen from each of 15 open-source Flutter apps for usability and accessibility issues. 15 developers (3 per screen) voted on every issue, rated the suggested fixes, listed their own findings and judged policy violations. Includes screenshots, source code, the GPT-4o outputs and the structured-prompt results.

**Local URL:** http://localhost:8603/ (fixed port, always reused)
**Published URL (after setup):** `https://<github-user>.github.io/<repo-name>/` (see [DEPLOY.md](DEPLOY.md))

## Sections

| Section | What it shows |
|---|---|
| Overview | headline numbers, confirmed vs not confirmed per screen, issue categories, and the supplement's README |
| Validation | per-screen confirmation, fix ratings, overlap with developer findings (usability / accessibility toggle) |
| Issue categories | classification of confirmed issues |
| Screen explorer | screenshots, every developer vote and fix rating, developers' own findings, policy votes, GPT-4o output, structured prompt and source code (deep link: `#screens/<slug>`) |
| Structured prompt | overlap / unique issues found with the structured prompt |
| Participants | age, experience and session length |
| Prompts & documents | prompts, exit survey and IRB PDFs |

Every chart has a **Table** button (an accessible data table), a hover/focus tooltip and keyboard-focusable marks. The page follows the OS light/dark setting and has a manual toggle. Tables can be sorted, searched and filtered. Pages that hold both charts and a long list split them into sub-tabs, so the list is one click away instead of a long scroll.

## How it works

```
tosem-fuel-flutter-sca/
├── data/Supplement Data.zip      ← source of truth (unchanged)
├── .github/workflows/deploy-pages.yml
└── dashboard/
    ├── build_data.py             ← reads the zip → site/data/*.json + site/files/*
    ├── requirements.txt          ← same as the shared ../../requirements.txt
    └── site/                     ← static site published to GitHub Pages
        ├── index.html, app.js    ← this dashboard
        ├── assets/kit.css, kit.js← shared kit (copied from 0__dashboard-kit)
        ├── data/                 ← generated, git-ignored
        └── files/                ← generated, git-ignored (PDFs, images, zip)
```

No framework and no build step for the front end: plain HTML, CSS and JavaScript with hand-rolled SVG charts. `build_data.py` reads the zip in place (it never extracts it) with `openpyxl` and `python-docx`.

### Generated data

| File | Contents |
|---|---|
| `study.json` | app list, per-screen summary, participants, structured-prompt results, issue classifications |
| `screens.json` | screen index |
| `screen-<slug>.json` | one file per screen: votes, fixes, developer lists, policies, GPT-4o output blocks, developer table, code, prompt, screenshot paths |
| `prompts.json` | structured and thematic-analysis prompts, ReadMe |

## Run locally

All dashboards share one virtual environment at the workspace root (`1__publication-dashboards/.venv`). From the workspace root:

```bash
./dashboards.sh setup                 # once: create .venv and install requirements
./dashboards.sh build tosem-fuel-flutter-sca
./dashboards.sh serve tosem-fuel-flutter-sca          # → http://localhost:8603/
```

Without the helper script (also from the workspace root):

```bash
.venv/bin/python tosem-fuel-flutter-sca/dashboard/build_data.py
.venv/bin/python 0__dashboard-kit/serve.py 8603 tosem-fuel-flutter-sca/dashboard/site
```

Re-run the build whenever `data/Supplement Data.zip` changes. The page has to be served over HTTP (it fetches JSON), so opening `index.html` as a file will not work.

## Data notes

- Fix ratings are shown on a 0–2 scale (0 wrong, 1 partly right, 2 correct). The scale labels are an interpretation of the 0/1/2 values in the sheets; check them against the paper.
- ‘Overlap’ and ‘Unique’ in the summary sheet are shown as developer issues that GPT-4o also found vs developer-only issues.
- The summary sheet spells StoryPad as ‘Stroypad’; the dashboard shows ‘StoryPad’.
- Screenshots are copied as-is (≈ 26 MB).

## Editing

- Page content and charts: `site/app.js` (one render function per section).
- Title, subtitle, header links: `site/index.html`.
- Shared styles and chart code live in `0__dashboard-kit/` at the workspace root. Edit them there and run `0__dashboard-kit/sync-kit.sh` to copy them into every dashboard; don't edit `site/assets/` directly.
