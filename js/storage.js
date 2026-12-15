/**
 * Persistent Learning Progress, Per-Key Mastery Stats & Settings
 */

const STORAGE_KEY = 'kasroz_deutsch_trainer_v1';

const SUPPORTED_PRACTICE_LANGS = ['de', 'en', 'es', 'fr', 'it', 'pt'];

function detectBrowserPracticeLang() {
  if (typeof navigator === 'undefined' || !navigator.language) return 'en';
  const base = navigator.language.slice(0, 2).toLowerCase();
  return SUPPORTED_PRACTICE_LANGS.includes(base) ? base : 'en';
}

function detectBrowserUiLang() {
  if (typeof navigator === 'undefined' || !navigator.language) return 'en';
  return navigator.language.toLowerCase().startsWith('de') ? 'de' : 'en';
}

export const DEFAULT_SETTINGS = {
  uiLang: detectBrowserUiLang(),         // 'de' | 'en'
  practiceLang: detectBrowserPracticeLang(), // 'de' | 'en' | 'es' | 'fr' | 'it' | 'pt'
  inputMode: 'hybrid',       // 'hybrid' | 'swipe' | 'tap'
  guideMode: 'auto',         // 'always' | 'auto' | 'mistake' | 'off'
  blindMode: false,          // fade out mastered key labels
  smartRequeue: true,        // auto-repeat missed/hesitant words later in the same session
  masteryPreset: 'standard', // 'relaxed' | 'standard' | 'fast'
  umlautTapMode: 'longpress',// 'longpress' | 'forgiving'
  keyboardSize: 'phone',     // 'phone' | 'compact' | 'wide'
  oneHandAlign: 'center',    // 'left' | 'center' | 'right'
  soundEnabled: true,
  hapticsEnabled: true,
  theme: 'dark',             // 'dark' | 'light'
  wordCount: 5,
  wordCountCustomized: false,
  lastStageId: null,
  onboardingDismissed: false,
  customText: 'Übung macht den Meister! Practice makes your fingers flow naturally on KASROZ.',
};

function createEmptyLangBucket() {
  return {
    keyStats: {},
    wordStats: {},
    weakWords: {},
    stageProgress: {},
    stageUnlockedBatch: {},
    lastStageId: null,
  };
}

export function createEmptyState() {
  return {
    settings: { ...DEFAULT_SETTINGS },
    // Active language mirrors (always kept in sync with langBuckets[settings.practiceLang])
    keyStats: {},
    wordStats: {},
    weakWords: {},
    stageProgress: {},
    stageUnlockedBatch: {},
    // Per-language isolated progress buckets
    langBuckets: {},
    // Global Totals
    totals: {
      wordsCompleted: 0,
      charsTyped: 0,
      swipesCompleted: 0,
      tapsCompleted: 0,
      sessionsCompleted: 0,
      streakDays: 1,
      lastPracticeDate: new Date().toISOString().slice(0, 10),
    },
    history: [], // recent sessions: { date, stageId, lang, wpm, acc, words, mode }
  };
}

export function hydrateState(parsed) {
  const base = createEmptyState();
  const mergedSettings = { ...DEFAULT_SETTINGS, ...(parsed?.settings || {}) };

  // Preserve German default for existing pre-multilang exports/localStorage
  if (!parsed?.settings?.practiceLang && parsed?.totals?.wordsCompleted > 0) {
    mergedSettings.practiceLang = 'de';
  }
  if (!SUPPORTED_PRACTICE_LANGS.includes(mergedSettings.practiceLang)) {
    mergedSettings.practiceLang = 'en';
  }
  if (!parsed?.settings?.wordCountCustomized && mergedSettings.wordCount === 25) {
    mergedSettings.wordCount = 5;
  }
  if (![3, 5, 7, 10].includes(mergedSettings.wordCount)) {
    mergedSettings.wordCount = 5;
  }

  const activeLang = mergedSettings.practiceLang;
  const langBuckets = { ...(parsed?.langBuckets || {}) };

  const activeBucket = {
    ...createEmptyLangBucket(),
    ...(langBuckets[activeLang] || {}),
    keyStats: parsed?.keyStats || langBuckets[activeLang]?.keyStats || {},
    wordStats: parsed?.wordStats || langBuckets[activeLang]?.wordStats || {},
    weakWords: parsed?.weakWords || langBuckets[activeLang]?.weakWords || {},
    stageProgress: parsed?.stageProgress || langBuckets[activeLang]?.stageProgress || {},
    stageUnlockedBatch: parsed?.stageUnlockedBatch || langBuckets[activeLang]?.stageUnlockedBatch || {},
    lastStageId: mergedSettings.lastStageId || langBuckets[activeLang]?.lastStageId || null,
  };
  langBuckets[activeLang] = activeBucket;

  return {
    ...base,
    ...(parsed || {}),
    settings: mergedSettings,
    totals: { ...base.totals, ...(parsed?.totals || {}) },
    keyStats: activeBucket.keyStats,
    wordStats: activeBucket.wordStats,
    weakWords: activeBucket.weakWords,
    stageProgress: activeBucket.stageProgress,
    stageUnlockedBatch: activeBucket.stageUnlockedBatch,
    langBuckets,
    history: Array.isArray(parsed?.history) ? parsed.history.slice(-40) : [],
  };
}

