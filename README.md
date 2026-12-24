# 🇪🇸 Poco a Poco

A mobile-first, offline-capable **Spanish vocabulary, sentence, and pronunciation review PWA** — step by step, 5–10 minutes a day.

## Features
- **Flashcards:** 3D flip cards, one-handed swipe gestures, masculine (`el`) / feminine (`la`) color coding, normal & 🐢 slow Spanish audio, present-tense verb conjugation peek, and hands-free **Listen & Repeat** shadowing mode.
- **Practice:** 6 interactive exercise types (fill-in-the-blank, listen & pick, translation, match pairs, typing with `á é í ó ú ñ ¿ ¡` bar, and optional microphone pronunciation check) plus a **Rescue Weak Words** drill.
- **Units & Dictionary:** Organized by Spanish A1 Units 1–10 (153 curated words with example sentences), instant search, custom word entry, CSV/JSON import, and JSON progress backup/restore.
- **Smart Spaced Repetition (SM-2):** Automatically brings back words you miss more frequently.

## Deploy to GitHub Pages
1. Push this repository to a public GitHub repo named `poco-a-poco`:
   ```bash
   git remote add origin https://github.com/<YOUR_USERNAME>/poco-a-poco.git
   git branch -M main
   git push -u origin main
   ```
2. In your repo go to **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
3. The included `.github/workflows/deploy.yml` builds and publishes automatically to `https://<YOUR_USERNAME>.github.io/poco-a-poco/`.

## Install on iPhone (PWA)
Open the published link in Safari → tap **Share** → **Add to Home Screen**.

## Local Development
```bash
npm install
npm run dev      # dev server
npm test         # unit tests
npm run build    # production build
```
