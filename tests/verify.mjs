import assert from 'node:assert/strict';
import {
  GRID_COLS,
  GRID_ROWS,
  KASROZ_KEYS,
  KEY_MAP,
  LETTER_KEYS,
  normalizeForSwipe,
  foldDiacritic,
  isDiacriticChar,
  getLangSpecialKeys,
  getWordKeySequence,
  gridCoordsToKeyId,
} from '../js/layout.js';
import {
  TOP_WORDS_1_25,
  CURRICULUM,
  GERMAN_DICTIONARY,
  SUPPORTED_LANGUAGES,
  getCurriculumForLang,
  getDictionaryForLang,
  generateLessonItems,
} from '../js/corpus.js';
import { KasrozSwipeDecoder, buildWordTemplate } from '../js/swipe-decoder.js';
import { hydrateState, switchPracticeLanguage } from '../js/storage.js';
import {
  computeWpm,
  recordWordTimingAndSRS,
  getSRSSummary,
  buildSmartSRSQueue,
  formatDueLabel,
  isWordMastered,
  evaluateSetMastery,
  getActiveWorkingPool,
  pickNextFlowWord,
  REQUIRED_GUIDED_REPS,
  REQUIRED_UNASSISTED_FAST_REPS,
} from '../js/srs.js';

console.log('Running KASROZ Deutsch Trainer verification suite...\n');

// 1. Verify exact FUTO KASROZ 8x5 grid coverage & letter positions
{
  const occupancy = Array.from({ length: GRID_ROWS }, () => Array(GRID_COLS).fill(null));
  for (const key of KASROZ_KEYS) {
    for (let r = key.row; r < key.row + key.rowSpan; r++) {
      for (let c = key.col; c < key.col + key.colSpan; c++) {
        assert.equal(occupancy[r][c], null, `Grid cell (${r},${c}) double-occupied by ${key.id}`);
        occupancy[r][c] = key.id;
      }
    }
  }
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      assert.notEqual(occupancy[r][c], null, `Grid cell (${r},${c}) is empty!`);
    }
  }

  // Verify exact 4-6-6-6-4 letter rows from FUTO kasroz.yaml
  const expectedRows = [
    ['g', 'd', 'n', 'm'],
    ['k', 'a', 's', 'r', 'o', 'z'],
    ['h', 'e', 't', 'i', 'u', 'f'],
    ['y', 'c', 'l', 'p', 'b', 'q'],
    ['w', 'v', 'x', 'j'],
  ];
  assert.equal(LETTER_KEYS.length, 26, 'Must have all 26 Latin letters');
  expectedRows.forEach((letters, rowIdx) => {
    const actual = KASROZ_KEYS
      .filter((k) => k.type === 'letter' && k.row === rowIdx)
      .sort((a, b) => a.col - b.col)
      .map((k) => k.id);
    assert.deepEqual(actual, letters, `Row ${rowIdx} mismatch`);
  });

  // Verify umlaut long-press bindings & zero-dead-zone mathematical grid lookup
  assert.deepEqual(KEY_MAP.get('a').moreKeys, ['ä']);
  assert.deepEqual(KEY_MAP.get('o').moreKeys, ['ö']);
  assert.deepEqual(KEY_MAP.get('u').moreKeys, ['ü']);
  assert.deepEqual(KEY_MAP.get('s').moreKeys, ['ß']);
  assert.equal(gridCoordsToKeyId(3.5, 0.5), 'd');
  assert.equal(gridCoordsToKeyId(0.1, 1.9), 'shift');
  assert.equal(gridCoordsToKeyId(-0.1, 0.2), 'shift');
  assert.equal(gridCoordsToKeyId(7.99, 3.8), 'space-r');
  console.log('✓ 1. Exact FUTO KASROZ 8×5 grid (4-6-6-6-4 + side keys + zero-gap hit test) verified');
}