/**
 * Switch the active practice language while cleanly preserving each language's own SRS & key progress.
 */
export function switchPracticeLanguage(state, newLang) {
  if (!SUPPORTED_PRACTICE_LANGS.includes(newLang)) return state;
  const oldLang = state.settings.practiceLang || 'de';
  if (!state.langBuckets) state.langBuckets = {};

  // Persist current language bucket
  state.langBuckets[oldLang] = {
    keyStats: state.keyStats || {},
    wordStats: state.wordStats || {},
    weakWords: state.weakWords || {},
    stageProgress: state.stageProgress || {},
    stageUnlockedBatch: state.stageUnlockedBatch || {},
    lastStageId: state.settings.lastStageId || null,
  };

  // Load target language bucket
  const target = { ...createEmptyLangBucket(), ...(state.langBuckets[newLang] || {}) };
  state.langBuckets[newLang] = target;

  state.settings.practiceLang = newLang;
  state.settings.lastStageId = target.lastStageId || null;
  state.keyStats = target.keyStats;
  state.wordStats = target.wordStats;
  state.weakWords = target.weakWords;
  state.stageProgress = target.stageProgress;
  state.stageUnlockedBatch = target.stageUnlockedBatch;

  saveState(state);
  return state;
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyState();
    return hydrateState(JSON.parse(raw));
  } catch {
    return createEmptyState();
  }
}

/* ---------- Automatic Server Sync (home.mare.nz / fortuna only) ---------- */
let syncTimer = null;
let lastSyncStatus = 'idle'; // 'idle' | 'syncing' | 'synced' | 'offline' | 'local'
let lastSyncedAt = null;
let pendingStateRef = null;

export function isServerSyncHost() {
  if (typeof window === 'undefined' || !window.location) return false;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1' || host.endsWith('home.mare.nz');
}

export function getSyncStatus() {
  if (!isServerSyncHost()) return { status: 'local', updatedAt: null };
  return { status: lastSyncStatus, updatedAt: lastSyncedAt };
}

function stateRichness(s) {
  if (!s) return 0;
  return (s.totals?.wordsCompleted || 0) * 100 + Object.keys(s.wordStats || {}).length * 10;
}

export async function pushStateToServer(state, { forceReset = false } = {}) {
  if (!isServerSyncHost() || typeof fetch !== 'function') return { ok: false };
  try {
    lastSyncStatus = 'syncing';
    const res = await fetch('./api/stats', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ state, forceReset }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    lastSyncStatus = 'synced';
    lastSyncedAt = data.updatedAt || Date.now();
    return data;
  } catch {
    lastSyncStatus = 'offline';
    return { ok: false };
  }
}

export function scheduleServerSync(state, delayMs = 900) {
  if (!isServerSyncHost()) return;
  pendingStateRef = state;
  if (syncTimer) clearTimeout(syncTimer);
  syncTimer = setTimeout(() => {
    syncTimer = null;
    if (pendingStateRef) pushStateToServer(pendingStateRef);
  }, delayMs);
}

export function flushSyncBeacon(state) {
  if (!isServerSyncHost() || typeof navigator === 'undefined' || typeof navigator.sendBeacon !== 'function') return;
  try {
    const blob = new Blob([JSON.stringify({ state, forceReset: false })], { type: 'application/json' });
    navigator.sendBeacon('./api/stats', blob);
  } catch {
    // ignore beacon errors
  }
}

export function logAttemptTelemetry(payload) {
  if (!isServerSyncHost() || typeof fetch !== 'function') return;
  fetch('./api/attempt', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    keepalive: true,
  }).catch(() => {});
}

/**
 * Bidirectional startup sync:
 * - If local has more progress than server (e.g. first upload from phone), pushes local to server.
 * - If server has more progress than local (e.g. fresh desktop tab), returns hydrated server state.
 */
