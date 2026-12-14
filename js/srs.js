/**
 * Smart Spaced Repetition (SRS) & Per-Word Motor-Timing Engine
 *
 * Tracks exact timing phases per German word:
 *   1. reactionMs : wordShownAt -> firstInputAt (visual recognition + finding first KASROZ key)
 *   2. execMs     : firstInputAt -> completedAt (pure motor execution speed on KASROZ)
 *   3. totalMs    : wordShownAt -> completedAt  (reactionMs + execMs)
 *   4. totalWpm   : standard WPM over totalMs
 *   5. execWpm    : pure motor WPM from reaction time to word completion
 *
 * Combines SM-2-style ease & expanding review intervals with motor fluency grading
 * (accuracy + reaction latency + execution speed) for both intra-session re-queueing
 * and cross-session spaced repetition.
 */

const MIN_EASE = 1.3;
const MAX_EASE = 3.0;
const INITIAL_EASE = 2.3;

export const REQUIRED_GUIDED_REPS = 10;
export const REQUIRED_UNASSISTED_FAST_REPS = 5;

export const MASTERY_PRESETS = {
  relaxed:  { minWpm: 16, maxReactionMs: 1350, reactFlexMs: 260, reactPerExtraCharMs: 75, maxMsPerChar: 340, minExecFloorMs: 680 },
  standard: { minWpm: 20, maxReactionMs: 1150, reactFlexMs: 230, reactPerExtraCharMs: 65, maxMsPerChar: 265, minExecFloorMs: 560 },
  fast:     { minWpm: 32, maxReactionMs: 820,  reactFlexMs: 140, reactPerExtraCharMs: 45, maxMsPerChar: 190, minExecFloorMs: 420 },
};

export function getMasteryThresholds(preset = 'standard') {
  return MASTERY_PRESETS[preset] || MASTERY_PRESETS.standard;
}

/**
 * Compute target reaction allowance (ms) scaled gently for longer multi-row words
 * (e.g., 6-letter "werden" gets +195ms planning headroom over 2-3 letter words).
 */
export function getMaxReactionMs(charCount, thresholds) {
  const extraChars = Math.max(0, Math.max(1, charCount) - 3);
  return (thresholds.maxReactionMs || 1150) + extraChars * (thresholds.reactPerExtraCharMs || 65);
}

/**
 * Compute max allowed execution time (ms) for a word of given length,
 * ensuring short 2-3 letter words like "in" or "der" aren't unfairly penalized.
 */
export function getMaxExecMs(charCount, thresholds) {
  return Math.max(thresholds.minExecFloorMs || 560, Math.max(1, charCount) * (thresholds.maxMsPerChar || 265));
}

// Base intervals in milliseconds for consecutive clean reps
const STEP_INTERVALS_MS = [
  45 * 1000,           // rep 1: 45s (allows quick consolidation)
  4 * 60 * 1000,       // rep 2: 4 min
  25 * 60 * 1000,      // rep 3: 25 min
  3 * 3600 * 1000,     // rep 4: 3 hours
  24 * 3600 * 1000,    // rep 5: 1 day
];

/**
 * Compute WPM safely for a single word or aggregate character count.
 * Standard typing convention: 1 word = 5 characters.
 */
export function computeWpm(charCount, durationMs) {
  if (!charCount || !durationMs || durationMs <= 0) return 0;
  // Guard against single-tap / ultra-tiny duration explosions
  const clampedMs = Math.max(durationMs, 120);
  return Math.min(260, Math.round((charCount / 5) / (clampedMs / 60000)));
}

/**
 * Normalize a word token into its canonical stats key.
 */
