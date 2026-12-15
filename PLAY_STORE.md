# Releasing KASROZ Trainer on Google Play (€0.99 / $0.99)

This repo is configured to build signed Google Play **Android App Bundles (`.aab`)** and sideloadable **`.apk`** files automatically via GitHub Actions (`.github/workflows/android-release.yml`) using Capacitor 7.

---

## 1. One-Time Signing Key Setup

Generate an upload keystore on your computer (keep the `.jks` file safe and backed up — never commit it to Git):

```bash
keytool -genkey -v \
  -keystore kasroz-upload.jks \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias kasroz
```

Base64-encode it for GitHub Secrets:

```bash
base64 -w 0 kasroz-upload.jks
```

Add these 4 repository secrets in **GitHub → `Marenz/kasroz` → Settings → Secrets and variables → Actions**:

| Secret | Value |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | Base64 output from above |
| `ANDROID_KEYSTORE_PASSWORD` | Your keystore password |
| `ANDROID_KEY_ALIAS` | `kasroz` |
| `ANDROID_KEY_PASSWORD` | Your key password |

---

## 2. Build a Signed Release `.aab`

Push a version tag:

```bash
git tag v1.0.0
git push origin v1.0.0
```

GitHub Actions will run `npm test`, package the 6-language app, generate Android adaptive icons & OLED dark splash screens, sign `kasroz-trainer-release.aab` + `kasroz-trainer-release.apk`, and attach both to the GitHub Release + Actions Artifacts.

Every normal push to `main` also builds a testable `kasroz-trainer-debug.apk` artifact you can download and install directly on your phone.

---

## 3. Google Play Console Checklist

- **App ID**: `nz.mare.kasroz`
- **Pricing**: Paid — **€0.99 / $0.99** (zero ads, zero in-app purchases, zero subscriptions).
- **Privacy Policy URL**: `https://marenz.github.io/kasroz/privacy.html`
- **App Access**: All functionality available without login or special access.
- **Ads**: No, my app does not contain ads.
- **Data Safety**:
  - Does your app collect or share any of the required user data types? → **No**.
  - All typing statistics, SRS intervals, and settings are stored strictly locally on-device (`localStorage`) with optional user-initiated JSON export/import.
- **Content Rating**: Everyone / PEGI 3 / USK 0 (educational typing trainer).
- **Target Audience**: 13+ / General audience (avoids Google's Families policy overhead).
- **Closed Testing (Personal Play Accounts)**: Google requires 12 opted-in testers for 14 days before Production access is granted — posting in `r/futo` or sharing the opt-in link with friends who use FUTO Keyboard is a fast way to gather real testers.

---

## 4. Store Assets & Listing Copy

- **App Icon (512×512 PNG)**: Use [`icons/icon-maskable-512.png`](icons/icon-maskable-512.png) (full-bleed 512×512 on `#080a0f`).
- **Feature Graphic (1024×500 PNG)**: Capture a dark banner showing the KASROZ 4-6-6-6-4 grid + glowing swipe guide + "Master KASROZ in 6 Languages".
- **Phone Screenshots (min. 2, recommended 4–6)**:
  1. Guided swipe overlay showing the glowing path on the exact 4-6-6-6-4 KASROZ grid
  2. Unassisted fast flow mode with reaction & active WPM telemetry
  3. Language switcher (`DE / EN / ES / FR / IT / PT`) & mastery pool progress
  4. Analytics Hub — Weak Keys & Problem Words SRS table

### English Store Listing

- **Title (max 30 chars)**: `KASROZ Keyboard Trainer`
- **Short description (max 80 chars)**: `Master FUTO's KASROZ swipe layout in 6 languages with smart spaced repetition.`
- **Full description**:
  > Build fast, effortless muscle memory for **FUTO's KASROZ** (`4-6-6-6-4`) ergonomic ortho swipe & tap keyboard layout.
  >
  > **6 Languages Included**
  > Practice frequency-ordered vocabularies in **English, German (Deutsch), Spanish (Español), French (Français), Italian (Italiano), and Portuguese (Português)** — with automatic accent/umlaut handling and independent progress per language.
  >
  > **Guided to Blind Mastery**
  > • **Guided Phase**: Glowing swipe-path overlay and on-key hints build clean spatial memory without blocking the letters.
  > • **Speed Mastery Gate**: Prove fast, unassisted recall before new words slide into your active pool.
  > • **Smart Spaced Repetition (SM-2)**: Automatically resurfaces hesitant and error-prone words while retiring mastered words.
  >
  > **Deep Per-Word Telemetry**
  > Track reaction time (word shown → first touch), active swipe/tap execution time, total & active WPM, weak keys, and problem words. Export or back up your stats as JSON anytime.
  >
  > **100% Offline & Private**
  > One-time purchase. Zero ads, zero tracking, zero accounts, zero internet required.
  >
  > *Unofficial companion trainer. KASROZ layout specification © FUTO (Apache-2.0).*

### German Store Listing (Deutsch)

- **Title (max 30 chars)**: `KASROZ Tastatur-Trainer`
- **Short description (max 80 chars)**: `Lerne FUTOs KASROZ-Swipe-Layout in 6 Sprachen mit smartem SRS-Training.`
- **Full description**:
  > Trainiere müheloses Muskelgedächtnis für **FUTOs KASROZ-Layout** (`4-6-6-6-4`) — egal ob per Swipe oder Tippen.
  >
  > **6 Sprachen inklusive**
  > Häufigkeitsbasierte Lernpfade für **Deutsch, Englisch, Spanisch, Französisch, Italienisch und Portugiesisch** — inklusive Umlaut- & Akzent-Unterstützung und getrenntem Fortschritt pro Sprache.
  >
  > **Von der Pfad-Hilfe bis zur blinden Beherrschung**
  > • **Geführte Phase**: Leuchtende Swipe-Pfade und dezente Tasten-Hinweise ohne die Buchstaben zu verdecken.
  > • **Tempo-Gate**: Neue Wörter rücken erst nach, wenn du die aktuellen schnell und ohne Hilfe beherrschst.
  > • **Smartes SRS (SM-2)**: Problemwörter und langsame Reaktionen kommen automatisch häufiger dran.
  >
  > **Präzise Statistiken pro Wort**
  > Miss Reaktionszeit, reine Ausführungszeit, Gesamt- & Aktiv-WPM sowie schwache Tasten. Alle Daten bleiben 100 % offline auf deinem Gerät (JSON-Export/Import inklusive).
  >
  > Einmalzahlung — keine Werbung, kein Tracking, kein Abo.
  >
  > *Inoffizieller Begleit-Trainer. KASROZ-Layout-Spezifikation © FUTO (Apache-2.0).*
