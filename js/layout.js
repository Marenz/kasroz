/**
 * Official FUTO KASROZ 8x5 orthogonal grid layout
 * Source: futo-org/futo-keyboard-layouts/Default/kasroz.yaml
 *
 * Letter grid (4-6-6-6-4):
 *   Row 0: [Shift*]  !   g   d   n   m   ?  [Del*]
 *   Row 1: [Shift*]  k   a   s   r   o   z  [Del*]
 *   Row 2: [Space*]  h   e   t   i   u   f  [Space*]
 *   Row 3: [Space*]  y   c   l   p   b   q  [Space*]
 *   Row 4:  ?123     ,   w   v   x   j   .   Enter
 *
 * (* indicates rowSpan: 2)
 */

export const GRID_COLS = 8;
export const GRID_ROWS = 5;

/**
 * Each key entry describes its exact placement on the 8x5 CSS Grid,
 * its type, label, and German long-press variants ("moreKeys").
 */
export const KASROZ_KEYS = [
  // Row 0
  { id: 'shift',    type: 'shift',     label: '⇧',    col: 0, row: 0, colSpan: 1, rowSpan: 2, functional: true },
  { id: '!',        type: 'char',      label: '!',    col: 1, row: 0, colSpan: 1, rowSpan: 1, punct: true },
  { id: 'g',        type: 'letter',    label: 'g',    col: 2, row: 0, colSpan: 1, rowSpan: 1 },
  { id: 'd',        type: 'letter',    label: 'd',    col: 3, row: 0, colSpan: 1, rowSpan: 1 },
  { id: 'n',        type: 'letter',    label: 'n',    col: 4, row: 0, colSpan: 1, rowSpan: 1 },
  { id: 'm',        type: 'letter',    label: 'm',    col: 5, row: 0, colSpan: 1, rowSpan: 1 },
  { id: '?',        type: 'char',      label: '?',    col: 6, row: 0, colSpan: 1, rowSpan: 1, punct: true },
  { id: 'delete',   type: 'delete',    label: '⌫',    col: 7, row: 0, colSpan: 1, rowSpan: 2, functional: true },

  // Row 1 (col 0 spanned by shift, col 7 spanned by delete)
  { id: 'k',        type: 'letter',    label: 'k',    col: 1, row: 1, colSpan: 1, rowSpan: 1 },
  { id: 'a',        type: 'letter',    label: 'a',    col: 2, row: 1, colSpan: 1, rowSpan: 1, moreKeys: ['ä'], hint: 'ä' },
  { id: 's',        type: 'letter',    label: 's',    col: 3, row: 1, colSpan: 1, rowSpan: 1, moreKeys: ['ß'], hint: 'ß' },
  { id: 'r',        type: 'letter',    label: 'r',    col: 4, row: 1, colSpan: 1, rowSpan: 1 },
  { id: 'o',        type: 'letter',    label: 'o',    col: 5, row: 1, colSpan: 1, rowSpan: 1, moreKeys: ['ö'], hint: 'ö' },
  { id: 'z',        type: 'letter',    label: 'z',    col: 6, row: 1, colSpan: 1, rowSpan: 1 },

  // Row 2
  { id: 'space-l',  type: 'space',     label: '␣',    col: 0, row: 2, colSpan: 1, rowSpan: 2, functional: true },
  { id: 'h',        type: 'letter',    label: 'h',    col: 1, row: 2, colSpan: 1, rowSpan: 1 },
  { id: 'e',        type: 'letter',    label: 'e',    col: 2, row: 2, colSpan: 1, rowSpan: 1 },
  { id: 't',        type: 'letter',    label: 't',    col: 3, row: 2, colSpan: 1, rowSpan: 1 },
  { id: 'i',        type: 'letter',    label: 'i',    col: 4, row: 2, colSpan: 1, rowSpan: 1 },
  { id: 'u',        type: 'letter',    label: 'u',    col: 5, row: 2, colSpan: 1, rowSpan: 1, moreKeys: ['ü'], hint: 'ü' },
  { id: 'f',        type: 'letter',    label: 'f',    col: 6, row: 2, colSpan: 1, rowSpan: 1 },
  { id: 'space-r',  type: 'space',     label: '␣',    col: 7, row: 2, colSpan: 1, rowSpan: 2, functional: true },

  // Row 3 (col 0 spanned by space-l, col 7 spanned by space-r)
  { id: 'y',        type: 'letter',    label: 'y',    col: 1, row: 3, colSpan: 1, rowSpan: 1 },
  { id: 'c',        type: 'letter',    label: 'c',    col: 2, row: 3, colSpan: 1, rowSpan: 1 },
  { id: 'l',        type: 'letter',    label: 'l',    col: 3, row: 3, colSpan: 1, rowSpan: 1 },
  { id: 'p',        type: 'letter',    label: 'p',    col: 4, row: 3, colSpan: 1, rowSpan: 1 },
  { id: 'b',        type: 'letter',    label: 'b',    col: 5, row: 3, colSpan: 1, rowSpan: 1 },
  { id: 'q',        type: 'letter',    label: 'q',    col: 6, row: 3, colSpan: 1, rowSpan: 1 },

  // Row 4 (bottom)
  { id: 'symbols',  type: 'symbols',   label: 'äöü',  col: 0, row: 4, colSpan: 1, rowSpan: 1, functional: true },
  { id: ',',        type: 'char',      label: ',',    col: 1, row: 4, colSpan: 1, rowSpan: 1, punct: true },
  { id: 'w',        type: 'letter',    label: 'w',    col: 2, row: 4, colSpan: 1, rowSpan: 1 },
  { id: 'v',        type: 'letter',    label: 'v',    col: 3, row: 4, colSpan: 1, rowSpan: 1 },
  { id: 'x',        type: 'letter',    label: 'x',    col: 4, row: 4, colSpan: 1, rowSpan: 1 },
  { id: 'j',        type: 'letter',    label: 'j',    col: 5, row: 4, colSpan: 1, rowSpan: 1 },
  { id: '.',        type: 'char',      label: '.',    col: 6, row: 4, colSpan: 1, rowSpan: 1, punct: true },
  { id: 'enter',    type: 'enter',     label: '↵',    col: 7, row: 4, colSpan: 1, rowSpan: 1, functional: true },
];

