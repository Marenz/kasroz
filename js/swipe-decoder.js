/**
 * Geometric Swipe / Glide Path Decoder for KASROZ (German)
 *
 * Uses normalized 8x5 KASROZ grid coordinates, resampled polyline matching,
 * ordered monotone key-coverage alignment, start/end anchoring, and German
 * frequency priors — faithfully mirroring how FUTO Keyboard decodes German
 * umlauts (ä/ö/ü/ß) from their base keys (a/o/u/s).
 */

import { KEY_MAP, normalizeForSwipe } from './layout.js?v=16';
import { GERMAN_DICTIONARY, getDictionaryForLang } from './corpus.js?v=16';

const RESAMPLE_POINTS = 36;

function dist(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

export function pathLength(points) {
  let len = 0;
  for (let i = 1; i < points.length; i++) {
    len += dist(points[i - 1], points[i]);
  }
  return len;
}

/**
 * Resample a polyline to exactly `n` equidistant points.
 */
export function resamplePath(points, n = RESAMPLE_POINTS) {
  if (!points || points.length === 0) return [];
  if (points.length === 1) {
    return Array.from({ length: n }, () => ({ x: points[0].x, y: points[0].y }));
  }

  const totalLen = pathLength(points);
  if (totalLen < 1e-6) {
    return Array.from({ length: n }, () => ({ x: points[0].x, y: points[0].y }));
  }

  const step = totalLen / (n - 1);
  const resampled = [{ x: points[0].x, y: points[0].y }];
  let accumulated = 0;
  let prev = points[0];

  for (let i = 1; i < points.length; i++) {
    let curr = points[i];
    let segLen = dist(prev, curr);
    while (accumulated + segLen >= step && resampled.length < n) {
      const ratio = (step - accumulated) / segLen;
      const nx = prev.x + ratio * (curr.x - prev.x);
      const ny = prev.y + ratio * (curr.y - prev.y);
      const nextPt = { x: nx, y: ny };
      resampled.push(nextPt);
      prev = nextPt;
      segLen = dist(prev, curr);
      accumulated = 0;
    }
    accumulated += segLen;
    prev = curr;
  }

  while (resampled.length < n) {
    const last = points[points.length - 1];
    resampled.push({ x: last.x, y: last.y });
  }
  return resampled;
}

/**
 * Build geometric template for a word on the KASROZ 8x5 grid.
 */
export function buildWordTemplate(word, rank = 500) {
  const base = normalizeForSwipe(word);
  if (!base) return null;

  // Collapse consecutive identical base letters for continuous glide path
  const collapsed = [];
  for (const ch of base) {
    if (collapsed.length === 0 || collapsed[collapsed.length - 1] !== ch) {
      collapsed.push(ch);
    }
  }

  const centers = collapsed
    .map((ch) => KEY_MAP.get(ch))
    .filter(Boolean)
    .map((k) => ({ x: k.cx, y: k.cy, id: k.id }));

  if (centers.length === 0) return null;

  return {
    word,
    base,
    collapsed,
    centers,
    resampled: resamplePath(centers, RESAMPLE_POINTS),
    length: pathLength(centers),
    rank,
  };
}

export class KasrozSwipeDecoder {
  constructor(extraWords = [], langCode = 'de') {
    this.langCode = langCode;
    this.templates = [];
    this.byLower = new Map();
    this._initDictionary(extraWords, langCode);
  }

  _initDictionary(extraWords, langCode = 'de') {
    const dict = getDictionaryForLang(langCode) || GERMAN_DICTIONARY;
    for (const entry of dict) {
      this.addWord(entry.word, entry.rank);
    }
    for (const w of extraWords) {
      this.addWord(w, 200);
    }
  }

  setLanguage(langCode = 'de', extraWords = []) {
    this.langCode = langCode;
    this.templates = [];
    this.byLower = new Map();
    this._initDictionary(extraWords, langCode);
  }

  addWord(rawWord, rank = 250) {
    const clean = rawWord.replace(/[!?.,;:„“"()]/g, '').trim();
    if (!clean) return;
    const lower = clean.toLowerCase();
    if (this.byLower.has(lower)) return;
    const tpl = buildWordTemplate(lower, rank);
    if (!tpl) return;
    this.templates.push(tpl);
    this.byLower.set(lower, tpl);
  }

  /**
   * Ensure all words in the active lesson are present in the decoder vocabulary.
   */
  ensureWords(words) {
    for (const w of words) {
      this.addWord(w, 120);
    }
  }

  /**
   * Decode a normalized KASROZ-grid pointer stroke into ranked German candidates.
   * @param {Array<{x: number, y: number}>} rawPoints - coordinates in [0..8] x [0..5]
   * @param {Object} options - { limit, hintWord }
   * @returns {Array<{ word: string, score: number, base: string, isExactBaseMatch: boolean }>}
   */
  decode(rawPoints, options = {}) {
    const { limit = 4, hintWord = null } = options;
    if (!rawPoints || rawPoints.length < 2) return [];

    const userResampled = resamplePath(rawPoints, RESAMPLE_POINTS);
    const userLen = pathLength(rawPoints);
    const startPt = rawPoints[0];
    const endPt = rawPoints[rawPoints.length - 1];
    const hintClean = hintWord ? hintWord.replace(/[!?.,;:„“"()]/g, '').toLowerCase() : null;
    const hintBase = hintClean ? normalizeForSwipe(hintClean) : null;
    const hintCollapsed = hintBase
      ? hintBase.split('').filter((ch, i, arr) => i === 0 || arr[i - 1] !== ch).join('')
      : null;

    const scored = [];

    for (const tpl of this.templates) {
      // Single-letter words shouldn't match long multi-key swipes
      if (tpl.collapsed.length === 1 && userLen > 0.75) continue;

      const dStart = dist(startPt, tpl.centers[0]);
      if (dStart > 1.45) continue;

      const dEnd = dist(endPt, tpl.centers[tpl.centers.length - 1]);
      if (dEnd > 1.45) continue;

      // 1. Shape distance across resampled points
      let shapeSum = 0;
      for (let i = 0; i < RESAMPLE_POINTS; i++) {
        shapeSum += dist(userResampled[i], tpl.resampled[i]);
      }
      const shapeDist = shapeSum / RESAMPLE_POINTS;

      // 2. Ordered monotone alignment: verify user stroke passes near every key in order
      const coverage = orderedKeyCoverage(userResampled, tpl.centers);

      // 3. Arc length mismatch penalty
      const expectedLen = Math.max(tpl.length, 0.5);
      const lenRatio = Math.abs(userLen - expectedLen) / Math.max(expectedLen, userLen, 0.8);

      // 4. Frequency prior (small nudge for common German words)
      const freqPrior = Math.log10(tpl.rank + 10) * 0.06;

      // Combine into unified lower-is-better cost
      let cost =
        shapeDist * 0.95 +
        coverage * 1.15 +
        dStart * 0.75 +
        dEnd * 0.75 +
        lenRatio * 0.45 +
        freqPrior;

      // Slight tie-breaker when a homograph shares the exact base or collapsed path as the target word
      // (e.g., schon vs schön, das vs dass, wurde vs würde — just like a context LM!)
      const tplCollapsed = tpl.collapsed.join('');
      const isHintHomograph =
        hintClean &&
        tpl.word === hintClean &&
        ((hintBase && tpl.base === hintBase) || (hintCollapsed && tplCollapsed === hintCollapsed));
      if (isHintHomograph) {
        cost -= 0.1;
      }

      if (cost < 2.35) {
        scored.push({
          word: tpl.word,
          base: tpl.base,
          cost,
          dStart,
          dEnd,
          coverage,
          shapeDist,
        });
      }
    }

    scored.sort((a, b) => a.cost - b.cost);
    return scored.slice(0, limit);
  }
}

/**
 * Dynamic-programming ordered alignment measuring how closely the user's stroke
 * passes near each key center of the word in sequence.
 */
function orderedKeyCoverage(userPts, keyCenters) {
  const m = keyCenters.length;
  const n = userPts.length;
  if (m === 1) {
    let best = Infinity;
    for (let i = 0; i < n; i++) {
      best = Math.min(best, dist(userPts[i], keyCenters[0]));
    }
    return best;
  }

  // DP: dp[k][i] = min sum of distances matching keyCenters[0..k] ending at userPts[i]
  let prev = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    prev[i] = dist(userPts[i], keyCenters[0]);
  }
  // Prefix minimum for monotone transition
  for (let i = 1; i < n; i++) {
    if (prev[i - 1] < prev[i]) prev[i] = prev[i - 1];
  }

  for (let k = 1; k < m; k++) {
    const curr = new Float64Array(n);
    const center = keyCenters[k];
    for (let i = 0; i < n; i++) {
      const d = dist(userPts[i], center);
      curr[i] = prev[i] + d;
    }
    for (let i = 1; i < n; i++) {
      if (curr[i - 1] < curr[i]) curr[i] = curr[i - 1];
    }
    prev = curr;
  }

  return prev[n - 1] / m;
}