export function canonicalWordKey(rawWord) {
  return String(rawWord || '')
    .replace(/[!?.,;:„“"()]/g, '')
    .trim()
    .toLowerCase();
}

/**
 * Create a fresh per-word telemetry + SRS record.
 */
export function createWordRecord(wordKey) {
  return {
    word: wordKey,
    attempts: 0,
    correct: 0,
    misses: 0,
    errorCountTotal: 0,

    // Running averages & personal bests (ms)
    totalReactionMs: 0,
    totalExecMs: 0,
    totalDurationMs: 0,
    avgReactionMs: 0,
    bestReactionMs: null,
    lastReactionMs: 0,

    avgExecMs: 0,
    bestExecMs: null,
    lastExecMs: 0,

    avgTotalMs: 0,
    bestTotalMs: null,
    lastTotalMs: 0,

    avgWpm: 0,
    bestWpm: 0,
    avgExecWpm: 0,
    bestExecWpm: 0,
    lastWpm: 0,
    lastExecWpm: 0,

    // Spaced Repetition (SRS) state
    ease: INITIAL_EASE,
    reps: 0,
    guidedReps: 0,
    unassistedFastReps: 0,
    lapses: 0,
    intervalMs: 0,
    dueAt: 0,
    lastSeenAt: 0,
    lastQuality: 0,
    problemScore: 0,
    masteryState: 'new', // 'new' | 'problem' | 'learning' | 'review' | 'mastered'

    // Recent attempts ring buffer (up to 12)
    recent: [],
  };
}

/**
 * Grade a single word attempt on a 0..5 scale based on errors, reaction latency,
 * and execution speed per character.
 */
export function gradeWordAttempt({ charCount, reactionMs, execMs, errors = 0 }) {
  if (errors >= 2) return 0;
  if (errors === 1) return 1;

  const msPerChar = execMs / Math.max(1, charCount);
  const fastReaction = reactionMs <= 700;
  const slowReaction = reactionMs >= 1350;
  const fastExec = msPerChar <= 300;
  const slowExec = msPerChar >= 620;

  if (fastReaction && fastExec) return 5;
  if (!slowReaction && !slowExec) return 4;
  return 3; // Clean but hesitant -> keep interval shorter for motor fluency
}

/**
 * Compute pause-resistant rolling reaction & execution averages from recent attempts
 * (ignores distracted pauses > 3500ms so one coffee break never ruins stats).
 */
export function getRecentTimingAverages(rec) {
  if (!rec || !Array.isArray(rec.recent) || rec.recent.length === 0) {
    return {
      recentReactionMs: rec?.avgReactionMs || 0,
      recentExecMs: rec?.avgExecMs || 0,
      recentTotalMs: rec?.avgTotalMs || 0,
    };
  }
  const cleanReact = rec.recent.filter((r) => r.reactionMs > 0 && r.reactionMs <= 3500);
  const cleanExec = rec.recent.filter((r) => r.errors === 0 && r.execMs > 0 && r.execMs <= 3500);
  const rSrc = cleanReact.length > 0 ? cleanReact : rec.recent;
  const eSrc = cleanExec.length > 0 ? cleanExec : rec.recent;

  const recentReactionMs = Math.round(rSrc.reduce((a, r) => a + r.reactionMs, 0) / rSrc.length);
  const recentExecMs = Math.round(eSrc.reduce((a, r) => a + r.execMs, 0) / eSrc.length);
  return {
    recentReactionMs,
    recentExecMs,
    recentTotalMs: recentReactionMs + recentExecMs,
  };
}

/**
 * Compute a composite problem score based on RECENT performance (not permanent lifetime lapses!),
 * so words you have truly improved on naturally drop out of Problem status.
 */
export function computeProblemScore(rec, now = Date.now()) {
  if (!rec || rec.attempts === 0) return 0;

  const window = rec.recent?.slice(-10) || [];
  const recentMisses = window.filter((r) => r.errors > 0).length;
  const recentErrRate = window.length ? recentMisses / window.length : rec.misses / rec.attempts;
  const lifetimeErrRate = rec.misses / rec.attempts;

  const { recentReactionMs, recentExecMs } = getRecentTimingAverages(rec);

  // Reaction slowness penalty above comfortable mobile swipe baseline (950ms)
  const reactPenalty = Math.max(0, (recentReactionMs - 950) / 450);
  // Execution slowness penalty above 260ms/char
  const chars = Math.max(2, rec.word.length);
  const msPerChar = recentExecMs / chars;
  const execPenalty = Math.max(0, (msPerChar - 260) / 220);

  // Overdue bonus (if due for review)
  let overdueBonus = 0;
  if (rec.dueAt > 0 && now >= rec.dueAt) {
    const overdueRatio = (now - rec.dueAt) / Math.max(60_000, rec.intervalMs || 60_000);
    overdueBonus = Math.min(2.5, 0.5 + Math.log1p(overdueRatio));
  }

  // Mastered words with low recent errors get a clean discount
  const masteredDiscount = isWordMastered(rec) && recentErrRate <= 0.15 ? 2.5 : 0;

  const raw = Math.max(
    0,
    recentErrRate * 12.0 +
    lifetimeErrRate * 2.5 +
    reactPenalty * 2.2 +
    execPenalty * 2.4 +
    overdueBonus -
    masteredDiscount
  );

  return Math.round(raw * 10) / 10;
}

/**
 * Check if a word has reached true unassisted speed mastery.
 */
export function isWordMastered(rec) {
  return Boolean(rec && (rec.unassistedFastReps || 0) >= REQUIRED_UNASSISTED_FAST_REPS);
}

/**
 * Evaluate mastery progress across a set of words (e.g. a 5-word mini-set).
 * Progression to new words stays gated until every word in the set is mastered fast enough without help.
 */
export function evaluateSetMastery(wordStats, setWords) {
  const uniqueKeys = [];
  const seen = new Set();
  for (const raw of setWords || []) {
    const k = canonicalWordKey(raw);
    if (k && !seen.has(k)) {
      seen.add(k);
      uniqueKeys.push({ raw, key: k });
    }
  }

  const items = uniqueKeys.map(({ raw, key }) => {
    const rec = wordStats?.[key] || null;
    const guidedReps = rec?.guidedReps || 0;
    const unassistedFastReps = rec?.unassistedFastReps || 0;
    const mastered = isWordMastered(rec);
    const phase = mastered
      ? 'mastered'
      : guidedReps >= REQUIRED_GUIDED_REPS
        ? 'unassisted'
        : rec?.masteryState === 'problem'
          ? 'problem'
          : 'guided';

    return {
      word: raw,
      key,
      rec,
      guidedReps,
      unassistedFastReps,
      mastered,
      phase,
    };
  });

  const masteredCount = items.filter((i) => i.mastered).length;
  return {
    items,
    totalCount: items.length,
    masteredCount,
    remainingCount: items.length - masteredCount,
    allMastered: items.length > 0 && masteredCount === items.length,
    unmasteredWords: items.filter((i) => !i.mastered).map((i) => i.word),
  };
}

/**
 * Classify mastery state for badges & filtering.
 * A mastered word stays mastered unless it hits 2+ errors in its last 5 attempts.
 */
export function classifyMasteryState(rec) {
  if (!rec || rec.attempts === 0) return 'new';
  const last5 = (rec.recent || []).slice(-5);
  const recent5Errors = last5.filter((r) => r.errors > 0).length;
  const recentErrRate = last5.length ? recent5Errors / last5.length : rec.misses / rec.attempts;

  if (isWordMastered(rec) && recent5Errors < 2) {
    return 'mastered';
  }
  if (recent5Errors >= 2 || recentErrRate >= 0.4 || rec.problemScore >= 7.5) {
    return 'problem';
  }
  if ((rec.guidedReps || 0) >= REQUIRED_GUIDED_REPS) {
    return 'review';
  }
  return 'learning';
}

/**
 * Recompute problemScore, masteryState, and pause-resistant display averages for loaded stats.
 */
export function refreshAllWordStats(wordStats, now = Date.now()) {
  for (const rec of Object.values(wordStats || {})) {
    if (!rec || !rec.attempts) continue;
    rec.problemScore = computeProblemScore(rec, now);
    rec.masteryState = classifyMasteryState(rec);
  }
}

/**
 * Record a completed word attempt into `wordStats`, updating timing stats,
 * unassisted speed-mastery counters, and SRS schedule.
 */
export function recordWordTimingAndSRS(wordStats, rawWord, {
  reactionMs,
  execMs,
  errors = 0,
  mode = 'hybrid',
  usedHelp = false,
  masteryPreset = 'standard',
  now = Date.now(),
}) {
  const key = canonicalWordKey(rawWord);
  if (!key) return null;

  const cleanReaction = Math.max(40, Math.min(15000, Math.round(reactionMs || 0)));
  const cleanExec = Math.max(60, Math.min(20000, Math.round(execMs || 0)));
  const totalMs = cleanReaction + cleanExec;
  const charCount = Math.max(1, key.length);

  const wpm = computeWpm(charCount, totalMs);
  const execWpm = computeWpm(charCount, cleanExec);
  const quality = gradeWordAttempt({ charCount, reactionMs: cleanReaction, execMs: cleanExec, errors });
  const thresholds = getMasteryThresholds(masteryPreset);

  if (!wordStats[key]) {
    wordStats[key] = createWordRecord(key);
  }
  const rec = wordStats[key];
  // Backfill new mastery fields for records saved prior to this update
  if (typeof rec.guidedReps !== 'number') rec.guidedReps = Math.min(REQUIRED_GUIDED_REPS, rec.reps || 0);
  if (typeof rec.unassistedFastReps !== 'number') rec.unassistedFastReps = 0;

  // Update attempt counts
  rec.attempts += 1;
  if (errors === 0) {
    rec.correct += 1;
  } else {
    rec.misses += 1;
    rec.errorCountTotal += errors;
  }

  // Update timing aggregates (ignore distracted >3500ms pauses from corrupting averages)
  const cappedReaction = Math.min(cleanReaction, 3500);
  const cappedExec = Math.min(cleanExec, 3500);
  const cappedTotal = cappedReaction + cappedExec;

  rec.totalReactionMs += cappedReaction;
  rec.totalExecMs += cappedExec;
  rec.totalDurationMs += cappedTotal;

  rec.avgReactionMs = Math.round(rec.totalReactionMs / rec.attempts);
  rec.avgExecMs = Math.round(rec.totalExecMs / rec.attempts);
  rec.avgTotalMs = Math.round(rec.totalDurationMs / rec.attempts);

  rec.lastReactionMs = cleanReaction;
  rec.lastExecMs = cleanExec;
  rec.lastTotalMs = totalMs;

  if (errors === 0) {
    rec.bestReactionMs = rec.bestReactionMs === null ? cleanReaction : Math.min(rec.bestReactionMs, cleanReaction);
    rec.bestExecMs = rec.bestExecMs === null ? cleanExec : Math.min(rec.bestExecMs, cleanExec);
    rec.bestTotalMs = rec.bestTotalMs === null ? totalMs : Math.min(rec.bestTotalMs, totalMs);
    rec.bestWpm = Math.max(rec.bestWpm || 0, wpm);
    rec.bestExecWpm = Math.max(rec.bestExecWpm || 0, execWpm);
  }

  rec.avgWpm = computeWpm(charCount, rec.avgTotalMs);
  rec.avgExecWpm = computeWpm(charCount, rec.avgExecMs);
  rec.lastWpm = wpm;
  rec.lastExecWpm = execWpm;

  // Unassisted speed-mastery evaluation (calibrated to real mobile thumb-swipe ergonomics):
  // Scales reaction headroom gently for longer multi-row words (e.g. "werden"), and lets fast
  // swipe execution compensate up to reactFlexMs as long as total time fits the combined budget.
  const maxReactionMs = getMaxReactionMs(charCount, thresholds);
  const maxExecMs = getMaxExecMs(charCount, thresholds);
  const maxTotalBudget = maxReactionMs + maxExecMs;
  const hardReactCap = maxReactionMs + (thresholds.reactFlexMs || 230);
  const hardExecCap = maxExecMs + 160;

  const reactOk = cleanReaction <= hardReactCap;
  const execOk = cleanExec <= hardExecCap;
  const totalOk = totalMs <= maxTotalBudget;
  const fastEnough = reactOk && execOk && totalOk;
  const slowReason = fastEnough
    ? null
    : !reactOk && !execOk
      ? 'both'
      : !reactOk || (!totalOk && cleanReaction > maxReactionMs)
        ? 'reaction'
        : 'exec';
  let masteryOutcome = 'guided'; // 'guided' | 'passed_unassisted' | 'too_slow' | 'missed' | 'ready_no_help'

  if (errors > 0) {
    // Gentle mistake handling:
    // - 1 slip during guided phase: hold progress (no regression)
    // - 1 slip during unassisted phase: step back only 1 rep (stay in unassisted phase!)
    // - 2+ errors on the same word: step back 1-2 reps and give 1 guided reinforcement rep
    if (errors === 1) {
      if (rec.guidedReps >= REQUIRED_GUIDED_REPS) {
        rec.unassistedFastReps = Math.max(0, rec.unassistedFastReps - 1);
      }
    } else {
      rec.unassistedFastReps = Math.max(0, rec.unassistedFastReps - Math.min(2, errors));
      if (rec.guidedReps >= REQUIRED_GUIDED_REPS) {
        rec.guidedReps = REQUIRED_GUIDED_REPS - 1;
      }
    }
    masteryOutcome = 'missed';
  } else if (usedHelp) {
    rec.guidedReps = Math.min(REQUIRED_GUIDED_REPS, rec.guidedReps + 1);
    masteryOutcome = rec.guidedReps >= REQUIRED_GUIDED_REPS ? 'ready_no_help' : 'guided';
  } else {
    // Clean attempt WITHOUT help!
    rec.guidedReps = REQUIRED_GUIDED_REPS;
    if (fastEnough) {
      rec.unassistedFastReps = Math.min(REQUIRED_UNASSISTED_FAST_REPS + 4, rec.unassistedFastReps + 1);
      masteryOutcome = 'passed_unassisted';
    } else {
      masteryOutcome = 'too_slow';
    }
  }

  // Record in recent history
  const attempt = {
    ts: now,
    reactionMs: cleanReaction,
    execMs: cleanExec,
    totalMs,
    wpm,
    execWpm,
    errors,
    quality,
    usedHelp,
    fastEnough,
    masteryOutcome,
    mode,
  };
  rec.recent.push(attempt);
  if (rec.recent.length > 12) rec.recent.shift();

  // SM-2 adapted for motor/typing memory
  rec.lastSeenAt = now;
  rec.lastQuality = quality;

  if (quality < 3) {
    rec.reps = Math.max(0, rec.reps - 1);
    rec.lapses += 1;
    rec.ease = Math.max(MIN_EASE, +(rec.ease - (quality === 0 ? 0.14 : 0.08)).toFixed(2));
    rec.intervalMs = 20 * 1000;
  } else {
    rec.reps += 1;
    const delta = 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02);
    rec.ease = Math.max(MIN_EASE, Math.min(MAX_EASE, +(rec.ease + delta).toFixed(2)));

    if (rec.reps <= STEP_INTERVALS_MS.length) {
      const baseInt = STEP_INTERVALS_MS[rec.reps - 1];
      const speedMult = quality === 5 ? 1.25 : quality === 4 ? 1.0 : 0.6;
      rec.intervalMs = Math.round(baseInt * speedMult);
    } else {
      const prev = rec.intervalMs || STEP_INTERVALS_MS[STEP_INTERVALS_MS.length - 1];
      rec.intervalMs = Math.min(30 * 24 * 3600 * 1000, Math.round(prev * rec.ease));
    }
  }

  rec.dueAt = now + rec.intervalMs;
  rec.problemScore = computeProblemScore(rec, now);
  rec.masteryState = classifyMasteryState(rec);

  // Re-queue soon if missed, OR if unassisted attempt was still too slow (so user immediately builds speed!)
  const shouldRequeueInSession =
    errors > 0 ||
    masteryOutcome === 'too_slow' ||
    (quality === 3 && cleanReaction >= 1500);
  const requeueOffset = errors >= 2 ? 2 : errors === 1 ? 3 : 4;

  return {
    record: rec,
    attempt,
    thresholds,
    maxReactionMs,
    maxExecMs,
    slowReason,
    masteryOutcome,
    isMastered: isWordMastered(rec),
    shouldRequeueInSession,
    requeueOffset,
  };
}

/**
 * Summarize SRS queue counts (due, problem, learning, mastered).
 */
export function getSRSSummary(wordStats, now = Date.now()) {
  const entries = Object.values(wordStats || {});
  let dueCount = 0;
  let problemCount = 0;
  let learningCount = 0;
  let masteredCount = 0;

  let sumReaction = 0;
  let sumExec = 0;
  let sumTotal = 0;
  let sumChars = 0;
  let weightedAttempts = 0;

  for (const rec of entries) {
    if (!rec.attempts) continue;
    rec.problemScore = computeProblemScore(rec, now);
    rec.masteryState = classifyMasteryState(rec);

    if (rec.dueAt > 0 && rec.dueAt <= now) dueCount++;
    if (rec.masteryState === 'problem') problemCount++;
    else if (rec.masteryState === 'mastered') masteredCount++;
    else learningCount++;

    sumReaction += rec.totalReactionMs;
    sumExec += rec.totalExecMs;
    sumTotal += rec.totalDurationMs;
    sumChars += rec.word.length * rec.attempts;
    weightedAttempts += rec.attempts;
  }

  return {
    trackedWords: entries.length,
    dueCount,
    problemCount,
    learningCount,
    masteredCount,
    overallAvgReactionMs: weightedAttempts ? Math.round(sumReaction / weightedAttempts) : 0,
    overallAvgExecMs: weightedAttempts ? Math.round(sumExec / weightedAttempts) : 0,
    overallAvgTotalMs: weightedAttempts ? Math.round(sumTotal / weightedAttempts) : 0,
    overallTotalWpm: sumTotal ? computeWpm(sumChars, sumTotal) : 0,
    overallExecWpm: sumExec ? computeWpm(sumChars, sumExec) : 0,
  };
}

/**
 * Build a smart SRS drill queue combining:
 *  1. Biggest problem words (highest problemScore)
 *  2. Due SRS reviews (overdue first)
 *  3. High-frequency new words from the German curriculum (gradual introduction)
 * Interleaves problem words smoothly so you never get the exact same word twice in a row.
 */
export function buildSmartSRSQueue(wordStats, frequencyPool, { count = 25, now = Date.now(), focusProblemsOnly = false } = {}) {
  const allStats = Object.values(wordStats || {}).filter((r) => r.attempts > 0);
  for (const r of allStats) {
    r.problemScore = computeProblemScore(r, now);
    r.masteryState = classifyMasteryState(r);
  }

  // 1. Problem & unmastered words you've already started (sorted hardest first!)
  const startedUnmastered = allStats
    .filter((r) => !isWordMastered(r) || r.masteryState === 'problem')
    .sort((a, b) => b.problemScore - a.problemScore);

  const problems = startedUnmastered.filter((r) => r.masteryState === 'problem' || r.problemScore >= 3.0);

  // 2. Due review words (excluding already listed started unmastered words)
  const startedSet = new Set(startedUnmastered.map((p) => p.word));
  const due = allStats
    .filter((r) => !startedSet.has(r.word) && r.dueAt > 0 && r.dueAt <= now)
    .sort((a, b) => a.dueAt - b.dueAt);

  // 3. New / unseen high-frequency German words in order (only introduced if you have < 4 active unmastered words!)
  const seenSet = new Set(allStats.map((r) => r.word));
  const unseen = frequencyPool
    .map((w) => canonicalWordKey(w))
    .filter((w) => w && !seenSet.has(w));

  const selected = [];

  if (focusProblemsOnly && (problems.length > 0 || startedUnmastered.length > 0)) {
    const src = problems.length > 0 ? problems : startedUnmastered;
    const topProbs = src.slice(0, Math.min(10, src.length));
    for (let i = 0; i < count; i++) {
      const idx = i < topProbs.length ? i : Math.floor(Math.pow(Math.random(), 1.45) * topProbs.length);
      selected.push(topProbs[idx].word);
    }
    return interleaveNoAdjacent(selected);
  }

  // Prioritize started unmastered/problem words + overdue SRS reviews before introducing brand-new words
  const primaryPool = startedUnmastered.slice(0, 8);
  for (let i = 0; i < primaryPool.length && selected.length < count; i++) {
    selected.push(primaryPool[i].word);
    if (i < 4 && selected.length < count) {
      selected.push(primaryPool[i].word);
    }
  }
  for (let i = 0; i < due.length && selected.length < count; i++) {
    selected.push(due[i].word);
  }

  // Only introduce unseen words if user has fewer than 4 active unmastered words left
  if (startedUnmastered.length < 4) {
    let uIdx = 0;
    while (selected.length < count && uIdx < unseen.length) {
      selected.push(unseen[uIdx++]);
    }
  }

  // Top up remaining slots from startedUnmastered or highest-problem known words (never stalling)
  if (selected.length < count) {
    const fallbackPool =
      primaryPool.length > 0
        ? primaryPool.map((r) => r.word)
        : allStats.length > 0
          ? [...allStats].sort((a, b) => b.problemScore - a.problemScore).map((r) => r.word)
          : frequencyPool;
    let fIdx = 0;
    while (selected.length < count && fallbackPool.length > 0) {
      selected.push(fallbackPool[fIdx % fallbackPool.length]);
      fIdx++;
    }
  }

  return interleaveNoAdjacent(selected.slice(0, count));
}

function interleaveNoAdjacent(words) {
  if (words.length <= 2) return words;
  const result = [];
  const pool = [...words];

  while (pool.length > 0) {
    const last = result[result.length - 1];
    let pickIdx = pool.findIndex((w) => w !== last);
    if (pickIdx === -1) pickIdx = 0;
    result.push(pool.splice(pickIdx, 1)[0]);
  }
  return result;
}

/**
 * Compute the active rolling working pool for a frequency-ordered stage.
 * Always keeps up to `poolSize` (e.g. 5) unmastered words in order from `stageWords`.
 * As soon as a word reaches full unassisted speed mastery, the next word from `stageWords`
 * automatically slides into the active pool!
 */
export function getActiveWorkingPool(wordStats, stageWords, poolSize = 5) {
  const unique = [];
  const seen = new Set();
  for (const raw of stageWords || []) {
    const k = canonicalWordKey(raw);
    if (k && !seen.has(k)) {
      seen.add(k);
      unique.push({ raw, key: k });
    }
  }

  const unmastered = [];
  const mastered = [];
  for (const entry of unique) {
    const rec = wordStats?.[entry.key] || null;
    if (isWordMastered(rec)) {
      mastered.push(entry);
    } else {
      unmastered.push(entry);
    }
  }

  // Active pool: first `poolSize` unmastered words (or if all stage words are mastered, top slowest/due ones)
  let active = unmastered.slice(0, poolSize).map((e) => e.raw);
  if (active.length < poolSize && mastered.length > 0) {
    const byNeed = [...mastered].sort((a, b) => {
      const ra = wordStats?.[a.key];
      const rb = wordStats?.[b.key];
      return (rb?.problemScore || 0) - (ra?.problemScore || 0);
    });
    for (const m of byNeed) {
      if (active.length >= poolSize) break;
      active.push(m.raw);
    }
  }

  return {
    activeWords: active,
    masteredCount: mastered.length,
    totalStageWords: unique.length,
    allStageMastered: unique.length > 0 && unmastered.length === 0,
    masteredWords: mastered.map((e) => e.raw),
  };
}

/**
 * Pick the next word for continuous endless flow from the active working pool,
 * occasionally weaving in a due SRS review word from already-mastered words.
 * Never picks `lastWord` back-to-back (when pool has > 1 word).
 */
export function pickNextFlowWord(wordStats, activeWords, masteredWords = [], {
  lastWord = null,
  recentWords = [],
  wordsSinceSrsReview = 0,
  now = Date.now(),
} = {}) {
  // Periodically weave in 1 overdue SRS refresher from mastered words (every >= 7 words)
  if (wordsSinceSrsReview >= 7 && masteredWords.length > 0) {
    const dueMastered = masteredWords
      .map((raw) => ({ raw, rec: wordStats?.[canonicalWordKey(raw)] }))
      .filter((x) => x.raw !== lastWord && x.rec && x.rec.dueAt > 0 && x.rec.dueAt <= now)
      .sort((a, b) => a.rec.dueAt - b.rec.dueAt);

    if (dueMastered.length > 0) {
      return { word: dueMastered[0].raw, isSrsReview: true, isRequeue: false };
    }
  }

  if (!activeWords || activeWords.length === 0) {
    return null;
  }

  const candidates = activeWords.filter((w) => w !== lastWord);
  const pool = candidates.length > 0 ? candidates : activeWords;

  // Weight words by need: unmastered + problem score + fewer reps + avoiding very recent words
  const recentSet = new Set(recentWords.slice(-2));
  const weighted = pool.map((w) => {
    const rec = wordStats?.[canonicalWordKey(w)];
    let weight = 2.0;
    if (!rec) {
      weight += 2.2; // Brand-new word in active pool gets immediate reps
    } else {
      const guidedLeft = Math.max(0, REQUIRED_GUIDED_REPS - (rec.guidedReps || 0));
      const fastLeft = Math.max(0, REQUIRED_UNASSISTED_FAST_REPS - (rec.unassistedFastReps || 0));
      weight += (guidedLeft > 0 ? 1.8 : 0) + (fastLeft > 0 ? 1.6 : 0.2);
      weight += Math.min(4.0, (rec.problemScore || 0) * 0.45);
    }
    if (recentSet.has(w)) {
      weight *= 0.45;
    }
    return { word: w, weight };
  });

  const total = weighted.reduce((acc, x) => acc + x.weight, 0);
  let r = Math.random() * total;
  for (const item of weighted) {
    r -= item.weight;
    if (r <= 0) {
      return { word: item.word, isSrsReview: false, isRequeue: false };
    }
  }
  return { word: weighted[0].word, isSrsReview: false, isRequeue: false };
}

/**
 * Format a due timestamp into a compact human-readable label (DE / EN).
 */
export function formatDueLabel(dueAt, lang = 'de', now = Date.now()) {
  if (!dueAt) return lang === 'en' ? 'New' : 'Neu';
  const diffSec = Math.round((dueAt - now) / 1000);
  if (diffSec <= 0) return lang === 'en' ? 'Due now' : 'Jetzt fällig';
  if (diffSec < 60) return `${diffSec}s`;
  const mins = Math.round(diffSec / 60);
  if (mins < 60) return lang === 'en' ? `in ${mins}m` : `in ${mins} Min`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return lang === 'en' ? `in ${hrs}h` : `in ${hrs} Std`;
  const days = Math.round(hrs / 24);
  return lang === 'en' ? `in ${days}d` : `in ${days} T`;
}
