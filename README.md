# KASROZ · Multilingual Keyboard Trainer

An interactive **6-language** keyboard trainer for **FUTO's KASROZ** (`4–6–6–6–4` ortho swipe & tap layout).

- **Live Web App / PWA:** https://marenz.github.io/kasroz/
- **Privacy Policy:** https://marenz.github.io/kasroz/privacy.html
- **Google Play Release Guide:** [PLAY_STORE.md](PLAY_STORE.md)

## Supported Languages

Switch practice language anytime from the header dropdown — progress, word stats, and SRS intervals are tracked independently per language:

- **Deutsch (`DE`)** — Top German frequency words, umlauts & `ß` (`ä, ö, ü, ß`), clusters (`sch, ch, ei, ie, au, ck, tz, qu`), sentences
- **English (`EN`)** — Top 250+ English frequency words, digraphs (`th, sh, ch, wh, qu, ing, tion`), everyday phrases
- **Español (`ES`)** — Top Spanish words, `ñ` & accented vowels (`á, é, í, ó, ú, ü`), sentences
- **Français (`FR`)** — Top French words, accents & cedilla (`é, è, ê, ç, à, ù, ô, û`), sentences
- **Italiano (`IT`)** — Top Italian words, double consonants & accents (`à, è, é, ì, ò, ù`), sentences
- **Português (`PT`)** — Top Portuguese words, nasals & cedilla (`ã, õ, ç, á, é, í, ó, ú, â, ê`), sentences

## Official KASROZ Grid

```text
[ ⇧ ]  !   g   d   n   m   ?  [ ⌫ ]
[ ⇧ ]  k   a   s   r   o   z  [ ⌫ ]
[ ␣ ]  h   e   t   i   u   f  [ ␣ ]
[ ␣ ]  y   c   l   p   b   q  [ ␣ ]
 äöü   ,   w   v   x   j   .    ↵
```

## Features

- **Endless Flow & Rolling Working Pool:** Practice continuously with a focused active word pool (default 5 words, adjustable `3 / 5 / 7 / 10`) with zero interrupting round popups.
- **2-Phase Mastery Progression:**
  1. **Guided Phase (`10×`):** Letter-safe hollow-ring path overlay & hints stay visible for 10 clean reps per word.
  2. **Unassisted Speed Phase (`5×`):** Help turns off automatically for that word; complete it cleanly and fast enough to graduate it and unlock the next high-frequency word.
- **Smart Spaced Repetition (SRS) & Per-Word Analytics:** Tracks Reaction Time, Execution Time (Reaction → End), Total Time, Total WPM, Active WPM, per-key KASROZ heatmap, and automatically repeats problem words & periodic SRS reviews.
- **Offline PWA & Android Packaging:** 100% offline-capable (Service Worker + `manifest.webmanifest`) and configured for Capacitor Android `.apk` / Play Store `.aab` builds via GitHub Actions.
- **Export / Import Progress:** Transfer stats across devices as `.json` anytime.

## Local Development & Tests

```bash
npm test       # Run layout, 6-language corpus, swipe decoder, SRS & storage tests
npm run build:www  # Build clean ./www bundle for Capacitor
npm start      # Start local dev server (desktop + phone LAN URL)
```

## License & Attribution

Unofficial companion trainer. The KASROZ keyboard layout specification originates from [FUTO Keyboard Layouts](https://github.com/futo-org/futo-keyboard-layouts) (Apache License 2.0).
