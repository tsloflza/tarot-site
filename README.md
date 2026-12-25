# Arcana

A static Major Arcana tarot reading site. No build step, no backend.

## Features
- Spreads: daily card, yes/no, past–present–future, two-choice, Celtic Cross
- Coordinate grid (A1–C7) for choosing cards, with a live spread preview and undo
- Upright and reversed cards, click to flip, click again to enlarge
- Copyable AI prompt with three reading styles (moon button or `C` key). The corner star turns gold on success and red on failure
- Card gallery, Traditional/Simplified Chinese, five color tones, switchable card faces and backs

## Deploy to GitHub Pages
1. Push the contents of this folder to the root of a repository.
2. Open **Settings → Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`.

To preview locally, run `python -m http.server --bind 127.0.0.1` and open `http://localhost:8000/`

## Card art
Each deck lives in `assets/decks/<id>/` as `00.webp`–`21.webp` (card number order) plus `back.webp`.
Use a 4:7 ratio (e.g. 800×1400) and keep text out of the artwork; names are drawn by the page.
Register new decks in `DECKS` in `data.js`. The current images are placeholders.

## Editing text
Write Chinese in Traditional characters in `app.js` / `data.js`, then run `python tools/gen_sc.py`.