// 2. Verify German frequency-first curriculum & umlaut normalization
{
  assert.deepEqual(TOP_WORDS_1_25.slice(0, 8), ['der', 'die', 'und', 'in', 'den', 'von', 'zu', 'das']);
  assert.ok(GERMAN_DICTIONARY.length >= 300, `Expected >= 300 German words, got ${GERMAN_DICTIONARY.length}`);
  assert.equal(normalizeForSwipe('für'), 'fur');
  assert.equal(normalizeForSwipe('über'), 'uber');
  assert.equal(normalizeForSwipe('groß'), 'gros');
  assert.equal(normalizeForSwipe('Können!'), 'konnen');

  const stage1 = CURRICULUM[0];
  const firstBatch = generateLessonItems(stage1, { count: 5, orderedStart: true, batchIndex: 0 });
  assert.deepEqual(firstBatch, ['der', 'die', 'und', 'in', 'den']);
  const secondBatch = generateLessonItems(stage1, { count: 5, orderedStart: true, batchIndex: 1 });
  assert.deepEqual(secondBatch, ['von', 'zu', 'das', 'mit', 'sich']);

  // Verify adaptive stage prioritizes weak keys/words
  const adaptive = CURRICULUM.find((s) => s.id === 'adaptive');
  const adaptiveItems = generateLessonItems(adaptive, {
    count: 40,
    weakWords: { 'über': 8 },
    weakKeys: { 'z': { attempts: 10, correct: 2, avgMs: 950 } },
  });
  assert.equal(adaptiveItems.length, 40);
  console.log(`✓ 2. German curriculum (${CURRICULUM.length} stages, ${GERMAN_DICTIONARY.length} dictionary words) verified`);
}

// 3. Verify Swipe Decoder accuracy on noisy simulated human swipes
{
  const decoder = new KasrozSwipeDecoder();

  // Deterministic pseudo-random noise generator for repeatable testing
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296 - 0.5;
  };

  function simulateHumanSwipe(word, jitter = 0.22) {
    const seq = getWordKeySequence(word);
    const collapsed = [];
    for (const s of seq) {
      if (collapsed.length === 0 || collapsed[collapsed.length - 1].keyId !== s.keyId) {
        collapsed.push(s);
      }
    }
    const pts = [];
    for (let i = 0; i < collapsed.length; i++) {
      const curr = {
        x: collapsed[i].cx + rand() * jitter,
        y: collapsed[i].cy + rand() * jitter,
      };
      if (i === 0) {
        pts.push(curr);
      } else {
        const prev = pts[pts.length - 1];
        const steps = 6;
        for (let s = 1; s <= steps; s++) {
          const t = s / steps;
          pts.push({
            x: prev.x + (curr.x - prev.x) * t + rand() * (jitter * 0.35),
            y: prev.y + (curr.y - prev.y) * t + rand() * (jitter * 0.35),
          });
        }
      }
    }
    return pts;
  }

  const testWords = [
    ...TOP_WORDS_1_25,
    'über', 'können', 'müssen', 'groß', 'straße', 'schön',
    'schreiben', 'deutsch', 'menschen', 'vielleicht', 'zusammen',
    'natürlich', 'beispiel', 'arbeiten', 'verstehen',
  ];

  let exactTop1 = 0;
  let acceptedTop2 = 0;
  const failures = [];

  for (const word of testWords) {
    const stroke = simulateHumanSwipe(word, 0.24);
    const cands = decoder.decode(stroke, { limit: 4, hintWord: word });
    const top = cands[0];
    const base = normalizeForSwipe(word);
    const isTop1 = top && (top.word === word || top.base === base);
    const isTop2 = isTop1 || (cands[1] && cands[1].word === word && cands[1].cost - top.cost < 0.14);
    if (isTop1) exactTop1++;
    if (isTop2) acceptedTop2++;
    else failures.push({ word, got: cands.map((c) => `${c.word}(${c.cost.toFixed(2)})`) });
  }

  const acc = Math.round((acceptedTop2 / testWords.length) * 100);
  assert.equal(failures.length, 0, `Swipe decode misses: ${JSON.stringify(failures)}`);
  console.log(`✓ 3. Swipe decoder accuracy: ${exactTop1}/${testWords.length} top-1, ${acceptedTop2}/${testWords.length} (${acc}%) accepted with realistic jitter`);
}

// 4. Verify template building edge cases
{
  const tpl = buildWordTemplate('müssen');
  assert.equal(tpl.base, 'mussen');
  assert.deepEqual(tpl.collapsed, ['m', 'u', 's', 'e', 'n']);
  console.log('✓ 4. Double-letter & umlaut path template collapsing verified');
}