export async function syncStateOnStartup(localState) {
  if (!isServerSyncHost() || typeof fetch !== 'function') return { state: localState, changed: false };
  try {
    lastSyncStatus = 'syncing';
    const res = await fetch('./api/stats', { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const serverState = data.state ? hydrateState(data.state) : null;

    const localRich = stateRichness(localState);
    const serverRich = stateRichness(serverState);

    if (serverState && serverRich > localRich) {
      saveState(serverState, { skipSync: true });
      lastSyncStatus = 'synced';
      lastSyncedAt = data.updatedAt || Date.now();
      return { state: serverState, changed: true };
    }

    if (localRich > 0 && localRich >= serverRich) {
      await pushStateToServer(localState);
    } else {
      lastSyncStatus = 'synced';
      lastSyncedAt = data.updatedAt || Date.now();
    }
    return { state: localState, changed: false };
  } catch {
    lastSyncStatus = 'offline';
    return { state: localState, changed: false };
  }
}

export function saveState(state, { skipSync = false } = {}) {
  // Keep active language bucket mirrored before persisting
  const activeLang = state.settings?.practiceLang || 'de';
  if (!state.langBuckets) state.langBuckets = {};
  state.langBuckets[activeLang] = {
    keyStats: state.keyStats || {},
    wordStats: state.wordStats || {},
    weakWords: state.weakWords || {},
    stageProgress: state.stageProgress || {},
    stageUnlockedBatch: state.stageUnlockedBatch || {},
    lastStageId: state.settings?.lastStageId || null,
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
  if (!skipSync) {
    scheduleServerSync(state);
  }
}

export function resetProgress(state) {
  const fresh = createEmptyState();
  fresh.settings = { ...state.settings };
  saveState(fresh, { skipSync: true });
  pushStateToServer(fresh, { forceReset: true });
  return fresh;
}

/**
 * Record an individual key attempt (from tap or swipe word attribution).
 */
export function recordKeyAttempt(state, charLower, isCorrect, elapsedMs = null) {
  if (!charLower) return;
  const k = charLower.toLowerCase();
  if (!state.keyStats[k]) {
    state.keyStats[k] = { attempts: 0, correct: 0, totalMs: 0, timedCount: 0, avgMs: 0 };
  }
  const entry = state.keyStats[k];
  entry.attempts += 1;
  if (isCorrect) entry.correct += 1;
  if (elapsedMs != null && elapsedMs > 30 && elapsedMs < 4500) {
    entry.totalMs += elapsedMs;
    entry.timedCount = (entry.timedCount || 0) + 1;
    entry.avgMs = Math.round(entry.totalMs / entry.timedCount);
  }
}

/**
 * Record word miss or mastery for adaptive weak-word drill.
 */
export function recordWordOutcome(state, word, hadError) {
  const lower = word.replace(/[!?.,;:„“"()]/g, '').toLowerCase();
  if (!lower) return;
  if (hadError) {
    state.weakWords[lower] = Math.min(10, (state.weakWords[lower] || 0) + 2);
  } else if (state.weakWords[lower]) {
    state.weakWords[lower] = Math.max(0, state.weakWords[lower] - 1);
    if (state.weakWords[lower] === 0) delete state.weakWords[lower];
  }
}

/**
 * Compute mastery level [0..1] for a key for heatmap & blind-mode fading.
 */
export function getKeyMastery(state, keyId) {
  const s = state.keyStats[keyId];
  if (!s || s.attempts < 3) return null; // unmeasured yet
  const acc = s.correct / s.attempts;
  // Speed score: 250ms = 1.0, 900ms = 0.25
  const speedScore = s.avgMs > 0
    ? Math.max(0.2, Math.min(1, 1 - (s.avgMs - 260) / 850))
    : 0.7;
  const confidence = Math.min(1, s.attempts / 12);
  return Math.max(0, Math.min(1, (acc * 0.72 + speedScore * 0.28) * (0.5 + 0.5 * confidence)));
}

/**
 * Record completed session and update stage stars & daily streak.
 */
export function recordSession(state, {
  stageId,
  wpm,
  execWpm = 0,
  acc,
  words,
  mode,
  avgReactionMs = 0,
  avgExecMs = 0,
  avgTotalMs = 0,
}) {
  const today = new Date().toISOString().slice(0, 10);
  if (state.totals.lastPracticeDate !== today) {
    const prev = new Date(state.totals.lastPracticeDate);
    const curr = new Date(today);
    const diffDays = Math.round((curr - prev) / 86400000);
    if (diffDays === 1) {
      state.totals.streakDays = (state.totals.streakDays || 0) + 1;
    } else if (diffDays > 1) {
      state.totals.streakDays = 1;
    }
    state.totals.lastPracticeDate = today;
  }

  state.totals.sessionsCompleted += 1;

  const prevStage = state.stageProgress[stageId] || { sessions: 0, bestWpm: 0, bestAcc: 0, stars: 0 };
  const stars = acc >= 96 && wpm >= 28 ? 3 : acc >= 90 && wpm >= 16 ? 2 : 1;

  state.stageProgress[stageId] = {
    sessions: prevStage.sessions + 1,
    bestWpm: Math.max(prevStage.bestWpm, wpm),
    bestAcc: Math.max(prevStage.bestAcc, acc),
    stars: Math.max(prevStage.stars, stars),
  };

  state.history.push({
    date: today,
    ts: Date.now(),
    stageId,
    wpm,
    execWpm,
    acc,
    words,
    mode,
    avgReactionMs,
    avgExecMs,
    avgTotalMs,
  });
  if (state.history.length > 40) state.history.shift();
  saveState(state);
}
