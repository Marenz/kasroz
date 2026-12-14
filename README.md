# KASROZ · Deutsch Tastatur-Trainer

An interactive German keyboard trainer for **FUTO's KASROZ** (`4–6–6–6–4` ortho swipe & tap layout).

**Live on GitHub Pages:** https://marenz.github.io/kasroz/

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
  2. **Unassisted Speed Phase (`5×`):** Help turns off automatically for that word; complete it cleanly and fast enough (`Standard`: `≤ 1100ms` reaction + fair per-char execution budget) to graduate it and unlock the next high-frequency German word.
- **Smart Spaced Repetition (SRS) & Per-Word Analytics:** Tracks Reaction Time, Execution Time (Reaction → End), Total Time, Total WPM, Active WPM, per-key KASROZ heatmap, and automatically repeats problem words & periodic SRS reviews.
- **German Frequency Curriculum (10 Stages):** Top 25 → Top 260 everyday German words, Umlauts & `ß` (`ä, ö, ü, ß`), German clusters (`sch, ch, ei, ie, au, ck, tz, qu`), capitalization, sentences, Smart SRS drill, and custom text.
- **Export / Import Progress:** Transfer stats across domains/devices in 2 taps via **Stats kopieren / Importieren**.

## Local Development & Tests

```bash
npm test    # Run layout, corpus, swipe decoder, and SRS verification tests
npm start   # Start local dev server (desktop + phone LAN URL)
```