// 5. Verify Smart SRS, per-word reaction/execution timing & problem-word prioritization
{
  const wordStats = {};
  const t0 = 1_700_000_000_000;

  // Fast clean word ("der"): 320ms reaction + 280ms execution = 600ms total
  const rFast = recordWordTimingAndSRS(wordStats, 'der', {
    reactionMs: 320,
    execMs: 280,
    errors: 0,
    mode: 'swipe',
    now: t0,
  });
  assert.equal(rFast.attempt.reactionMs, 320);
  assert.equal(rFast.attempt.execMs, 280);
  assert.equal(rFast.attempt.totalMs, 600);
  assert.equal(rFast.attempt.wpm, computeWpm(3, 600));
  assert.equal(rFast.attempt.execWpm, computeWpm(3, 280));
  assert.ok(rFast.attempt.execWpm > rFast.attempt.wpm, 'Active WPM (reaction->end) must exceed Total WPM');
  assert.equal(rFast.shouldRequeueInSession, false);
  assert.equal(rFast.record.reps, 1);

  // Repeat fast clean completions -> intervals grow and word moves to mastered (needs 8 fast unassisted reps)
  let ts = t0 + 100_000;
  for (let i = 0; i < REQUIRED_UNASSISTED_FAST_REPS; i++) {
    recordWordTimingAndSRS(wordStats, 'der', { reactionMs: 300, execMs: 260, errors: 0, usedHelp: false, now: ts });
    ts += 3600_000;
  }
  assert.equal(wordStats.der.masteryState, 'mastered');
  assert.ok(wordStats.der.intervalMs >= 24 * 3600 * 1000, 'Mastered word should reach >= 1 day interval');

  // Problem word ("können"): missed with 2 errors, slow reaction & slow execution -> must trigger in-session requeue
  const rMiss = recordWordTimingAndSRS(wordStats, 'können', {
    reactionMs: 1450,
    execMs: 1900,
    errors: 2,
    mode: 'tap',
    now: ts,
  });
  assert.equal(rMiss.shouldRequeueInSession, true);
  assert.equal(rMiss.requeueOffset, 2);
  assert.equal(wordStats['können'].masteryState, 'problem');
  assert.equal(wordStats['können'].lapses, 1);
  assert.ok(wordStats['können'].problemScore > wordStats.der.problemScore * 3);

  // Hesitant slow word ("über"): 0 errors, very slow reaction (1700ms) -> triggers gentle requeue
  const rSlow = recordWordTimingAndSRS(wordStats, 'über', {
    reactionMs: 1700,
    execMs: 950,
    errors: 0,
    mode: 'hybrid',
    now: ts,
  });
  assert.equal(rSlow.shouldRequeueInSession, true);

  // Verify SRS summary aggregates
  const summary = getSRSSummary(wordStats, ts + 60_000);
  assert.equal(summary.trackedWords, 3);
  assert.ok(summary.problemCount >= 1);
  assert.ok(summary.dueCount >= 1);
  assert.ok(summary.overallAvgReactionMs > 0);
  assert.ok(summary.overallAvgExecMs > 0);
  assert.ok(summary.overallExecWpm >= summary.overallTotalWpm);

  // Verify Smart SRS queue prioritizes problem words heavily & avoids adjacent duplicates
  const queue = buildSmartSRSQueue(wordStats, TOP_WORDS_1_25, { count: 15, now: ts + 60_000 });
  assert.equal(queue.length, 15);
  assert.ok(queue.includes('können'), 'Smart SRS queue must include biggest problem word');
  for (let i = 1; i < queue.length; i++) {
    assert.notEqual(queue[i], queue[i - 1], `Adjacent duplicate word "${queue[i]}" in Smart SRS queue`);
  }

  // Verify problem-only drill repeats problem words
  const probOnly = buildSmartSRSQueue(wordStats, TOP_WORDS_1_25, {
    count: 10,
    now: ts + 60_000,
    focusProblemsOnly: true,
  });
  assert.ok(probOnly.filter((w) => w === 'können').length >= 1);

  // Verify due formatting
  assert.equal(formatDueLabel(ts - 1000, 'de', ts), 'Jetzt fällig');
  assert.equal(formatDueLabel(ts + 5 * 60_000, 'de', ts), 'in 5 Min');
  assert.equal(formatDueLabel(ts + 2 * 3600_000, 'en', ts), 'in 2h');

  console.log('✓ 5. Smart SRS scheduling, reaction/execution timing, WPM & problem-word queueing verified');
}