/**
 * Umlaut / German diacritic mappings to their base KASROZ keys.
 * When swiping in German on FUTO KASROZ, users glide over the base letter.
 * When tapping, users long-press the base key (or toggle the äöü quick-bar).
 */
export const UMLAUT_TO_BASE = {
  'ä': 'a',
  'ö': 'o',
  'ü': 'u',
  'ß': 's',
  'Ä': 'a',
  'Ö': 'o',
  'Ü': 'u',
};

export const BASE_TO_UMLAUT = {
  'a': 'ä',
  'o': 'ö',
  'u': 'ü',
  's': 'ß',
};

/**
 * Map a German character to its KASROZ key ID.
 */
export function charToKeyId(ch) {
  if (!ch) return null;
  if (ch === ' ') return 'space-r';
  const lower = ch.toLowerCase();
  if (UMLAUT_TO_BASE[lower]) return UMLAUT_TO_BASE[lower];
  if (KEY_MAP.has(lower)) return lower;
  return null;
}

/**
 * Normalize a German word for swipe path matching:
 * lowers case and folds ä->a, ö->o, ü->u, ß->s, stripping non-letter punctuation.
 */
export function normalizeForSwipe(word) {
  return word
    .toLowerCase()
    .split('')
    .map((ch) => UMLAUT_TO_BASE[ch] || ch)
    .filter((ch) => KEY_MAP.has(ch) && KEY_MAP.get(ch).type === 'letter')
    .join('');
}

/**
 * Fast lookup from key id to key metadata, including normalized grid center coordinates
 * in [0..GRID_COLS] x [0..GRID_ROWS].
 */
export const KEY_MAP = new Map();
export const LETTER_KEYS = [];
export const GRID_LOOKUP = Array.from({ length: GRID_ROWS }, () => Array(GRID_COLS).fill(null));

for (const key of KASROZ_KEYS) {
  const enriched = {
    ...key,
    cx: key.col + key.colSpan / 2,
    cy: key.row + key.rowSpan / 2,
  };
  KEY_MAP.set(key.id, enriched);
  if (key.type === 'letter') {
    LETTER_KEYS.push(enriched);
  }
  for (let r = key.row; r < key.row + key.rowSpan; r++) {
    for (let c = key.col; c < key.col + key.colSpan; c++) {
      GRID_LOOKUP[r][c] = key.id;
    }
  }
}

/**
 * Resolve any normalized 8x5 grid coordinate (including gaps/rims) to its exact key ID.
 */
export function gridCoordsToKeyId(nx, ny) {
  const c = Math.max(0, Math.min(GRID_COLS - 1, Math.floor(nx)));
  const r = Math.max(0, Math.min(GRID_ROWS - 1, Math.floor(ny)));
  return GRID_LOOKUP[r]?.[c] || null;
}

/**
 * Compute ideal KASROZ grid centers for a word (useful for swipe path guides & decoder).
 * Consecutive identical letters are collapsed for continuous glide paths, keeping metadata
 * of whether a double letter occurs (which in swipe typing is often a small pause/loop).
 */
export function getWordKeySequence(word) {
  const seq = [];
  for (const ch of word) {
    const keyId = charToKeyId(ch);
    if (!keyId) continue;
    const key = KEY_MAP.get(keyId);
    if (!key || key.type !== 'letter') continue;
    seq.push({
      char: ch,
      keyId,
      cx: key.cx,
      cy: key.cy,
      isUmlaut: Boolean(UMLAUT_TO_BASE[ch.toLowerCase()]),
      isUpper: ch !== ch.toLowerCase() && ch === ch.toUpperCase(),
    });
  }
  return seq;
}
