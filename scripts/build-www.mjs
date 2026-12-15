#!/usr/bin/env node
/**
 * Builds the clean self-contained web bundle into ./www for Capacitor Android/iOS packaging.
 * Keeps the APK lightweight by excluding oversized 1024px store-only assets.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'www');

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const ROOT_FILES = [
  'index.html',
  'styles.css',
  'manifest.webmanifest',
  'privacy.html',
  'sw.js',
];

for (const file of ROOT_FILES) {
  fs.copyFileSync(path.join(ROOT, file), path.join(OUT, file));
}

fs.cpSync(path.join(ROOT, 'js'), path.join(OUT, 'js'), { recursive: true });

const iconsOut = path.join(OUT, 'icons');
fs.mkdirSync(iconsOut, { recursive: true });
for (const icon of ['icon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png']) {
  const src = path.join(ROOT, 'icons', icon);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(iconsOut, icon));
  }
}

console.log(`Built clean Capacitor web bundle at ${OUT}`);