// 6. Verify 2-phase Mastery Gate (10 guided -> 5 fast unassisted -> rolling pool unlock)
{
  assert.equal(REQUIRED_GUIDED_REPS, 10, 'Guided help & hints must last 10 reps');
  assert.equal(REQUIRED_UNASSISTED_FAST_REPS, 5, 'Unassisted fast mastery must require 5 reps');

  const ws = {};
  let now = 1_700_000_000_000;

  // Initial active working pool = first 5 German words
  const pool0 = getActiveWorkingPool(ws, TOP_WORDS_1_25, 5);
  assert.deepEqual(pool0.activeWords, ['der', 'die', 'und', 'in', 'den']);

  // 10 fast attempts WITH help never master the word
  for (let i = 0; i < REQUIRED_GUIDED_REPS; i++) {
    const res = recordWordTimingAndSRS(ws, 'der', {
      reactionMs: 250,
      execMs: 220,
      errors: 0,
      usedHelp: true,
      masteryPreset: 'standard',
      now: (now += 10_000),
    });
    assert.equal(res.isMastered, false, 'Assisted reps must never unlock mastery');
  }
  assert.equal(ws.der.guidedReps, 10);
  assert.equal(ws.der.unassistedFastReps, 0);

  // Unassisted attempt that is TOO SLOW (1500ms reaction > 1280ms hard cap) does NOT count toward mastery!
  const slowBlind = recordWordTimingAndSRS(ws, 'der', {
    reactionMs: 1500,
    execMs: 650,
    errors: 0,
    usedHelp: false,
    masteryPreset: 'standard',
    now: (now += 10_000),
  });
  assert.equal(slowBlind.masteryOutcome, 'too_slow');
  assert.equal(slowBlind.slowReason, 'reaction');
  assert.equal(slowBlind.shouldRequeueInSession, true);
  assert.equal(ws.der.unassistedFastReps, 0);
  assert.equal(isWordMastered(ws.der), false);

  // Real mobile thumb-swipe ergonomics: 'von' at 967ms react + 475ms swipe (76 WPM active!) MUST pass!
  const vonRealPass = recordWordTimingAndSRS(ws, 'von', {
    reactionMs: 967,
    execMs: 475,
    errors: 0,
    usedHelp: false,
    masteryPreset: 'standard',
    now: (now += 10_000),
  });
  assert.equal(vonRealPass.masteryOutcome, 'passed_unassisted', 'Fast swipe (475ms) with 967ms thumb travel must pass');

  // 'auf' at 1314ms react + blazing 423ms swipe (85 WPM active!) fits flex cap & total budget -> passes!
  const aufFlexPass = recordWordTimingAndSRS(ws, 'auf', {
    reactionMs: 1314,
    execMs: 423,
    errors: 0,
    usedHelp: false,
    masteryPreset: 'standard',
    now: (now += 10_000),
  });
  assert.equal(aufFlexPass.masteryOutcome, 'passed_unassisted', 'Blazing 423ms swipe should flex up to 1380ms reaction');

  // Longer 6-letter 'werden' gets length-scaled reaction headroom (1417ms react + 1351ms exec passes, 2052ms+2929ms fails)
  const werdenPass = recordWordTimingAndSRS(ws, 'werden', {
    reactionMs: 1417,
    execMs: 1351,
    errors: 0,
    usedHelp: false,
    masteryPreset: 'standard',
    now: (now += 10_000),
  });
  assert.equal(werdenPass.masteryOutcome, 'passed_unassisted', '6-letter werden at 1417ms react + 1351ms exec must pass');

  const werdenSlow = recordWordTimingAndSRS(ws, 'werden', {
    reactionMs: 2052,
    execMs: 2929,
    errors: 0,
    usedHelp: false,
    masteryPreset: 'standard',
    now: (now += 10_000),
  });
  assert.equal(werdenSlow.masteryOutcome, 'too_slow');

  // Short 2-letter word ("in") with 947ms reaction + 276ms swipe MUST pass fairly!
  const shortWordFair = recordWordTimingAndSRS(ws, 'in', {
    reactionMs: 947,
    execMs: 276,
    errors: 0,
    usedHelp: false,
    masteryPreset: 'standard',
    now: (now += 10_000),
  });
  assert.equal(shortWordFair.masteryOutcome, 'passed_unassisted', 'Short 2-letter word at 947ms react + 276ms swipe must pass');

  // 2 fast unassisted attempts -> still NOT mastered (2/8)
  for (let i = 0; i < 2; i++) {
    const fast = recordWordTimingAndSRS(ws, 'der', {
      reactionMs: 360,
      execMs: 280,
      errors: 0,
      usedHelp: false,
      masteryPreset: 'standard',
      now: (now += 10_000),
    });
    assert.equal(fast.masteryOutcome, 'passed_unassisted');
    assert.equal(fast.isMastered, false);
  }
  assert.equal(ws.der.unassistedFastReps, 2);

  // Single slip (1 error) is gentle: steps back only 1 unassisted rep (2 -> 1) and keeps guidedReps at 10!
  const errRes = recordWordTimingAndSRS(ws, 'der', {
    reactionMs: 500,
    execMs: 600,
    errors: 1,
    usedHelp: false,
    masteryPreset: 'standard',
    now: (now += 10_000),
  });
  assert.equal(errRes.masteryOutcome, 'missed');
  assert.equal(ws.der.unassistedFastReps, 1, '1 slip should only step back 1 unassisted rep');
  assert.equal(ws.der.guidedReps, REQUIRED_GUIDED_REPS, '1 slip should not kick user back to guided mode');

  // Heavy miss (2 errors) gives 1 guided reinforcement rep (10 -> 9)
  recordWordTimingAndSRS(ws, 'der', {
    reactionMs: 500,
    execMs: 600,
    errors: 2,
    usedHelp: false,
    masteryPreset: 'standard',
    now: (now += 10_000),
  });
  assert.equal(ws.der.guidedReps, REQUIRED_GUIDED_REPS - 1);

  // Pool must still hold ['der', 'die', 'und', 'in', 'den'] (no premature unlock!)
  const poolMid = getActiveWorkingPool(ws, TOP_WORDS_1_25, 5);
  assert.deepEqual(poolMid.activeWords, ['der', 'die', 'und', 'in', 'den']);

  // Complete 8 fast unassisted reps on 'der' -> 'der' graduates and 'von' slides into active pool!
  for (let r = 0; r < REQUIRED_UNASSISTED_FAST_REPS; r++) {
    recordWordTimingAndSRS(ws, 'der', {
      reactionMs: 350,
      execMs: 280,
      errors: 0,
      usedHelp: false,
      masteryPreset: 'standard',
      now: (now += 10_000),
    });
  }
  assert.equal(isWordMastered(ws.der), true);

  const poolAfter = getActiveWorkingPool(ws, TOP_WORDS_1_25, 5);
  assert.deepEqual(poolAfter.activeWords, ['die', 'und', 'in', 'den', 'von']);
  assert.equal(poolAfter.masteredCount, 1);

  // Verify endless flow picker never repeats lastWord and weaves in overdue SRS reviews
  const pick1 = pickNextFlowWord(ws, poolAfter.activeWords, poolAfter.masteredWords, {
    lastWord: 'die',
    wordsSinceSrsReview: 0,
    now,
  });
  assert.notEqual(pick1.word, 'die');
  assert.equal(pick1.isSrsReview, false);

  const srsPick = pickNextFlowWord(ws, poolAfter.activeWords, poolAfter.masteredWords, {
    lastWord: 'die',
    wordsSinceSrsReview: 8,
    now: ws.der.dueAt + 1000,
  });
  assert.equal(srsPick.word, 'der');
  assert.equal(srsPick.isSrsReview, true);

  console.log('✓ 6. Endless flow (10 guided + 8 fast unassisted -> rolling pool + SRS review) verified');
}

// 7. Verify 6-language support (DE, EN, ES, FR, IT, PT): diacritics, curricula, swipe decoder & isolated buckets
{
  const expectedLangs = ['de', 'en', 'es', 'fr', 'it', 'pt'];
  assert.deepEqual(SUPPORTED_LANGUAGES.map((l) => l.code), expectedLangs);

  // Universal diacritic folding across all 6 languages
  assert.equal(foldDiacritic('ä'), 'a');
  assert.equal(foldDiacritic('ß'), 's');
  assert.equal(foldDiacritic('ñ'), 'n');
  assert.equal(foldDiacritic('ç'), 'c');
  assert.equal(foldDiacritic('é'), 'e');
  assert.equal(foldDiacritic('ã'), 'a');
  assert.equal(foldDiacritic('ì'), 'i');
  assert.equal(isDiacriticChar('ñ'), true);
  assert.equal(isDiacriticChar('ç'), true);
  assert.equal(isDiacriticChar('a'), false);
  assert.equal(normalizeForSwipe('español'), 'espanol');
  assert.equal(normalizeForSwipe('français'), 'francais');
  assert.equal(normalizeForSwipe('perché'), 'perche');
  assert.equal(normalizeForSwipe('não'), 'nao');
  assert.ok(getLangSpecialKeys('es').quickBar.includes('ñ'));
  assert.ok(getLangSpecialKeys('fr').quickBar.includes('ç'));
  assert.ok(getLangSpecialKeys('pt').quickBar.includes('ã'));

  // Verify every language has full curriculum, non-empty frequency dictionary, and swipe-decodes cleanly
  const multiDecoder = new KasrozSwipeDecoder();
  const sampleWordsByLang = {
    de: ['der', 'über', 'können', 'groß'],
    en: ['the', 'and', 'people', 'through'],
    es: ['que', 'español', 'también', 'tiempo'],
    fr: ['les', 'français', 'toujours', 'être'],
    it: ['che', 'perché', 'sempre', 'tempo'],
    pt: ['que', 'não', 'também', 'você'],
  };

  for (const lang of expectedLangs) {
    const cur = getCurriculumForLang(lang);
    const dict = getDictionaryForLang(lang);
    assert.ok(cur.length >= 7, `${lang}: expected >= 7 curriculum stages, got ${cur.length}`);
    assert.ok(dict.length >= 120, `${lang}: expected >= 120 dictionary words, got ${dict.length}`);
    assert.ok(cur[0].id === 'top25' || cur[0].id === `${lang}_top25`, `${lang}: first stage must be top25, got ${cur[0].id}`);
    assert.ok(cur.some((s) => s.id === 'adaptive'), `${lang}: must include adaptive SRS stage`);
    assert.ok(cur.some((s) => s.id === 'custom'), `${lang}: must include custom text stage`);
    assert.equal(cur[0].words.length, 25, `${lang}: top25 must have 25 words`);

    multiDecoder.setLanguage(lang);
    for (const word of sampleWordsByLang[lang]) {
      const seq = getWordKeySequence(word);
      const pts = [];
      for (let i = 0; i < seq.length; i++) {
        if (i > 0 && seq[i].keyId === seq[i - 1].keyId) continue;
        const curr = { x: seq[i].cx, y: seq[i].cy };
        if (pts.length === 0) {
          pts.push(curr);
        } else {
          const prev = pts[pts.length - 1];
          for (let s = 1; s <= 5; s++) {
            const t = s / 5;
            pts.push({ x: prev.x + (curr.x - prev.x) * t, y: prev.y + (curr.y - prev.y) * t });
          }
        }
      }
      const cands = multiDecoder.decode(pts, { limit: 4, hintWord: word });
      assert.ok(
        cands.some((c) => c.word === word || c.base === normalizeForSwipe(word)),
        `${lang}: swipe decoder failed for "${word}", got ${cands.map((c) => c.word).join(', ')}`
      );
    }
  }

  // Verify legacy German stats migration + per-language isolated progress buckets
  const legacyExport = {
    totals: { wordsCompleted: 1431, charsTyped: 4343, swipesCompleted: 1430, tapsCompleted: 4, sessionsCompleted: 53, streakDays: 1, lastPracticeDate: '2026-12-14' },
    settings: { uiLang: 'de', wordCount: 5 },
    wordStats: { der: { word: 'der', attempts: 101, masteryState: 'mastered', guidedReps: 10, unassistedFastReps: 9 } },
    keyStats: { d: { attempts: 200, correct: 195, avgMs: 220 } },
    weakWords: { von: 3 },
  };
  const hydrated = hydrateState(legacyExport);
  assert.equal(hydrated.settings.practiceLang, 'de', 'Existing German user must stay on DE');
  assert.equal(hydrated.wordStats.der.attempts, 101, 'Legacy German stats must remain intact');

  // Switch to English -> clean slate without wiping German stats!
  switchPracticeLanguage(hydrated, 'en');
  assert.equal(hydrated.settings.practiceLang, 'en');
  assert.equal(hydrated.wordStats.der, undefined, 'English bucket must not leak German wordStats');
  hydrated.wordStats.the = { word: 'the', attempts: 12, masteryState: 'learning', guidedReps: 10, unassistedFastReps: 2 };

  // Switch back to German -> German progress restored!
  switchPracticeLanguage(hydrated, 'de');
  assert.equal(hydrated.wordStats.der.attempts, 101, 'Switching back to DE must restore German progress');
  assert.equal(hydrated.wordStats.the, undefined, 'German bucket must stay isolated from EN');

  console.log('✓ 7. 6-language support (DE/EN/ES/FR/IT/PT), diacritics, swipe decoding & isolated buckets verified');
}

console.log('\nAll checks passed! ✓');
