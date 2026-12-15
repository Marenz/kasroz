/**
 * KASROZ · Deutsch Keyboard Trainer — Main Application
 * Includes Smart Spaced Repetition (SRS), per-word reaction/execution timing,
 * active vs total WPM analytics, and automatic problem-word repetition.
 */

import {
  GRID_COLS,
  GRID_ROWS,
  KASROZ_KEYS,
  KEY_MAP,
  foldDiacritic,
  isDiacriticChar,
  getLangSpecialKeys,
  charToKeyId,
  normalizeForSwipe,
  getWordKeySequence,
  gridCoordsToKeyId,
} from './layout.js?v=16';
import { getCurriculumForLang, generateLessonItems } from './corpus.js?v=16';
import { KasrozSwipeDecoder } from './swipe-decoder.js?v=16';
import {
  hydrateState,
  loadState,
  saveState,
  resetProgress,
  switchPracticeLanguage,
  recordKeyAttempt,
  recordWordOutcome,
  getKeyMastery,
  recordSession,
  syncStateOnStartup,
  flushSyncBeacon,
  logAttemptTelemetry,
  getSyncStatus,
} from './storage.js?v=16';
import {
  computeWpm,
  canonicalWordKey,
  recordWordTimingAndSRS,
  getSRSSummary,
  formatDueLabel,
  REQUIRED_GUIDED_REPS,
  REQUIRED_UNASSISTED_FAST_REPS,
  getMasteryThresholds,
  isWordMastered,
  getActiveWorkingPool,
  pickNextFlowWord,
  getRecentTimingAverages,
  refreshAllWordStats,
} from './srs.js?v=16';
import { sound, triggerHaptic } from './audio.js?v=16';

/* ---------- i18n Strings ---------- */
const I18N = {
  de: {
    modeHybrid: 'Hybrid',
    modeSwipe: 'Wischen',
    modeTap: 'Tippen',
    metricWpm: 'WPM',
    metricExecWpm: 'Aktiv-WPM',
    metricReaction: 'Ø Reaktion',
    metricExec: 'Ø Eingabe',
    metricAcc: 'Genauigkeit',
    metricWords: 'Wörter',
    metricMastered: 'Gemeistert',
    metricStreak: 'Serie',
    metricTime: 'Gesamtzeit',
    restartBtn: '↻ Reset',
    swipeOrTapHint: 'Wische über die Tasten oder tippe Buchstabe für Buchstabe',
    swipeOnlyHint: 'Gleite mit Finger oder Maus über die Buchstaben des Wortes',
    tapOnlyHint: 'Tippe die Tasten — lang drücken auf a, o, u, s für ä, ö, ü, ß',
    curriculumTitle: 'KASROZ-Lehrplan',
    curriculumSub: 'Starte mit den häufigsten Wörtern und steigere dich Schritt für Schritt.',
    customTextLabel: 'Eigener Übungstext:',
    aboutLicenseText: 'Inoffizieller Begleit-Trainer für das KASROZ-Layout von FUTO (Apache-2.0 Lizenz, futo-org/futo-keyboard-layouts). 100% offline, keine Werbung, kein Tracking.',
    privacyLink: 'Datenschutz / Privacy Policy',
    welcomeTitle: 'Willkommen beim KASROZ Trainer',
    welcomeSub: 'Meistere FUTOs Wisch- & Tipp-Layout in 6 Sprachen mit echtem Muskelgedächtnis.',
    welcomeStep1: '10× mit Pfad-Hilfe pro Wort, bis das Muster sitzt.',
    welcomeStep2: '5× schnell & ohne Hilfe, um das nächste häufige Wort freizuschalten.',
    welcomeStep3: 'Smart SRS wiederholt Problemwörter automatisch — fließend ohne Stopp.',
    welcomeStart: 'Los geht’s →',
    startCustomBtn: 'Mit diesem Text starten',
    analyticsTitle: 'Wort-Statistik, Smart SRS & Heatmap',
    analyticsSub: 'Reaktionszeit, Eingabezeit (Reaktion → Ende), WPM pro Wort & Spaced Repetition.',
    tabWords: 'Wörter & SRS',
    tabKeys: 'Tasten-Heatmap',
    tabHistory: 'Verlauf',
    filterAll: 'Alle',
    filterProblem: 'Problemwörter',
    filterDue: 'Fällig (SRS)',
    filterMastered: 'Sicher',
    sortProblem: 'Sort: Problem-Score',
    sortReaction: 'Sort: Langsamste Reaktion',
    sortExec: 'Sort: Langsamste Eingabe',
    sortTotal: 'Sort: Langsamste Gesamtzeit',
    sortWpmAsc: 'Sort: Niedrigste WPM',
    sortWpmDesc: 'Sort: Höchste WPM',
    sortErrors: 'Sort: Meiste Fehler',
    sortDue: 'Sort: Fällig (SRS)',
    colWord: 'Wort',
    colStatus: 'Status',
    colAcc: 'Genauigkeit',
    colReact: 'Reaktion',
    colExec: 'Eingabe',
    colTotal: 'Gesamt',
    colWpm: 'WPM (Ges / Akt)',
    colNext: 'SRS',
    colDate: 'Datum',
    colStage: 'Stufe',
    legendUnseen: 'Neu',
    legendWeak: 'Üben',
    legendLearning: 'Lernend',
    legendMastered: 'Sicher',
    weakKeysHeading: 'Schwächste Tasten',
    weakWordsHeading: 'Problemwörter',
    resetProgress: 'Reset',
    exportFileBtn: '⬇ Export (.json)',
    importStatsBtn: '⬆ Import',
    copyReportBtn: '📋 Bericht',
    importModalTitle: 'Stats importieren',
    importModalSub: 'Lade deine exportierte .json-Datei oder füge JSON ein.',
    importFromFile: '📂 JSON-Datei laden',
    importFromClipboard: '📋 Aus Zwischenablage',
    confirmImportBtn: 'Text importieren',
    copiedStats: '✓ Kopiert!',
    exportedFile: '✓ Gespeichert!',
    importDone: (w, n) => `✓ Importiert: ${w} Wörter (${n} Wort-Einträge)`,
    importInvalid: 'Ungültiges oder abgeschnittenes Stats-JSON.',
    importClipboardDenied: 'Bitte füge den Text manuell in das Textfeld oben ein.',
    drillProblemsOnly: 'Nur Problemwörter',
    drillWeakNow: 'Smart SRS starten →',
    settingsTitle: 'Einstellungen',
    settingSmartRequeue: 'Smart-Wiederholung in der Runde',
    settingSmartRequeueDesc: 'Wiederholt Fehler- & langsame Problemwörter wenige Wörter später automatisch',
    settingMasterySpeed: 'Meister-Tempo (Freischaltung)',
    settingMasterySpeedDesc: 'Zieltempo (5× ohne Hilfe) zum Freischalten neuer Wörter',
    settingGuide: 'Pfad- & Tastenhilfe',
    settingGuideDesc: 'Auto zeigt Hilfe & Hinweise 10× pro Wort, danach ohne Hilfe',
    settingWords: 'Aktiver Wort-Pool',
    settingWordsDesc: 'Wie viele Wörter gleichzeitig geübt werden (fließend ohne Stopp)',
    settingUmlautTap: 'Umlaute beim Tippen',
    settingUmlautTapDesc: 'Exakt (lang drücken / äöü-Leiste) oder tolerant (a→ä)',
    settingSize: 'Tastaturgröße',
    settingSizeDesc: 'Smartphone-Breite simuliert echte Daumen-Proportionen',
    settingAlign: 'Einhand-Ausrichtung',
    settingAlignDesc: 'Links, mittig oder rechts ausrichten',
    settingBlind: 'Gedächtnis-Modus',
    settingBlindDesc: 'Blendet Beschriftungen gemeisterter Tasten langsam aus',
    settingSound: 'Tastentöne',
    settingSoundDesc: 'Sanftes akustisches Feedback',
    settingTheme: 'Erscheinungsbild',
    settingThemeDesc: 'Dunkel (OLED-optimiert) oder Hell',
    sessionDoneTitle: 'Runde abgeschlossen!',
    sessionSetChecklist: 'Set-Fortschritt (2× schnell & ohne Hilfe zum Freischalten):',
    sessionProblemWords: 'Größte Problem- & langsamste Wörter dieser Runde:',
    sessionFocusNext: 'Schwächste Tasten dieser Runde:',
    repeatStage: '↻ Nochmal',
    continueUnmastered: '↻ Set weiter üben',
    repeatProblemsNow: 'Problemwörter wiederholen',
    nextSet: 'Nächstes Set →',
    nextStage: 'Nächste Stufe →',
    gateUnlocked: '✓ Alle Wörter schnell & ohne Hilfe gemeistert! Neue Wörter sind freigeschaltet.',
    gateLocked: (rem, tot, wpm, react) => `🔒 Noch ${rem}/${tot} Wörter ohne Hilfe & schnell genug (≥ ${wpm} WPM, Reak ≤ ${react}) meistern, um neue Wörter freizuschalten.`,
    gateHelpAlwaysWarn: '🔒 Hilfe steht auf „Immer“ — wechsle auf „Auto“ oder „Aus“, damit Wörter ohne Hilfe gemeistert werden können.',
    badgeGuided: (n, req) => `Mit Hilfe · ${n}/${req}`,
    badgeBlindTest: (n, req) => `Ohne Hilfe · ${n}/${req}`,
    badgeMastered: '✓ Gemeistert',
    badgeSrsReview: '↻ SRS Review',
    telemetryPassedFast: (n, req) => `⚡ Ohne Hilfe schnell (${n}/${req})`,
    telemetryTooSlowReact: (got, max) => `Reaktion zu langsam (${got} > ${max})`,
    telemetryTooSlowExec: (got, max) => `Eingabe zu langsam (${got} > ${max})`,
    telemetryTooSlowBoth: (maxR, maxE) => `Noch zu langsam (Ziel Reak ≤${maxR}, Eing ≤${maxE})`,
    telemetryReadyBlind: (req) => `→ Ab jetzt ohne Hilfe! (${req}× schnell zum Meistern)`,
    toastUnlockedNew: (doneW, newW) => `✓ „${doneW}“ gemeistert! Neu im Pool: „${newW}“`,
    toastWordMastered: (doneW) => `✓ „${doneW}“ gemeistert!`,
    toastStageComplete: (title) => `🏆 Alle Wörter in „${title}“ gemeistert!`,
    toastStageAutoAdvance: (doneTitle, nextTitle) => `🏆 „${doneTitle}“ komplett gemeistert! Weiter mit ${nextTitle}`,
    toastNextStageBtn: 'Nächste Stufe →',
    guideLabels: { always: 'Hilfe: Immer', auto: 'Hilfe: Auto', mistake: 'Hilfe: Fehler', off: 'Hilfe: Aus' },
    noneYet: 'Noch keine Daten — übe einfach ein paar Wörter!',
    noFilterMatch: 'Keine Wörter in diesem Filter.',
    confirmReset: 'Wirklich alle Statistiken, Wort-Zeiten und SRS-Fortschritte zurücksetzen?',
    statWords: 'Wörter',
    statSessions: 'Runden',
    statSwipes: 'Wischgesten',
    statStreakDays: 'Tage-Serie',
    statTotalWpm: 'Gesamt-WPM',
    statActiveWpm: 'Aktiv-WPM',
    statAvgReact: 'Ø Reaktion',
    statAvgExec: 'Ø Eingabe',
    statProblems: 'Problemwörter',
    statDueSrs: 'Fällig (SRS)',
    statusLabels: { problem: 'Problem', due: 'Fällig', learning: 'Lernend', review: 'Review', mastered: 'Sicher' },
    badgeRequeue: '↻ Wiederholung',
    badgeProblem: 'Problemwort',
    badgeDue: 'SRS Fällig',
    telemetryRequeued: '↻ kommt gleich wieder',
    telemetryReact: 'Reaktion',
    telemetryExec: 'Eingabe',
    telemetryTotal: 'Gesamt',
    telemetryActive: 'Aktiv',
    decodedMiss: (got, want) => `Erkannt: „${got}“ · Ziel: „${want}“`,
    swipePathHint: (seq) => `Wischpfad: ${seq}`,
    umlautHint: (u, b) => `Tipp: ${b} lang drücken für „${u}“ oder beim Wischen über ${b} gleiten`,
    punctHint: (p) => `Jetzt noch Satzzeichen „${p}“ antippen`,
    shiftHint: 'Shift (⇧) links oben für Großbuchstaben',
  },
  en: {
    modeHybrid: 'Hybrid',
    modeSwipe: 'Swipe',
    modeTap: 'Tap',
    metricWpm: 'WPM',
    metricExecWpm: 'Active WPM',
    metricReaction: 'Avg React',
    metricExec: 'Avg Input',
    metricAcc: 'Accuracy',
    metricWords: 'Words',
    metricMastered: 'Mastered',
    metricStreak: 'Streak',
    metricTime: 'Total Time',
    restartBtn: '↻ Reset',
    swipeOrTapHint: 'Glide across keys to swipe a word, or tap letter by letter',
    swipeOnlyHint: 'Glide continuously across the letters of the target word',
    tapOnlyHint: 'Tap keys — long-press a, o, u, s for ä, ö, ü, ß',
    curriculumTitle: 'KASROZ Curriculum',
    curriculumSub: 'Start with the most frequent words and progress to real sentences.',
    customTextLabel: 'Custom Practice Text:',
    aboutLicenseText: 'Unofficial companion trainer for FUTO’s KASROZ layout (Apache-2.0 License, futo-org/futo-keyboard-layouts). 100% offline, no ads, no tracking.',
    privacyLink: 'Privacy Policy',
    welcomeTitle: 'Welcome to KASROZ Trainer',
    welcomeSub: 'Build real swipe & tap muscle memory for FUTO’s KASROZ layout in 6 languages.',
    welcomeStep1: '10× guided reps with path hints per word until the motion clicks.',
    welcomeStep2: '5× fast reps without help to graduate the word & unlock the next one.',
    welcomeStep3: 'Smart SRS automatically drills your slowest & trickiest words in endless flow.',
    welcomeStart: 'Start Training →',
    startCustomBtn: 'Practice This Text',
    analyticsTitle: 'Word Stats, Smart SRS & Heatmap',
    analyticsSub: 'Reaction time, execution time (reaction → end), per-word WPM & Spaced Repetition.',
    tabWords: 'Words & SRS',
    tabKeys: 'Key Heatmap',
    tabHistory: 'History',
    filterAll: 'All',
    filterProblem: 'Problem Words',
    filterDue: 'Due (SRS)',
    filterMastered: 'Mastered',
    sortProblem: 'Sort: Problem Score',
    sortReaction: 'Sort: Slowest Reaction',
    sortExec: 'Sort: Slowest Execution',
    sortTotal: 'Sort: Slowest Total',
    sortWpmAsc: 'Sort: Lowest WPM',
    sortWpmDesc: 'Sort: Highest WPM',
    sortErrors: 'Sort: Most Errors',
    sortDue: 'Sort: Due (SRS)',
    colWord: 'Word',
    colStatus: 'Status',
    colAcc: 'Accuracy',
    colReact: 'Reaction',
    colExec: 'Exec (R→End)',
    colTotal: 'Total',
    colWpm: 'WPM (Tot / Act)',
    colNext: 'SRS',
    colDate: 'Date',
    colStage: 'Stage',
    legendUnseen: 'New',
    legendWeak: 'Practice',
    legendLearning: 'Learning',
    legendMastered: 'Mastered',
    weakKeysHeading: 'Weakest Keys',
    weakWordsHeading: 'Problem Words',
    resetProgress: 'Reset',
    exportFileBtn: '⬇ Export (.json)',
    importStatsBtn: '⬆ Import',
    copyReportBtn: '📋 Report',
    importModalTitle: 'Import Stats',
    importModalSub: 'Load your exported .json file or paste JSON below.',
    importFromFile: '📂 Load .json File',
    importFromClipboard: '📋 Paste Clipboard',
    confirmImportBtn: 'Import Text',
    copiedStats: '✓ Copied!',
    exportedFile: '✓ Saved!',
    importDone: (w, n) => `✓ Imported: ${w} words (${n} tracked words)`,
    importInvalid: 'Invalid or truncated Stats JSON.',
    importClipboardDenied: 'Please paste your JSON manually into the box above.',
    drillProblemsOnly: 'Problem Words Only',
    drillWeakNow: 'Start Smart SRS →',
    settingsTitle: 'Settings',
    settingSmartRequeue: 'In-Session Smart Repetition',
    settingSmartRequeueDesc: 'Automatically repeats missed or slow problem words a few words later',
    settingMasterySpeed: 'Mastery Speed Gate',
    settingMasterySpeedDesc: 'Target pace (5× without help) required to unlock new words',
    settingGuide: 'Path & Key Guide',
    settingGuideDesc: 'Auto keeps help & hints on for 10 clean reps per word, then switches off',
    settingWords: 'Active Word Pool',
    settingWordsDesc: 'How many words you practice together in endless flow',
    settingUmlautTap: 'Umlauts in Tap Mode',
    settingUmlautTapDesc: 'Strict (long-press / äöü bar) or forgiving (a→ä)',
    settingSize: 'Keyboard Size',
    settingSizeDesc: 'Phone width mirrors real mobile thumb proportions',
    settingAlign: 'One-Handed Alignment',
    settingAlignDesc: 'Align left, center, or right',
    settingBlind: 'Memory Mode',
    settingBlindDesc: 'Gradually fades labels on mastered keys',
    settingSound: 'Key Sounds',
    settingSoundDesc: 'Subtle synthesized audio feedback',
    settingTheme: 'Appearance',
    settingThemeDesc: 'Dark (OLED-friendly) or Light',
    sessionDoneTitle: 'Session Complete!',
    sessionSetChecklist: 'Set Mastery (2× fast & without help to unlock new words):',
    sessionProblemWords: 'Biggest problem & slowest words this round:',
    sessionFocusNext: 'Weakest keys this round:',
    repeatStage: '↻ Repeat',
    continueUnmastered: '↻ Keep Practicing Set',
    repeatProblemsNow: 'Repeat Problem Words',
    nextSet: 'Next Set →',
    nextStage: 'Next Stage →',
    gateUnlocked: '✓ All words mastered fast without help! New words unlocked.',
    gateLocked: (rem, tot, wpm, react) => `🔒 Master ${rem}/${tot} remaining words without help & fast enough (≥ ${wpm} WPM, React ≤ ${react}) to unlock new words.`,
    gateHelpAlwaysWarn: '🔒 Help is set to "Always" — switch to "Auto" or "Off" to prove unassisted mastery.',
    badgeGuided: (n, req) => `Guided · ${n}/${req}`,
    badgeBlindTest: (n, req) => `No Help · ${n}/${req}`,
    badgeMastered: '✓ Mastered',
    badgeSrsReview: '↻ SRS Review',
    telemetryPassedFast: (n, req) => `⚡ Fast without help (${n}/${req})`,
    telemetryTooSlowReact: (got, max) => `Reaction too slow (${got} > ${max})`,
    telemetryTooSlowExec: (got, max) => `Input too slow (${got} > ${max})`,
    telemetryTooSlowBoth: (maxR, maxE) => `Still too slow (need React ≤${maxR}, Input ≤${maxE})`,
    telemetryReadyBlind: (req) => `→ Next time without help! (${req}× fast to master)`,
    toastUnlockedNew: (doneW, newW) => `✓ Mastered "${doneW}"! Unlocked: "${newW}"`,
    toastWordMastered: (doneW) => `✓ Mastered "${doneW}"!`,
    toastStageComplete: (title) => `🏆 All words mastered in "${title}"!`,
    toastStageAutoAdvance: (doneTitle, nextTitle) => `🏆 "${doneTitle}" 100% mastered! Moving on to ${nextTitle}`,
    toastNextStageBtn: 'Next Stage →',
    guideLabels: { always: 'Guide: Always', auto: 'Guide: Auto', mistake: 'Guide: On Miss', off: 'Guide: Off' },
    noneYet: 'No data yet — practice a few words first!',
    noFilterMatch: 'No words match this filter.',
    confirmReset: 'Reset all word timings, SRS schedules, and stage progress?',
    statWords: 'Words',
    statSessions: 'Sessions',
    statSwipes: 'Swipes',
    statStreakDays: 'Day Streak',
    statTotalWpm: 'Total WPM',
    statActiveWpm: 'Active WPM',
    statAvgReact: 'Avg React',
    statAvgExec: 'Avg Exec',
    statProblems: 'Problem Words',
    statDueSrs: 'Due (SRS)',
    statusLabels: { problem: 'Problem', due: 'Due', learning: 'Learning', review: 'Review', mastered: 'Mastered' },
    badgeRequeue: '↻ Repeat',
    badgeProblem: 'Problem Word',
    badgeDue: 'SRS Due',
    telemetryRequeued: '↻ repeating soon',
    telemetryReact: 'React',
    telemetryExec: 'Exec',
    telemetryTotal: 'Total',
    telemetryActive: 'Active',
    decodedMiss: (got, want) => `Decoded: "${got}" · Target: "${want}"`,
    swipePathHint: (seq) => `Swipe path: ${seq}`,
    umlautHint: (u, b) => `Tip: long-press ${b} for "${u}", or glide over ${b} when swiping`,
    punctHint: (p) => `Now tap punctuation "${p}"`,
    shiftHint: 'Use tall left Shift (⇧) for uppercase',
  },
};

/* ---------- App State ---------- */
let state = loadState();
const decoder = new KasrozSwipeDecoder([], state.settings.practiceLang || 'de');

function getActiveCurriculum() {
  return getCurriculumForLang(state.settings.practiceLang || 'de');
}

let currentStage = getActiveCurriculum()[0];
let focusProblemsOnlyMode = false;
let activePoolInfo = { activeWords: [], masteredCount: 0, totalStageWords: 0, allStageMastered: false, masteredWords: [] };
let lessonQueue = []; // Endless rolling queue: Array<{ word, isRequeue, isSrsReview }>
let wordIndex = 0;
let wordsCompletedThisRun = 0;
let wordsSinceSrsReview = 0;
let wordsSinceCheckpoint = 0;
let recentFlowWords = [];
let unlockToastTimer = null;
let typedBuffer = '';
let wordErrors = 0;
let showGuideForWord = false;
let usedHelpForCurrentWord = false;
let shiftActive = false;
let umlautBarOpen = false;
let requeueCounts = {}; // { [wordLower]: count }

// Precise per-word timing state
let wordShownAt = null;
let wordFirstInputAt = null;

// Session telemetry
let sessionStartTime = null;
let sessionCorrectUnits = 0;
let sessionTotalUnits = 0;
let sessionCorrectChars = 0;
let sessionStreak = 0;
let lastActionTimestamp = null;
let sessionWeakKeys = {};
let sessionWordLogs = []; // { word, reactionMs, execMs, totalMs, wpm, execWpm, errors }

// Analytics modal filter/tab state
let activeStatsTab = 'words';
let activeWordFilter = 'all';
let activeWordSort = 'problem';

// Pointer / swipe state
const SWIPE_MOVE_THRESHOLD = 20;
const LONG_PRESS_MS = 270;
let pointerActive = false;
let activePointerId = null;
let pointerStartPx = null;
let pointerDownKeyId = null;
let isSwiping = false;
let longPressTimer = null;
let longPressChar = null;
let swipePointsNorm = [];
let swipePointsPx = [];
let visitedKeyIds = new Set();
let trailFadePoints = [];
let trailFadeAlpha = 0;
let animFrameId = null;

// DOM refs
const el = {
  practiceLangSelect: document.getElementById('practiceLangSelect'),
  stageSelectorBtn: document.getElementById('stageSelectorBtn'),
  stageBadge: document.getElementById('stageBadge'),
  stageTitleLabel: document.getElementById('stageTitleLabel'),
  srsQuickBtn: document.getElementById('srsQuickBtn'),
  srsQuickLabel: document.getElementById('srsQuickLabel'),
  modeButtons: document.querySelectorAll('.mode-btn'),
  heatmapBtn: document.getElementById('heatmapBtn'),
  settingsBtn: document.getElementById('settingsBtn'),
  langBtn: document.getElementById('langBtn'),

  statWpm: document.getElementById('statWpm'),
  statExecWpm: document.getElementById('statExecWpm'),
  statReaction: document.getElementById('statReaction'),
  statExec: document.getElementById('statExec'),
  statAcc: document.getElementById('statAcc'),
  statProgress: document.getElementById('statProgress'),
  statStreak: document.getElementById('statStreak'),
  progressFill: document.getElementById('progressFill'),
  setSizeBtn: document.getElementById('setSizeBtn'),
  setSizeLabel: document.getElementById('setSizeLabel'),
  guideToggleBtn: document.getElementById('guideToggleBtn'),
  guideToggleLabel: document.getElementById('guideToggleLabel'),
  restartBtn: document.getElementById('restartBtn'),

  unlockToast: document.getElementById('unlockToast'),
  wordRibbon: document.getElementById('wordRibbon'),
  wordMetaBadge: document.getElementById('wordMetaBadge'),
  setMasteryStrip: document.getElementById('setMasteryStrip'),
  activeWordDisplay: document.getElementById('activeWordDisplay'),
  nextWordLookahead: document.getElementById('nextWordLookahead'),
  activeWordHint: document.getElementById('activeWordHint'),
  lastWordTelemetry: document.getElementById('lastWordTelemetry'),
  suggestionContent: document.getElementById('suggestionContent'),

  keyboardFrame: document.getElementById('keyboardFrame'),
  keyboardGrid: document.getElementById('keyboardGrid'),
  guideOverlay: document.getElementById('guideOverlay'),
  swipeCanvas: document.getElementById('swipeCanvas'),
  longpressPopup: document.getElementById('longpressPopup'),
  stageTipText: document.getElementById('stageTipText'),

  // Stage Modal
  stageModal: document.getElementById('stageModal'),
  stageList: document.getElementById('stageList'),
  customTextPanel: document.getElementById('customTextPanel'),
  customTextInput: document.getElementById('customTextInput'),
  startCustomBtn: document.getElementById('startCustomBtn'),

  // 3-Tab Analytics & SRS Modal
  heatmapModal: document.getElementById('heatmapModal'),
  syncStatusBadge: document.getElementById('syncStatusBadge'),
  tabButtons: document.querySelectorAll('.tab-btn'),
  tabPanelWords: document.getElementById('tabPanelWords'),
  tabPanelKeys: document.getElementById('tabPanelKeys'),
  tabPanelHistory: document.getElementById('tabPanelHistory'),
  srsSummaryRow: document.getElementById('srsSummaryRow'),
  wordFilterPills: document.getElementById('wordFilterPills'),
  wordSortSelect: document.getElementById('wordSortSelect'),
  wordStatsBody: document.getElementById('wordStatsBody'),
  totalsSummary: document.getElementById('totalsSummary'),
  heatmapGrid: document.getElementById('heatmapGrid'),
  weakKeysList: document.getElementById('weakKeysList'),
  weakWordsList: document.getElementById('weakWordsList'),
  historyBody: document.getElementById('historyBody'),
  resetProgressBtn: document.getElementById('resetProgressBtn'),
  exportFileBtn: document.getElementById('exportFileBtn'),
  copyStatsBtn: document.getElementById('copyStatsBtn'),
  importStatsBtn: document.getElementById('importStatsBtn'),
  importModal: document.getElementById('importModal'),
  importFileInput: document.getElementById('importFileInput'),
  importFromFileBtn: document.getElementById('importFromFileBtn'),
  importStatsTextarea: document.getElementById('importStatsTextarea'),
  importStatusMsg: document.getElementById('importStatusMsg'),
  importFromClipboardBtn: document.getElementById('importFromClipboardBtn'),
  confirmImportBtn: document.getElementById('confirmImportBtn'),
  drillProblemsOnlyBtn: document.getElementById('drillProblemsOnlyBtn'),
  drillWeakBtn: document.getElementById('drillWeakBtn'),

  // Settings Modal
  settingsModal: document.getElementById('settingsModal'),
  settingSmartRequeue: document.getElementById('settingSmartRequeue'),
  settingMasteryPreset: document.getElementById('settingMasteryPreset'),
  settingGuideMode: document.getElementById('settingGuideMode'),
  settingWordCount: document.getElementById('settingWordCount'),
  settingUmlautTap: document.getElementById('settingUmlautTap'),
  settingKbSize: document.getElementById('settingKbSize'),
  settingAlign: document.getElementById('settingAlign'),
  settingBlindMode: document.getElementById('settingBlindMode'),
  settingSound: document.getElementById('settingSound'),
  settingTheme: document.getElementById('settingTheme'),

  // Welcome Modal
  welcomeModal: document.getElementById('welcomeModal'),
  welcomeLangGrid: document.getElementById('welcomeLangGrid'),
  welcomeStartBtn: document.getElementById('welcomeStartBtn'),

  // Summary Modal
  summaryModal: document.getElementById('summaryModal'),
  summaryStars: document.getElementById('summaryStars'),
  summarySubtitle: document.getElementById('summarySubtitle'),
  sumWpm: document.getElementById('sumWpm'),
  sumExecWpm: document.getElementById('sumExecWpm'),
  sumReaction: document.getElementById('sumReaction'),
  sumExec: document.getElementById('sumExec'),
  sumAcc: document.getElementById('sumAcc'),
  sumTime: document.getElementById('sumTime'),
  summaryGateBanner: document.getElementById('summaryGateBanner'),
  summarySetChecklistWrap: document.getElementById('summarySetChecklistWrap'),
  summarySetChecklist: document.getElementById('summarySetChecklist'),
  summaryProblemWordsWrap: document.getElementById('summaryProblemWordsWrap'),
  summaryProblemWordsList: document.getElementById('summaryProblemWordsList'),
  summaryWeakWrap: document.getElementById('summaryWeakWrap'),
  summaryWeakTags: document.getElementById('summaryWeakTags'),
  summaryRepeatBtn: document.getElementById('summaryRepeatBtn'),
  summaryDrillProblemsBtn: document.getElementById('summaryDrillProblemsBtn'),
  summaryNextSetBtn: document.getElementById('summaryNextSetBtn'),
  summaryNextBtn: document.getElementById('summaryNextBtn'),
};

const keyElements = new Map();

function t(key) {
  const dict = I18N[state.settings.uiLang] || I18N.de;
  return dict[key] ?? I18N.de[key] ?? key;
}

function currentItem() {
  return lessonQueue[wordIndex] || null;
}

function currentWord() {
  return lessonQueue[wordIndex]?.word || '';
}

function formatMs(ms) {
  if (!ms || ms <= 0) return '–';
  if (ms >= 1000) return `${(ms / 1000).toFixed(2)}s`;
  return `${Math.round(ms)}ms`;
}

/* ---------- Keyboard Construction ---------- */
function buildKeyboardDOM() {
  el.keyboardGrid.innerHTML = '';
  keyElements.clear();

  for (const key of KASROZ_KEYS) {
    const btn = document.createElement('div');
    btn.className = 'k-key';
    if (key.functional) btn.classList.add('functional');
    if (key.punct) btn.classList.add('punct');
    btn.dataset.keyId = key.id;
    btn.style.gridColumn = `${key.col + 1} / span ${key.colSpan}`;
    btn.style.gridRow = `${key.row + 1} / span ${key.rowSpan}`;
    btn.setAttribute('role', 'button');
    btn.setAttribute('aria-label', key.label);

    const mainSpan = document.createElement('span');
    mainSpan.className = 'key-main';
    mainSpan.textContent = key.label;
    btn.appendChild(mainSpan);

    if (key.hint) {
      const hintSpan = document.createElement('span');
      hintSpan.className = 'key-hint';
      hintSpan.textContent = key.hint;
      btn.appendChild(hintSpan);
    }

    el.keyboardGrid.appendChild(btn);
    keyElements.set(key.id, btn);
  }
}

function updateKeyboardVisuals() {
  const targetWord = currentWord();
  const nextChar = targetWord[typedBuffer.length] || '';
  const nextKeyId = charToKeyId(nextChar);
  const needsShift = Boolean(nextChar && nextChar !== nextChar.toLowerCase() && nextChar === nextChar.toUpperCase());
  const special = getLangSpecialKeys(state.settings.practiceLang || 'de');

  const guideActive = shouldShowGuide();
  if (guideActive && targetWord) {
    usedHelpForCurrentWord = true;
  }

  for (const key of KASROZ_KEYS) {
    const node = keyElements.get(key.id);
    if (!node) continue;

    if (key.id === 'symbols') {
      const mainSpan = node.querySelector('.key-main');
      mainSpan.textContent = special.symLabel;
    }

    if (key.type === 'letter') {
      const mainSpan = node.querySelector('.key-main');
      mainSpan.textContent = shiftActive ? key.label.toUpperCase() : key.label;
      const langMore = special.moreKeys[key.id];
      let hintSpan = node.querySelector('.key-hint');
      if (langMore && langMore.length > 0) {
        if (!hintSpan) {
          hintSpan = document.createElement('span');
          hintSpan.className = 'key-hint';
          node.appendChild(hintSpan);
        }
        const h = langMore[0];
        hintSpan.textContent = shiftActive && h !== 'ß' ? h.toUpperCase() : h;
      } else if (hintSpan) {
        hintSpan.textContent = '';
      }
    }

    node.classList.toggle('shift-active', key.id === 'shift' && shiftActive);
    node.classList.toggle('symbols-active', key.id === 'symbols' && umlautBarOpen);

    if (state.settings.blindMode && key.type === 'letter') {
      const mastery = getKeyMastery(state, key.id);
      node.classList.toggle('blind-faded', mastery !== null && mastery >= 0.72);
    } else {
      node.classList.remove('blind-faded');
    }

    let highlight = false;
    if (guideActive && nextChar) {
      if (needsShift && !shiftActive && state.settings.inputMode !== 'swipe') {
        highlight = key.id === 'shift';
      } else if (state.settings.inputMode === 'tap' || typedBuffer.length > 0 || KEY_MAP.get(nextKeyId)?.type !== 'letter') {
        highlight = key.id === nextKeyId;
      } else if (state.settings.inputMode === 'hybrid') {
        highlight = key.id === nextKeyId;
      }
    }
    node.classList.toggle('next-target', highlight);
  }

  renderSwipeGuideSVG();
}

function shouldShowGuide() {
  const mode = state.settings.guideMode;
  if (mode === 'off') return false;
  if (mode === 'always') return true;
  if (mode === 'mistake') return showGuideForWord;
  // 'auto' 2-phase mastery scaffolding:
  // 1) Show help during guided learning (first 10 clean reps) or on mistake recovery.
  // 2) If stuck in unassisted phase with 3+ consecutive misses/too_slow (e.g. long zigzag "werden"),
  //    offer a 1-attempt guide refresher to re-anchor the spatial path cleanly!
  if (showGuideForWord) return true;
  const target = currentWord();
  if (!target) return true;
  const rec = state.wordStats[canonicalWordKey(target)];
  if (!rec) return true;
  const guided = typeof rec.guidedReps === 'number' ? rec.guidedReps : Math.min(REQUIRED_GUIDED_REPS, rec.reps || 0);
  if (guided < REQUIRED_GUIDED_REPS) return true;

  if (!isWordMastered(rec) && Array.isArray(rec.recent) && rec.recent.length >= 3) {
    const last3 = rec.recent.slice(-3);
    const allStuckUnassisted = last3.every((r) => !r.usedHelp && (r.masteryOutcome === 'too_slow' || r.errors > 0));
    if (allStuckUnassisted) return true;
  }
  return false;
}

/* ---------- SVG Swipe Path Guide (Letter-Safe Halo Design) ---------- */
function getKeyPixelMetrics(keyId) {
  const node = keyElements.get(keyId);
  const gridRect = el.keyboardGrid.getBoundingClientRect();
  if (!node || gridRect.width === 0) return null;
  const r = node.getBoundingClientRect();
  return {
    x: r.left - gridRect.left + r.width / 2,
    y: r.top - gridRect.top + r.height / 2,
    w: r.width,
    h: r.height,
  };
}

function getKeyPixelCenter(keyId) {
  const m = getKeyPixelMetrics(keyId);
  return m ? { x: m.x, y: m.y } : null;
}

function renderSwipeGuideSVG() {
  const svg = el.guideOverlay;
  svg.innerHTML = '';

  const mode = state.settings.inputMode;
  if (mode === 'tap' || !shouldShowGuide()) return;

  const targetWord = currentWord();
  if (!targetWord || typedBuffer.length > 0) return;

  const seq = getWordKeySequence(targetWord);
  if (seq.length < 2) return;

  const waypoints = [];
  for (const item of seq) {
    if (waypoints.length > 0 && waypoints[waypoints.length - 1].keyId === item.keyId) {
      waypoints[waypoints.length - 1].isDouble = true;
    } else {
      const m = getKeyPixelMetrics(item.keyId);
      if (m) waypoints.push({ ...item, ...m, isDouble: false });
    }
  }
  if (waypoints.length < 2) return;

  const gridRect = el.keyboardGrid.getBoundingClientRect();
  svg.setAttribute('viewBox', `0 0 ${gridRect.width} ${gridRect.height}`);

  const NS = 'http://www.w3.org/2000/svg';
  const defs = document.createElementNS(NS, 'defs');
  const grad = document.createElementNS(NS, 'linearGradient');
  grad.setAttribute('id', 'guideGrad');
  grad.setAttribute('x1', '0%');
  grad.setAttribute('y1', '0%');
  grad.setAttribute('x2', '100%');
  grad.setAttribute('y2', '100%');
  const s1 = document.createElementNS(NS, 'stop');
  s1.setAttribute('offset', '0%');
  s1.setAttribute('stop-color', '#38bdf8');
  const s2 = document.createElementNS(NS, 'stop');
  s2.setAttribute('offset', '100%');
  s2.setAttribute('stop-color', '#34d399');
  grad.append(s1, s2);
  defs.appendChild(grad);
  svg.appendChild(defs);

  // Ring radius encircles the letter glyph cleanly so zero text is obscured
  const ringR = Math.max(13, Math.min(waypoints[0].w, waypoints[0].h) * 0.37);

  // Draw trimmed connecting segments between ring perimeters (never crossing over letter centers!)
  for (let i = 0; i < waypoints.length - 1; i++) {
    const a = waypoints[i];
    const b = waypoints[i + 1];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 4) continue;

    const ux = dx / dist;
    const uy = dy / dist;
    const trim = Math.min(ringR + 1, dist * 0.38);
    const x1 = a.x + ux * trim;
    const y1 = a.y + uy * trim;
    const x2 = b.x - ux * trim;
    const y2 = b.y - uy * trim;

    const line = document.createElementNS(NS, 'line');
    line.setAttribute('x1', x1.toFixed(1));
    line.setAttribute('y1', y1.toFixed(1));
    line.setAttribute('x2', x2.toFixed(1));
    line.setAttribute('y2', y2.toFixed(1));
    line.setAttribute('stroke', 'url(#guideGrad)');
    line.setAttribute('stroke-width', '2.2');
    line.setAttribute('stroke-linecap', 'round');
    line.setAttribute('stroke-dasharray', '4 4');
    line.setAttribute('opacity', '0.58');
    svg.appendChild(line);

    // Compact directional chevron centered in the gap between letters
    if (dist >= ringR * 1.9) {
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2;
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
      const arrow = document.createElementNS(NS, 'polygon');
      arrow.setAttribute('points', '-3.8,-2.8 3.8,0 -3.8,2.8');
      arrow.setAttribute('fill', '#38bdf8');
      arrow.setAttribute('opacity', '0.72');
      arrow.setAttribute('transform', `translate(${mx.toFixed(1)}, ${my.toFixed(1)}) rotate(${angle.toFixed(1)})`);
      svg.appendChild(arrow);
    }
  }

  // Hollow rings framing each waypoint key without covering the letter inside
  waypoints.forEach((wp, idx) => {
    const circle = document.createElementNS(NS, 'circle');
    circle.setAttribute('cx', wp.x.toFixed(1));
    circle.setAttribute('cy', wp.y.toFixed(1));
    circle.setAttribute('fill', 'none');

    if (idx === 0) {
      circle.setAttribute('r', ringR.toFixed(1));
      circle.setAttribute('stroke', '#38bdf8');
      circle.setAttribute('stroke-width', '2.2');
      circle.setAttribute('opacity', '0.8');
    } else if (idx === waypoints.length - 1) {
      circle.setAttribute('r', ringR.toFixed(1));
      circle.setAttribute('stroke', '#34d399');
      circle.setAttribute('stroke-width', '2.2');
      circle.setAttribute('opacity', '0.8');
    } else {
      circle.setAttribute('r', (ringR - 1).toFixed(1));
      circle.setAttribute('stroke', wp.isDouble ? '#fbbf24' : '#38bdf8');
      circle.setAttribute('stroke-width', wp.isDouble ? '1.8' : '1.2');
      if (wp.isDouble) circle.setAttribute('stroke-dasharray', '3 2');
      circle.setAttribute('opacity', wp.isDouble ? '0.72' : '0.35');
    }
    svg.appendChild(circle);
  });
}

/* ---------- Canvas Swipe Ribbon ---------- */
function syncCanvasSize() {
  const canvas = el.swipeCanvas;
  const gridRect = el.keyboardGrid.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.max(1, Math.round(gridRect.width * dpr));
  canvas.height = Math.max(1, Math.round(gridRect.height * dpr));
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function drawSwipeTrail() {
  const canvas = el.swipeCanvas;
  const ctx = canvas.getContext('2d');
  const gridRect = el.keyboardGrid.getBoundingClientRect();
  ctx.clearRect(0, 0, gridRect.width, gridRect.height);

  const pts = isSwiping ? swipePointsPx : trailFadePoints;
  const alpha = isSwiping ? 0.92 : trailFadeAlpha;

  if (pts.length >= 2 && alpha > 0.02) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const maxSeg = Math.min(pts.length, 48);
    const startIdx = pts.length - maxSeg;

    for (let i = startIdx + 1; i < pts.length; i++) {
      const progress = (i - startIdx) / maxSeg;
      ctx.beginPath();
      ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
      ctx.lineTo(pts[i].x, pts[i].y);
      ctx.strokeStyle = `rgba(56, 189, 248, ${(progress * alpha).toFixed(3)})`;
      ctx.lineWidth = 2.5 + progress * 7.5;
      ctx.shadowColor = 'rgba(56, 189, 248, 0.55)';
      ctx.shadowBlur = 10;
      ctx.stroke();
    }
    ctx.restore();
  }

  if (!isSwiping && trailFadeAlpha > 0.02) {
    trailFadeAlpha *= 0.82;
    animFrameId = requestAnimationFrame(drawSwipeTrail);
  } else if (isSwiping) {
    animFrameId = requestAnimationFrame(drawSwipeTrail);
  } else {
    trailFadePoints = [];
    trailFadeAlpha = 0;
    animFrameId = null;
  }
}

function kickTrailLoop() {
  if (!animFrameId) {
    animFrameId = requestAnimationFrame(drawSwipeTrail);
  }
}

/* ---------- Pointer & Gesture Handling ---------- */
function clientToGridCoords(clientX, clientY) {
  const r = el.keyboardGrid.getBoundingClientRect();
  const px = clientX - r.left;
  const py = clientY - r.top;
  const nx = (px / r.width) * GRID_COLS;
  const ny = (py / r.height) * GRID_ROWS;
  return { px, py, nx, ny };
}

function findKeyAtPoint(clientX, clientY) {
  const r = el.keyboardGrid.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) return null;
  // Allow a generous 10px rim around the grid so fast edge/gap thumb touches NEVER drop
  const pad = 10;
  if (
    clientX < r.left - pad ||
    clientX > r.right + pad ||
    clientY < r.top - pad ||
    clientY > r.bottom + pad
  ) {
    return null;
  }
  const nx = ((clientX - r.left) / r.width) * GRID_COLS;
  const ny = ((clientY - r.top) / r.height) * GRID_ROWS;
  return gridCoordsToKeyId(nx, ny);
}

function showLongPressPopup(keyId, char) {
  const pt = getKeyPixelCenter(keyId);
  if (!pt) return;
  const displayChar = shiftActive && char !== 'ß' ? char.toUpperCase() : char;
  el.longpressPopup.textContent = displayChar;
  el.longpressPopup.style.left = `${pt.x + 8}px`;
  el.longpressPopup.style.top = `${pt.y + 8}px`;
  el.longpressPopup.classList.remove('hidden');
  triggerHaptic(state.settings.hapticsEnabled, 14);
}

function hideLongPressPopup() {
  el.longpressPopup.classList.add('hidden');
  longPressChar = null;
}

function clearLongPressTimer() {
  if (longPressTimer) {
    clearTimeout(longPressTimer);
    longPressTimer = null;
  }
}

function clearVisitedKeys() {
  for (const id of visitedKeyIds) {
    keyElements.get(id)?.classList.remove('swipe-visited');
  }
  visitedKeyIds.clear();
}

/**
 * Mark the exact instant the user initiates their first physical input on the active word.
 * This cleanly separates Reaction Time (shown -> first touch) from Execution Time (first touch -> word complete).
 */
function markFirstInputIfNeeded() {
  const now = performance.now();
  if (!sessionStartTime) {
    sessionStartTime = now;
  }
  if (wordFirstInputAt === null) {
    wordFirstInputAt = now;
    // On the very first word of a session, avoid penalizing reaction time if the user spent seconds reading UI first
    if (wordIndex === 0 && wordShownAt !== null && now - wordShownAt > 2500) {
      wordShownAt = now - 550;
    }
  }
}

function finalizeActivePointer() {
  if (!pointerActive) return;
  clearLongPressTimer();

  const prevPointerId = activePointerId;
  const startKeyId = pointerDownKeyId;
  const wasSwiping = isSwiping;
  const lpChar = longPressChar;
  const finalNorm = [...swipePointsNorm];
  const finalPx = [...swipePointsPx];

  keyElements.get(startKeyId)?.classList.remove('pressed');
  hideLongPressPopup();
  clearVisitedKeys();

  pointerActive = false;
  activePointerId = null;
  pointerDownKeyId = null;
  isSwiping = false;

  if (prevPointerId !== null) {
    try {
      if (el.keyboardFrame.hasPointerCapture?.(prevPointerId)) {
        el.keyboardFrame.releasePointerCapture(prevPointerId);
      }
    } catch {
      // ignore release errors on already-ended pointers
    }
  }

  if (wasSwiping) {
    trailFadePoints = finalPx;
    trailFadeAlpha = 0.88;
    kickTrailLoop();
    handleSwipeGesture(finalNorm);
    return;
  }

  if (lpChar) {
    const outChar = shiftActive && lpChar !== 'ß' ? lpChar.toUpperCase() : lpChar;
    handleCharacterInput(outChar, startKeyId);
    return;
  }

  if (startKeyId) {
    handleKeyTap(startKeyId);
  }
}

function onPointerDown(e) {
  if (e.button !== 0 && e.pointerType === 'mouse') return;
  const keyId = findKeyAtPoint(e.clientX, e.clientY);
  if (!keyId) return;

  e.preventDefault();

  // Fast rollover: if another finger touches down before the previous finger's pointerup fired,
  // cleanly commit the previous gesture first so fast consecutive touches are NEVER ignored!
  if (pointerActive && activePointerId !== e.pointerId) {
    finalizeActivePointer();
  }

  try {
    el.keyboardFrame.setPointerCapture(e.pointerId);
  } catch {
    // Never abort touch handling if browser rejects capture during rapid transitions
  }

  const keyMeta = KEY_MAP.get(keyId);
  if (keyMeta && (keyMeta.type === 'letter' || keyMeta.type === 'char' || keyMeta.type === 'shift')) {
    markFirstInputIfNeeded();
  }

  pointerActive = true;
  activePointerId = e.pointerId;
  pointerDownKeyId = keyId;
  pointerStartPx = { x: e.clientX, y: e.clientY };
  isSwiping = false;
  longPressChar = null;
  swipePointsNorm = [];
  swipePointsPx = [];
  clearVisitedKeys();

  keyElements.get(keyId)?.classList.add('pressed');

  const coords = clientToGridCoords(e.clientX, e.clientY);
  swipePointsNorm.push({ x: coords.nx, y: coords.ny });
  swipePointsPx.push({ x: coords.px, y: coords.py });

  const langMore = getLangSpecialKeys(state.settings.practiceLang || 'de').moreKeys[keyId];
  if (langMore?.length && state.settings.inputMode !== 'swipe') {
    clearLongPressTimer();
    longPressTimer = setTimeout(() => {
      if (pointerActive && !isSwiping && pointerDownKeyId === keyId) {
        longPressChar = langMore[0];
        showLongPressPopup(keyId, longPressChar);
      }
    }, LONG_PRESS_MS);
  }
}

function onPointerMove(e) {
  if (!pointerActive || e.pointerId !== activePointerId) return;
  const keyMeta = KEY_MAP.get(pointerDownKeyId);
  if (!keyMeta) return;

  if (state.settings.inputMode === 'tap' || keyMeta.type !== 'letter') return;

  const moved = Math.hypot(e.clientX - pointerStartPx.x, e.clientY - pointerStartPx.y);
  if (!isSwiping && moved > SWIPE_MOVE_THRESHOLD) {
    isSwiping = true;
    clearLongPressTimer();
    hideLongPressPopup();
    keyElements.get(pointerDownKeyId)?.classList.remove('pressed');
    kickTrailLoop();
  }

  if (isSwiping) {
    const coords = clientToGridCoords(e.clientX, e.clientY);
    const last = swipePointsPx[swipePointsPx.length - 1];
    if (!last || Math.hypot(coords.px - last.x, coords.py - last.y) >= 3) {
      swipePointsPx.push({ x: coords.px, y: coords.py });
      swipePointsNorm.push({ x: coords.nx, y: coords.ny });
    }
    const hoverId = findKeyAtPoint(e.clientX, e.clientY);
    if (hoverId && KEY_MAP.get(hoverId)?.type === 'letter' && !visitedKeyIds.has(hoverId)) {
      visitedKeyIds.add(hoverId);
      keyElements.get(hoverId)?.classList.add('swipe-visited');
    }
  }
}

function onPointerUp(e) {
  if (!pointerActive || e.pointerId !== activePointerId) return;
  finalizeActivePointer();
}

function onPointerCancel() {
  clearLongPressTimer();
  if (pointerDownKeyId) keyElements.get(pointerDownKeyId)?.classList.remove('pressed');
  hideLongPressPopup();
  clearVisitedKeys();
  pointerActive = false;
  activePointerId = null;
  pointerDownKeyId = null;
  isSwiping = false;
}

/* ---------- Core Trainer Logic ---------- */
function flashKey(keyId, cls) {
  const node = keyElements.get(keyId);
  if (!node) return;
  node.classList.remove('flash-error', 'flash-ok');
  void node.offsetWidth;
  node.classList.add(cls);
  setTimeout(() => node.classList.remove(cls), 220);
}

function handleKeyTap(keyId) {
  const key = KEY_MAP.get(keyId);
  if (!key) return;

  triggerHaptic(state.settings.hapticsEnabled, 7);

  if (key.type === 'shift') {
    shiftActive = !shiftActive;
    sound.playTap(520);
    updateKeyboardVisuals();
    return;
  }

  if (key.type === 'symbols') {
    umlautBarOpen = !umlautBarOpen;
    sound.playTap(480);
    renderSuggestionBarDefault();
    updateKeyboardVisuals();
    return;
  }

  if (key.type === 'delete') {
    if (typedBuffer.length > 0) {
      typedBuffer = typedBuffer.slice(0, -1);
      sound.playTap(290);
      renderPrompt();
      updateKeyboardVisuals();
    }
    return;
  }

  if (key.type === 'space' || key.type === 'enter') {
    const targetWord = currentWord();
    if (typedBuffer === targetWord && targetWord.length > 0) {
      completeCurrentWord(false);
    } else {
      sound.playTap(340);
    }
    return;
  }

  if (key.type === 'letter' || key.type === 'char') {
    const ch = key.type === 'letter' && shiftActive ? key.label.toUpperCase() : key.label;
    handleCharacterInput(ch, keyId);
  }
}

function handleCharacterInput(ch, sourceKeyId = null) {
  const targetWord = currentWord();
  if (!targetWord) return;

  markFirstInputIfNeeded();
  const now = performance.now();
  const elapsedMs = lastActionTimestamp ? now - lastActionTimestamp : null;
  lastActionTimestamp = now;

  const expected = targetWord[typedBuffer.length];
  if (!expected) return;

  let acceptedChar = null;
  if (ch === expected) {
    acceptedChar = expected;
  } else if (
    state.settings.umlautTapMode === 'forgiving' &&
    isDiacriticChar(expected) &&
    foldDiacritic(expected) === ch.toLowerCase() &&
    ((expected === expected.toUpperCase()) === (ch === ch.toUpperCase()) || expected === 'ß')
  ) {
    acceptedChar = expected;
  }

  const statKey = charToKeyId(expected) || expected.toLowerCase();
  sessionTotalUnits += 1;

  if (acceptedChar !== null) {
    typedBuffer += acceptedChar;
    sessionCorrectUnits += 1;
    sessionCorrectChars += 1;
    state.totals.charsTyped += 1;
    state.totals.tapsCompleted += 1;

    recordKeyAttempt(state, statKey, true, elapsedMs);
    if (shiftActive) shiftActive = false;

    sound.playTap(440 + Math.min(typedBuffer.length * 25, 160));
    if (sourceKeyId) flashKey(sourceKeyId, 'flash-ok');

    if (typedBuffer === targetWord) {
      completeCurrentWord(false);
    } else {
      renderPrompt();
      updateMetricsUI();
      updateKeyboardVisuals();
    }
  } else {
    wordErrors += 1;
    showGuideForWord = true;
    sessionStreak = 0;
    recordKeyAttempt(state, statKey, false, null);
    sessionWeakKeys[statKey] = (sessionWeakKeys[statKey] || 0) + 1;

    sound.playError();
    triggerHaptic(state.settings.hapticsEnabled, 22);
    if (sourceKeyId) flashKey(sourceKeyId, 'flash-error');
    shakeActiveWord();
    updateMetricsUI();
    updateKeyboardVisuals();
  }
}

function handleSwipeGesture(normPoints) {
  const targetWord = currentWord();
  if (!targetWord) return;

  markFirstInputIfNeeded();
  const now = performance.now();
  const elapsedMs = lastActionTimestamp ? now - lastActionTimestamp : null;
  lastActionTimestamp = now;

  const punctMatch = targetWord.match(/^(.+?)([!?.,;:]+)$/);
  const coreTarget = punctMatch ? punctMatch[1] : targetWord;
  const trailingPunct = punctMatch ? punctMatch[2] : '';
  const coreLower = coreTarget.toLowerCase();
  const coreBase = normalizeForSwipe(coreTarget);

  const candidates = decoder.decode(normPoints, { limit: 4, hintWord: coreTarget });
  if (candidates.length === 0) {
    onSwipeMiss(null, coreTarget, []);
    return;
  }

  const top = candidates[0];
  // Accept if top candidate matches OR target is a close top-3 geometric neighbor (handles fast rounded V-turns
  // like den vs dann and slight vertical drift like die vs sie, while still rejecting wrong paths!)
  const closeRunnerUp = candidates
    .slice(1, 3)
    .find((c) => (c.word === coreLower || c.base === coreBase) && c.cost <= 1.28 && c.cost - top.cost <= 0.26);
  const exactMatch = top.word === coreLower || top.base === coreBase || Boolean(closeRunnerUp);

  if (exactMatch) {
    // Attribute real motor execution time per letter (excluding reaction/pause latency) to the KASROZ key heatmap
    const actualExecMs = wordFirstInputAt ? Math.max(60, Math.round(now - wordFirstInputAt)) : null;
    const perKeyMs = actualExecMs ? Math.round(actualExecMs / Math.max(1, coreBase.length)) : null;
    for (const ch of coreBase) {
      recordKeyAttempt(state, ch, true, perKeyMs);
    }
    sessionTotalUnits += coreTarget.length;
    sessionCorrectUnits += coreTarget.length;
    sessionCorrectChars += coreTarget.length;
    state.totals.charsTyped += coreTarget.length;
    state.totals.swipesCompleted += 1;

    renderSwipeCandidates(candidates, coreTarget, true);
    triggerHaptic(state.settings.hapticsEnabled, 10);

    if (trailingPunct) {
      typedBuffer = coreTarget;
      sound.playTap(560);
      renderPrompt();
      updateMetricsUI();
      updateKeyboardVisuals();
    } else {
      completeCurrentWord(true);
    }
  } else {
    onSwipeMiss(top.word, coreTarget, candidates);
  }
}

function onSwipeMiss(gotWord, wantWord, candidates) {
  wordErrors += 1;
  showGuideForWord = true;
  sessionStreak = 0;
  sessionTotalUnits += 2;

  const base = normalizeForSwipe(wantWord);
  for (const ch of base) {
    sessionWeakKeys[ch] = (sessionWeakKeys[ch] || 0) + 1;
  }
  // Attribute swipe friction softly to the anchor keys (start & end) so the KASROZ heatmap stays honest for swipers
  if (base.length > 0) {
    recordKeyAttempt(state, base[0], false, null);
    if (base.length > 1 && base[base.length - 1] !== base[0]) {
      recordKeyAttempt(state, base[base.length - 1], false, null);
    }
  }

  sound.playError();
  triggerHaptic(state.settings.hapticsEnabled, 25);
  shakeActiveWord();
  // Reset execution start so the clean retry swipe measures real execution speed, not multi-second error recovery
  wordFirstInputAt = null;
  renderSwipeCandidates(candidates, wantWord, false, gotWord);
  updateMetricsUI();
  updateKeyboardVisuals();

  logAttemptTelemetry({
    type: 'swipe_miss',
    word: wantWord,
    stageId: currentStage.id,
    got: gotWord,
    candidates: candidates.slice(0, 3).map((c) => ({ word: c.word, cost: +c.cost.toFixed(2) })),
  });
}

function completeCurrentWord(viaSwipe) {
  const item = currentItem();
  const targetWord = item?.word || '';
  const targetKey = canonicalWordKey(targetWord);
  const wasMasteredBefore = isWordMastered(state.wordStats[targetKey]);

  const completedAt = performance.now();
  const shown = wordShownAt ?? completedAt - 600;
  const firstIn = wordFirstInputAt ?? completedAt - 120;

  const reactionMs = Math.max(40, Math.round(firstIn - shown));
  const execMs = Math.max(60, Math.round(completedAt - firstIn));

  const hadError = wordErrors > 0;
  recordWordOutcome(state, targetWord, hadError);

  const srsResult = recordWordTimingAndSRS(state.wordStats, targetWord, {
    reactionMs,
    execMs,
    errors: wordErrors,
    mode: viaSwipe ? 'swipe' : 'tap',
    usedHelp: usedHelpForCurrentWord,
    masteryPreset: state.settings.masteryPreset,
  });

  if (srsResult) {
    sessionWordLogs.push({
      word: targetWord,
      reactionMs: srsResult.attempt.reactionMs,
      execMs: srsResult.attempt.execMs,
      totalMs: srsResult.attempt.totalMs,
      wpm: srsResult.attempt.wpm,
      execWpm: srsResult.attempt.execWpm,
      errors: wordErrors,
      usedHelp: usedHelpForCurrentWord,
      masteryOutcome: srsResult.masteryOutcome,
    });
    if (sessionWordLogs.length > 60) sessionWordLogs.shift();

    logAttemptTelemetry({
      type: 'word_complete',
      word: targetWord,
      stageId: currentStage.id,
      mode: viaSwipe ? 'swipe' : 'tap',
      reactionMs: srsResult.attempt.reactionMs,
      execMs: srsResult.attempt.execMs,
      totalMs: srsResult.attempt.totalMs,
      wpm: srsResult.attempt.wpm,
      execWpm: srsResult.attempt.execWpm,
      errors: wordErrors,
      usedHelp: usedHelpForCurrentWord,
      masteryOutcome: srsResult.masteryOutcome,
      slowReason: srsResult.slowReason,
      guidedReps: srsResult.record.guidedReps,
      unassistedFastReps: srsResult.record.unassistedFastReps,
    });
  }

  // Track recent words & SRS review cadence
  recentFlowWords.push(targetWord);
  if (recentFlowWords.length > 8) recentFlowWords.shift();
  if (item?.isSrsReview) {
    wordsSinceSrsReview = 0;
  } else {
    wordsSinceSrsReview += 1;
  }

  // Check if this word JUST graduated to full unassisted speed mastery!
  if (!wasMasteredBefore && srsResult?.isMastered && currentStage.mode === 'words') {
    const prevActiveSet = new Set(activePoolInfo.activeWords.map((w) => canonicalWordKey(w)));
    refreshActivePool();
    const newlyUnlocked = activePoolInfo.activeWords.find((w) => !prevActiveSet.has(canonicalWordKey(w)));

    // Cleanly trim future queued occurrences of the graduated word so new word enters quickly
    for (let i = lessonQueue.length - 1; i > wordIndex + 1; i--) {
      if (canonicalWordKey(lessonQueue[i].word) === targetKey && !lessonQueue[i].isSrsReview) {
        lessonQueue.splice(i, 1);
      }
    }

    sound.playSessionComplete();
    if (activePoolInfo.allStageMastered) {
      const doneName = (state.settings.uiLang === 'en' ? currentStage.titleEn : currentStage.titleDe).replace(/^Stufe \d+ · |^Stage \d+ · /, '');
      const nextWordStage = findNextUnmasteredWordStage(currentStage.id);
      if (nextWordStage) {
        // Seamlessly roll right into the next stage without interrupting endless flow!
        currentStage = nextWordStage;
        state.settings.lastStageId = nextWordStage.id;
        refreshActivePool();
        lessonQueue.splice(wordIndex + 1);
        const nextName = state.settings.uiLang === 'en' ? nextWordStage.titleEn : nextWordStage.titleDe;
        updateStageHeaderUI();
        showUnlockToast(t('toastStageAutoAdvance')(doneName, nextName), false);
      } else {
        showUnlockToast(t('toastStageComplete')(doneName), true);
      }
    } else if (newlyUnlocked) {
      showUnlockToast(t('toastUnlockedNew')(targetWord, newlyUnlocked), false);
    } else {
      showUnlockToast(t('toastWordMastered')(targetWord), false);
    }
  } else {
    sound.playWordSuccess();
  }

  // Smart in-session re-queueing for missed or too-slow words (never breaks flow!)
  let wasRequeuedNow = false;
  const canRequeue =
    state.settings.smartRequeue &&
    currentStage.mode !== 'sentences' &&
    currentStage.mode !== 'custom' &&
    srsResult?.shouldRequeueInSession;

  if (canRequeue) {
    const already = requeueCounts[targetKey] || 0;
    if (already < 3) {
      requeueCounts[targetKey] = already + 1;
      const insertAt = Math.min(lessonQueue.length, wordIndex + 1 + srsResult.requeueOffset);
      lessonQueue.splice(insertAt, 0, { word: targetWord, isRequeue: true, isSrsReview: false });
      wasRequeuedNow = true;
    }
  } else if (!hadError) {
    requeueCounts[targetKey] = 0;
  }

  if (srsResult) {
    renderLastWordTelemetry(targetWord, srsResult, wasRequeuedNow);
  }

  if (!hadError) {
    sessionStreak += 1;
  }
  state.totals.wordsCompleted += 1;
  wordsCompletedThisRun += 1;
  wordsSinceCheckpoint += 1;

  // Periodic silent checkpoint into history every 25 words (zero interruption!)
  if (wordsSinceCheckpoint >= 25) {
    wordsSinceCheckpoint = 0;
    const timing = computeSessionTimingAverages();
    const acc = sessionTotalUnits > 0 ? Math.round((sessionCorrectUnits / sessionTotalUnits) * 100) : 100;
    recordSession(state, {
      stageId: currentStage.id,
      wpm: timing.totalWpm,
      execWpm: timing.execWpm,
      acc,
      words: 25,
      mode: state.settings.inputMode,
      avgReactionMs: timing.avgReactionMs,
      avgExecMs: timing.avgExecMs,
      avgTotalMs: timing.avgTotalMs,
    });
  } else {
    saveState(state);
  }

  // Advance seamlessly — NEVER stop the user with a round-end popup!
  wordIndex += 1;
  typedBuffer = '';
  wordErrors = 0;
  showGuideForWord = false;
  usedHelpForCurrentWord = false;
  shiftActive = false;
  wordShownAt = performance.now();
  wordFirstInputAt = null;

  // Keep memory bounded while maintaining 8+ upcoming words in the rolling stream
  if (wordIndex > 40) {
    lessonQueue.splice(0, 20);
    wordIndex -= 20;
  }
  ensureRollingQueueBuffer();

  updateSRSQuickBadge();
  if (!viaSwipe && !umlautBarOpen) {
    renderSuggestionBarDefault();
  }
  renderPrompt();
  updateMetricsUI();
  updateKeyboardVisuals();
}

function showUnlockToast(message, offerNextStage = false) {
  if (unlockToastTimer) clearTimeout(unlockToastTimer);
  const curriculum = getActiveCurriculum();
  const idx = curriculum.findIndex((s) => s.id === currentStage.id);
  const hasNext = offerNextStage && idx >= 0 && idx + 1 < curriculum.length;

  el.unlockToast.innerHTML = `
    <span>${escapeHtml(message)}</span>
    ${hasNext ? `<button type="button" class="primary-btn" id="toastNextStageBtn" style="padding:4px 10px;font-size:12px;">${escapeHtml(t('toastNextStageBtn'))}</button>` : ''}
  `;
  el.unlockToast.classList.remove('hidden');

  if (hasNext) {
    document.getElementById('toastNextStageBtn')?.addEventListener('click', () => {
      el.unlockToast.classList.add('hidden');
      startStage(curriculum[idx + 1], { persistSelection: true });
    });
  }

  unlockToastTimer = setTimeout(() => {
    el.unlockToast.classList.add('hidden');
  }, hasNext ? 10000 : 4200);
}

function computeSessionTimingAverages() {
  if (sessionWordLogs.length === 0) {
    return { avgReactionMs: 0, avgExecMs: 0, avgTotalMs: 0, totalWpm: 0, execWpm: 0 };
  }
  let sumReact = 0;
  let sumExec = 0;
  let sumTotal = 0;
  let sumChars = 0;
  for (const log of sessionWordLogs) {
    // Cap distracted >3.5s pauses so one glance away doesn't tank session averages
    const r = Math.min(log.reactionMs, 3500);
    const ex = Math.min(log.execMs, 3500);
    sumReact += r;
    sumExec += ex;
    sumTotal += r + ex;
    sumChars += canonicalWordKey(log.word).length || log.word.length;
  }
  const n = sessionWordLogs.length;
  return {
    avgReactionMs: Math.round(sumReact / n),
    avgExecMs: Math.round(sumExec / n),
    avgTotalMs: Math.round(sumTotal / n),
    totalWpm: computeWpm(sumChars, sumTotal),
    execWpm: computeWpm(sumChars, sumExec),
  };
}

function finishSession() {
  const elapsedSec = Math.max(1, (performance.now() - (sessionStartTime || performance.now())) / 1000);
  const wpm = Math.round((sessionCorrectChars / 5) / (elapsedSec / 60));
  const acc = sessionTotalUnits > 0 ? Math.round((sessionCorrectUnits / sessionTotalUnits) * 100) : 100;
  const timing = computeSessionTimingAverages();

  recordSession(state, {
    stageId: currentStage.id,
    wpm,
    execWpm: timing.execWpm,
    acc,
    words: sessionWordLogs.length,
    mode: state.settings.inputMode,
    avgReactionMs: timing.avgReactionMs,
    avgExecMs: timing.avgExecMs,
    avgTotalMs: timing.avgTotalMs,
  });

  sound.playSessionComplete();
  updateMetricsUI();
  updateSRSQuickBadge();

  const starsCount = acc >= 96 && wpm >= 28 ? 3 : acc >= 90 && wpm >= 16 ? 2 : 1;
  el.summaryStars.textContent = '★'.repeat(starsCount) + '☆'.repeat(3 - starsCount);
  el.summarySubtitle.textContent = state.settings.uiLang === 'en' ? currentStage.titleEn : currentStage.titleDe;
  el.sumWpm.textContent = String(wpm);
  el.sumExecWpm.textContent = String(timing.execWpm);
  el.sumReaction.textContent = formatMs(timing.avgReactionMs);
  el.sumExec.textContent = formatMs(timing.avgExecMs);
  el.sumAcc.textContent = `${acc}%`;
  el.sumTime.textContent = `${Math.round(elapsedSec)}s`;

  // Biggest problem & slowest words from THIS session
  const perWordMap = new Map();
  for (const log of sessionWordLogs) {
    const k = canonicalWordKey(log.word);
    if (!perWordMap.has(k)) {
      perWordMap.set(k, { word: log.word, attempts: 0, errors: 0, sumReact: 0, sumExec: 0, sumTotal: 0 });
    }
    const agg = perWordMap.get(k);
    agg.attempts += 1;
    agg.errors += log.errors;
    agg.sumReact += log.reactionMs;
    agg.sumExec += log.execMs;
    agg.sumTotal += log.totalMs;
  }

  const rankedSessionWords = Array.from(perWordMap.values())
    .map((a) => {
      const avgReact = Math.round(a.sumReact / a.attempts);
      const avgExec = Math.round(a.sumExec / a.attempts);
      const avgTotal = Math.round(a.sumTotal / a.attempts);
      const wpmWord = computeWpm(canonicalWordKey(a.word).length || a.word.length, avgTotal);
      const severity = a.errors * 1200 + avgReact + avgExec;
      return { ...a, avgReact, avgExec, avgTotal, wpmWord, severity };
    })
    .sort((a, b) => b.severity - a.severity)
    .slice(0, 5);

  const hasSessionProblems = rankedSessionWords.some((w) => w.errors > 0 || w.avgReact > 850);
  if (rankedSessionWords.length > 0) {
    el.summaryProblemWordsWrap.classList.remove('hidden');
    el.summaryProblemWordsList.innerHTML = rankedSessionWords
      .map(
        (w) => `
        <div class="session-word-row">
          <span class="sw-name">${escapeHtml(w.word)}${w.errors > 0 ? ` <span class="status-pill problem">${w.errors}× ✕</span>` : ''}</span>
          <span class="sw-metrics">
            <span>${t('telemetryReact')}: <strong>${formatMs(w.avgReact)}</strong></span>
            <span>${t('telemetryExec')}: <strong>${formatMs(w.avgExec)}</strong></span>
            <span>${t('telemetryTotal')}: <strong>${formatMs(w.avgTotal)}</strong></span>
            <span><strong>${w.wpmWord} WPM</strong></span>
          </span>
        </div>`
      )
      .join('');
  } else {
    el.summaryProblemWordsWrap.classList.add('hidden');
  }

  el.summaryDrillProblemsBtn.classList.toggle('hidden', !hasSessionProblems && Object.keys(state.wordStats).length === 0);

  const weakSorted = Object.entries(sessionWeakKeys)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  if (weakSorted.length > 0) {
    el.summaryWeakWrap.classList.remove('hidden');
    el.summaryWeakTags.innerHTML = weakSorted
      .map(([k, n]) => `<span class="tag warn">${k.toUpperCase()} (${n}×)</span>`)
      .join('');
  } else {
    el.summaryWeakWrap.classList.add('hidden');
  }

  const curriculum = getActiveCurriculum();
  const idx = curriculum.findIndex((s) => s.id === currentStage.id);
  const totalBatches = getTotalBatchesForStage(currentStage);
  const isGatedStage = currentStage.mode === 'words' && currentSetWords.length > 0;
  const setEval = isGatedStage ? evaluateSetMastery(state.wordStats, currentSetWords) : null;
  const thresholds = getMasteryThresholds(state.settings.masteryPreset);

  if (setEval) {
    el.summaryGateBanner.classList.remove('hidden', 'locked', 'unlocked');
    el.summarySetChecklistWrap.classList.remove('hidden');

    if (setEval.allMastered) {
      el.summaryGateBanner.classList.add('unlocked');
      el.summaryGateBanner.textContent = t('gateUnlocked');

      // Persist unlocked progress for this stage
      const prevUnlocked = state.stageUnlockedBatch[currentStage.id] || 0;
      if (stageBatchIndex + 1 > prevUnlocked) {
        state.stageUnlockedBatch[currentStage.id] = stageBatchIndex + 1;
        saveState(state);
      }
    } else {
      el.summaryGateBanner.classList.add('locked');
      if (state.settings.guideMode === 'always') {
        el.summaryGateBanner.textContent = t('gateHelpAlwaysWarn');
      } else {
        el.summaryGateBanner.textContent = t('gateLocked')(
          setEval.remainingCount,
          setEval.totalCount,
          thresholds.minWpm,
          formatMs(thresholds.maxReactionMs)
        );
      }
    }

    el.summarySetChecklist.innerHTML = setEval.items
      .map((item) => {
        const statusText = item.mastered
          ? t('badgeMastered')
          : item.phase === 'unassisted'
            ? `${t('badgeBlindTest')(item.unassistedFastReps, REQUIRED_UNASSISTED_FAST_REPS)}${item.rec ? ` · Ø ${item.rec.avgWpm} WPM / ${formatMs(item.rec.avgReactionMs)}` : ''}`
            : `${t('badgeGuided')(item.guidedReps, REQUIRED_GUIDED_REPS)}`;
        const pillCls = item.mastered ? 'mastered' : item.phase === 'problem' ? 'problem' : item.phase === 'unassisted' ? 'review' : 'learning';
        return `
          <div class="set-check-row ${item.mastered ? 'done' : ''}">
            <span class="set-check-word">${escapeHtml(item.word)}</span>
            <span class="set-check-status"><span class="status-pill ${pillCls}">${escapeHtml(statusText)}</span></span>
          </div>`;
      })
      .join('');
  } else {
    el.summaryGateBanner.classList.add('hidden');
    el.summarySetChecklistWrap.classList.add('hidden');
  }

  // Gate "Next Set" and "Next Stage" strictly behind full unassisted speed mastery of the current set!
  const canAdvance = !setEval || setEval.allMastered;
  const hasNextSet = currentStage.mode === 'words' && totalBatches > 1 && stageBatchIndex + 1 < totalBatches;

  el.summaryNextSetBtn.classList.toggle('hidden', !canAdvance || !hasNextSet);
  el.summaryNextBtn.classList.toggle('hidden', !canAdvance || hasNextSet || idx < 0 || idx >= curriculum.length - 1);

  if (setEval && !setEval.allMastered) {
    el.summaryRepeatBtn.textContent = t('continueUnmastered');
    el.summaryRepeatBtn.className = 'primary-btn';
  } else {
    el.summaryRepeatBtn.textContent = t('repeatStage');
    el.summaryRepeatBtn.className = 'ghost-btn';
  }

  openModal('summaryModal');
}

function getTotalBatchesForStage(stage) {
  if (!stage?.words?.length || stage.mode !== 'words') return 1;
  return Math.max(1, Math.ceil(stage.words.length / Math.max(1, state.settings.wordCount)));
}

/* ---------- Rendering UI ---------- */
function shakeActiveWord() {
  el.activeWordDisplay.classList.remove('shake');
  void el.activeWordDisplay.offsetWidth;
  el.activeWordDisplay.classList.add('shake');
}

function renderLastWordTelemetry(word, srsResult, wasRequeued) {
  const { attempt, record, thresholds, maxReactionMs, maxExecMs, slowReason, masteryOutcome } = srsResult;
  const targetReact = maxReactionMs || thresholds.maxReactionMs;
  const reactClass = attempt.reactionMs <= targetReact ? 't-good' : attempt.reactionMs <= targetReact * 1.25 ? 't-mid' : 't-slow';
  const execClass = attempt.execMs <= maxExecMs ? 't-good' : attempt.execMs <= maxExecMs * 1.3 ? 't-mid' : 't-slow';

  let masteryTag = '';
  if (masteryOutcome === 'passed_unassisted') {
    masteryTag = `<span class="status-pill mastered">${escapeHtml(t('telemetryPassedFast')(Math.min(record.unassistedFastReps, REQUIRED_UNASSISTED_FAST_REPS), REQUIRED_UNASSISTED_FAST_REPS))}</span>`;
  } else if (masteryOutcome === 'too_slow') {
    const msg =
      slowReason === 'reaction'
        ? t('telemetryTooSlowReact')(formatMs(attempt.reactionMs), formatMs(targetReact))
        : slowReason === 'exec'
          ? t('telemetryTooSlowExec')(formatMs(attempt.execMs), formatMs(maxExecMs))
          : t('telemetryTooSlowBoth')(formatMs(targetReact), formatMs(maxExecMs));
    masteryTag = `<span class="status-pill due">${escapeHtml(msg)}</span>`;
  } else if (masteryOutcome === 'ready_no_help') {
    masteryTag = `<span class="status-pill learning">${escapeHtml(t('telemetryReadyBlind')(REQUIRED_UNASSISTED_FAST_REPS))}</span>`;
  }

  el.lastWordTelemetry.classList.remove('is-empty', 'hidden');
  el.lastWordTelemetry.innerHTML = `
    <span class="t-word">„${escapeHtml(word)}“</span>
    <span>${t('telemetryReact')}: <span class="t-val ${reactClass}">${formatMs(attempt.reactionMs)}</span></span>
    <span>→ ${t('telemetryExec')}: <span class="t-val ${execClass}">${formatMs(attempt.execMs)}</span></span>
    <span>· ${t('telemetryTotal')}: <span class="t-val">${formatMs(attempt.totalMs)}</span></span>
    <span>· <span class="t-val">${attempt.wpm} WPM</span> (${t('telemetryActive')} <span class="t-val accent-cyan">${attempt.execWpm}</span>)</span>
    ${masteryTag}
    ${wasRequeued ? `<span class="t-requeued">${escapeHtml(t('telemetryRequeued'))}</span>` : ''}
  `;
}

function renderSetMasteryStrip() {
  let stripWords = [];
  if (currentStage.mode === 'words') {
    stripWords = activePoolInfo.activeWords;
  } else if (currentStage.mode === 'adaptive') {
    stripWords = Object.values(state.wordStats || {})
      .filter((r) => r.attempts > 0 && (!isWordMastered(r) || r.masteryState === 'problem'))
      .sort((a, b) => b.problemScore - a.problemScore)
      .slice(0, state.settings.wordCount || 5)
      .map((r) => r.word);
  }

  if (stripWords.length === 0) {
    el.setMasteryStrip.classList.add('hidden');
    return;
  }

  const activeKey = canonicalWordKey(currentWord());

  el.setMasteryStrip.classList.remove('hidden');
  el.setMasteryStrip.innerHTML = stripWords
    .map((raw) => {
      const k = canonicalWordKey(raw);
      const rec = state.wordStats[k] || null;
      const guided = rec?.guidedReps || 0;
      const fast = rec?.unassistedFastReps || 0;
      const mastered = isWordMastered(rec);
      const isActive = k === activeKey;

      let phase = 'guided';
      let countLabel = `${guided}/${REQUIRED_GUIDED_REPS} 👁`;
      let pct = Math.round((Math.min(guided, REQUIRED_GUIDED_REPS) / REQUIRED_GUIDED_REPS) * 100);

      if (mastered) {
        phase = 'mastered';
        countLabel = '✓';
        pct = 100;
      } else if (guided >= REQUIRED_GUIDED_REPS) {
        phase = 'unassisted';
        countLabel = `${fast}/${REQUIRED_UNASSISTED_FAST_REPS} ⚡`;
        pct = Math.round((Math.min(fast, REQUIRED_UNASSISTED_FAST_REPS) / REQUIRED_UNASSISTED_FAST_REPS) * 100);
      } else if (rec?.masteryState === 'problem') {
        phase = 'problem';
      }

      return `
        <span class="sm-pill phase-${phase} ${isActive ? 'is-active' : ''}">
          <span class="sm-pill-top">
            <span class="sm-word">${escapeHtml(raw)}</span>
            <span class="sm-count">${countLabel}</span>
          </span>
          <span class="sm-bar"><span class="sm-bar-fill" style="width:${pct}%"></span></span>
        </span>`;
    })
    .join('');
}

function renderPrompt() {
  const start = Math.max(0, wordIndex - 2);
  const end = Math.min(lessonQueue.length, wordIndex + 6);
  const ribbonHtml = [];
  for (let i = start; i < end; i++) {
    const cls = i < wordIndex ? 'done' : i === wordIndex ? 'current' : 'upcoming';
    const repMark = lessonQueue[i].isRequeue ? '↻ ' : '';
    ribbonHtml.push(`<span class="ribbon-word ${cls}">${repMark}${escapeHtml(lessonQueue[i].word)}</span>`);
  }
  el.wordRibbon.innerHTML = ribbonHtml.join('');

  renderSetMasteryStrip();

  // Word SRS / 2-Phase Mastery badge
  const item = currentItem();
  const target = item?.word || '';
  const rec = state.wordStats[canonicalWordKey(target)];
  const guidedReps = rec?.guidedReps || 0;
  const unassistedReps = rec?.unassistedFastReps || 0;
  const guideOnNow = shouldShowGuide();

  el.wordMetaBadge.className = 'word-meta-badge';
  if (item?.isSrsReview) {
    el.wordMetaBadge.textContent = t('badgeSrsReview');
    el.wordMetaBadge.classList.add('due');
  } else if (rec && unassistedReps >= REQUIRED_UNASSISTED_FAST_REPS) {
    el.wordMetaBadge.textContent = t('badgeMastered');
    el.wordMetaBadge.classList.add('mastered');
  } else if (!guideOnNow && state.settings.guideMode !== 'always') {
    const prefix = item?.isRequeue ? '↻ ' : '';
    el.wordMetaBadge.textContent = `${prefix}${t('badgeBlindTest')(unassistedReps, REQUIRED_UNASSISTED_FAST_REPS)}`;
    el.wordMetaBadge.classList.add(item?.isRequeue ? 'requeue' : 'blind-test');
  } else if (item?.isRequeue) {
    el.wordMetaBadge.textContent = `↻ ${t('badgeGuided')(guidedReps, REQUIRED_GUIDED_REPS)}`;
    el.wordMetaBadge.classList.add('requeue');
  } else if (rec && rec.masteryState === 'problem') {
    el.wordMetaBadge.textContent = `${t('badgeProblem')} · ${t('badgeGuided')(guidedReps, REQUIRED_GUIDED_REPS)}`;
    el.wordMetaBadge.classList.add('problem');
  } else if (currentStage.mode === 'words' || currentStage.mode === 'adaptive') {
    el.wordMetaBadge.textContent = t('badgeGuided')(guidedReps, REQUIRED_GUIDED_REPS);
  } else {
    el.wordMetaBadge.classList.add('hidden');
  }

  // Active word characters + prominent next-word look-ahead (so your eyes pre-aim before finishing!)
  const charHtml = [];
  for (let i = 0; i < target.length; i++) {
    const cls = i < typedBuffer.length ? 'typed' : i === typedBuffer.length ? 'current' : 'pending';
    charHtml.push(`<span class="char-span ${cls}">${escapeHtml(target[i])}</span>`);
  }
  el.activeWordDisplay.innerHTML = charHtml.join('');

  const nextQueued = lessonQueue[wordIndex + 1]?.word || '';
  if (el.nextWordLookahead) {
    el.nextWordLookahead.innerHTML = nextQueued
      ? `<span class="nwl-arrow" aria-hidden="true">→</span><span>${escapeHtml(nextQueued)}</span>`
      : '';
  }

  // Contextual hint — stays visible for ALL 10 guided reps (matching visual help!)
  const nextChar = target[typedBuffer.length] || '';
  let hintHtml = '';
  if (nextChar && /^[!?.,]$/.test(nextChar) && typedBuffer.length > 0) {
    hintHtml = t('punctHint')(nextChar);
  } else if (guideOnNow) {
    if (nextChar && isDiacriticChar(nextChar)) {
      const base = foldDiacritic(nextChar);
      hintHtml = t('umlautHint')(nextChar, base);
    } else if (nextChar && nextChar !== nextChar.toLowerCase() && nextChar === nextChar.toUpperCase() && state.settings.inputMode === 'tap') {
      hintHtml = t('shiftHint');
    } else if (target.length >= 2) {
      const seq = getWordKeySequence(target)
        .map((s) => s.keyId)
        .filter((ch, i, arr) => i === 0 || arr[i - 1] !== ch)
        .join(' → ');
      if (seq) {
        hintHtml = `${t('swipePathHint')(`<code>${escapeHtml(seq)}</code>`)}`;
      }
    }
  }
  el.activeWordHint.innerHTML = hintHtml;
}

function renderSuggestionBarDefault() {
  if (umlautBarOpen) {
    const special = getLangSpecialKeys(state.settings.practiceLang || 'de');
    const chars = special.quickBar.map((c) => (shiftActive && c !== 'ß' ? c.toUpperCase() : c));
    el.suggestionContent.innerHTML = chars
      .map((c) => `<button type="button" class="cand-chip umlaut-btn" data-umlaut="${escapeHtml(c)}">${escapeHtml(c)}</button>`)
      .join('');
    el.suggestionContent.querySelectorAll('.umlaut-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        handleCharacterInput(btn.dataset.umlaut, charToKeyId(btn.dataset.umlaut));
      });
    });
    return;
  }

  const key =
    state.settings.inputMode === 'swipe'
      ? 'swipeOnlyHint'
      : state.settings.inputMode === 'tap'
        ? 'tapOnlyHint'
        : 'swipeOrTapHint';
  el.suggestionContent.innerHTML = `<span class="suggestion-placeholder">${escapeHtml(t(key))}</span>`;
}

function renderSwipeCandidates(candidates, targetCore, isMatch, missedGot = null) {
  if (umlautBarOpen) return;

  if (isMatch) {
    const chips = [
      `<span class="cand-chip matched">✓ ${escapeHtml(targetCore)}</span>`,
      ...candidates
        .filter((c) => c.word !== targetCore.toLowerCase())
        .slice(0, 2)
        .map((c) => `<span class="cand-chip">${escapeHtml(c.word)}</span>`),
    ];
    el.suggestionContent.innerHTML = chips.join('');
  } else {
    const parts = [];
    if (missedGot) {
      parts.push(`<span class="feedback-badge miss">${escapeHtml(t('decodedMiss')(missedGot, targetCore))}</span>`);
    }
    const targetLower = targetCore.toLowerCase();
    for (const c of candidates.slice(0, 3)) {
      const isTarget = c.word === targetLower;
      parts.push(
        `<button type="button" class="cand-chip ${isTarget ? 'top' : ''}" data-pick="${escapeHtml(c.word)}">${escapeHtml(c.word)}</button>`
      );
    }
    el.suggestionContent.innerHTML = parts.join('');
    el.suggestionContent.querySelectorAll('[data-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.pick === targetLower) {
          completeCurrentWord(true);
        }
      });
    });
  }
}

function updateMetricsUI() {
  if (currentStage.mode === 'words' && activePoolInfo.totalStageWords > 0) {
    el.statProgress.textContent = `${activePoolInfo.masteredCount} / ${activePoolInfo.totalStageWords}`;
    // Smooth fractional progress across guided (10) + unassisted fast (8) steps for every word in stage
    const maxStepPerWord = REQUIRED_GUIDED_REPS + REQUIRED_UNASSISTED_FAST_REPS;
    let earnedSteps = 0;
    for (const raw of currentStage.words || []) {
      const rec = state.wordStats[canonicalWordKey(raw)];
      if (!rec) continue;
      if (isWordMastered(rec)) {
        earnedSteps += maxStepPerWord;
      } else {
        earnedSteps += Math.min(REQUIRED_GUIDED_REPS, rec.guidedReps || 0) + Math.min(REQUIRED_UNASSISTED_FAST_REPS, rec.unassistedFastReps || 0);
      }
    }
    const pct = Math.min(100, Math.round((earnedSteps / (activePoolInfo.totalStageWords * maxStepPerWord)) * 100));
    el.progressFill.style.width = `${pct}%`;
  } else {
    el.statProgress.textContent = `${wordsCompletedThisRun}`;
    el.progressFill.style.width = `${Math.min(100, (wordsCompletedThisRun % 25) * 4)}%`;
  }

  el.statStreak.textContent = String(sessionStreak);

  const acc = sessionTotalUnits > 0 ? Math.round((sessionCorrectUnits / sessionTotalUnits) * 100) : 100;
  el.statAcc.textContent = `${acc}%`;

  const timing = computeSessionTimingAverages();
  el.statWpm.textContent = String(timing.totalWpm);
  el.statExecWpm.textContent = String(timing.execWpm);
  el.statReaction.textContent = formatMs(timing.avgReactionMs);
  el.statExec.textContent = formatMs(timing.avgExecMs);
}

function updateSRSQuickBadge() {
  const summary = getSRSSummary(state.wordStats);
  const urgent = summary.problemCount + summary.dueCount;
  if (urgent > 0) {
    el.srsQuickBtn.classList.remove('hidden');
    el.srsQuickLabel.textContent = `SRS · ${urgent}`;
  } else {
    el.srsQuickBtn.classList.add('hidden');
  }
}

/* ---------- Endless Flow Lifecycle ---------- */
function getAllMasteredWordsAcrossStages() {
  return Object.values(state.wordStats || {})
    .filter((r) => isWordMastered(r))
    .map((r) => r.word);
}

function findNextUnmasteredWordStage(afterStageId = null) {
  const wordStages = getActiveCurriculum().filter((s) => s.mode === 'words');
  let startIdx = 0;
  if (afterStageId) {
    const idx = wordStages.findIndex((s) => s.id === afterStageId);
    if (idx >= 0) startIdx = idx + 1;
  }
  for (let i = startIdx; i < wordStages.length; i++) {
    const info = getActiveWorkingPool(state.wordStats, wordStages[i].words, state.settings.wordCount);
    if (!info.allStageMastered) return wordStages[i];
  }
  return null;
}

function resolveInitialStage() {
  const curriculum = getActiveCurriculum();
  const saved = state.settings.lastStageId
    ? curriculum.find((s) => s.id === state.settings.lastStageId)
    : null;
  const candidate = saved || curriculum[0];
  if (candidate.mode === 'words') {
    const info = getActiveWorkingPool(state.wordStats, candidate.words, state.settings.wordCount);
    if (info.allStageMastered) {
      const next = findNextUnmasteredWordStage(candidate.id) || findNextUnmasteredWordStage(null);
      if (next) return { stage: next, autoAdvancedFrom: candidate };
    }
  }
  return { stage: candidate, autoAdvancedFrom: null };
}

function refreshActivePool() {
  if (currentStage.mode === 'words') {
    activePoolInfo = getActiveWorkingPool(state.wordStats, currentStage.words, state.settings.wordCount);
  } else {
    activePoolInfo = { activeWords: [], masteredCount: 0, totalStageWords: 0, allStageMastered: false, masteredWords: [] };
  }
}

function ensureRollingQueueBuffer(minAhead = 10) {
  while (lessonQueue.length - wordIndex < minAhead) {
    const lastQueued = lessonQueue[lessonQueue.length - 1]?.word || null;

    if (currentStage.mode === 'words') {
      // Review pool includes ALL mastered words across earlier stages too so Stage 1 words stay sharp!
      const globalMastered = getAllMasteredWordsAcrossStages();
      const next = pickNextFlowWord(state.wordStats, activePoolInfo.activeWords, globalMastered, {
        lastWord: lastQueued,
        recentWords: recentFlowWords,
        wordsSinceSrsReview,
      });
      if (!next) break;
      lessonQueue.push(next);
      decoder.ensureWords([next.word]);
    } else if (currentStage.mode === 'adaptive') {
      const batch = generateLessonItems(currentStage, {
        count: 10,
        weakKeys: state.keyStats,
        weakWords: state.weakWords,
        wordStats: state.wordStats,
        focusProblemsOnly: focusProblemsOnlyMode,
      });
      decoder.ensureWords(batch);
      for (const w of batch) {
        if (lessonQueue[lessonQueue.length - 1]?.word !== w || batch.length === 1) {
          lessonQueue.push({ word: w, isRequeue: false, isSrsReview: true });
        }
      }
    } else if (currentStage.mode === 'sentences') {
      const batch = generateLessonItems(currentStage, { count: 4 });
      decoder.ensureWords(batch);
      for (const w of batch) {
        lessonQueue.push({ word: w, isRequeue: false, isSrsReview: false });
      }
    } else {
      const batch = generateLessonItems(currentStage, { customText: state.settings.customText });
      decoder.ensureWords(batch);
      for (const w of batch) {
        lessonQueue.push({ word: w, isRequeue: false, isSrsReview: false });
      }
    }
  }
}

function startStage(stage, opts = {}) {
  currentStage = stage;
  focusProblemsOnlyMode = Boolean(opts.focusProblemsOnly);
  if (opts.persistSelection) {
    state.settings.lastStageId = stage.id;
    saveState(state);
  }
  refreshActivePool();

  lessonQueue = [];
  wordIndex = 0;
  wordsCompletedThisRun = 0;
  wordsSinceSrsReview = 0;
  wordsSinceCheckpoint = 0;
  recentFlowWords = [];
  typedBuffer = '';
  wordErrors = 0;
  showGuideForWord = false;
  usedHelpForCurrentWord = false;
  shiftActive = false;
  requeueCounts = {};
  sessionStartTime = null;
  sessionCorrectUnits = 0;
  sessionTotalUnits = 0;
  sessionCorrectChars = 0;
  sessionStreak = 0;
  lastActionTimestamp = null;
  sessionWeakKeys = {};
  sessionWordLogs = [];
  wordShownAt = performance.now();
  wordFirstInputAt = null;

  // Seed initial active pool words cleanly in order for immediate familiarity, then continue endless flow
  if (stage.mode === 'words' && activePoolInfo.activeWords.length > 0) {
    for (const w of activePoolInfo.activeWords) {
      lessonQueue.push({ word: w, isRequeue: false, isSrsReview: false });
    }
    decoder.ensureWords(activePoolInfo.activeWords);
  }
  ensureRollingQueueBuffer(12);

  el.unlockToast.classList.add('hidden');
  el.lastWordTelemetry.classList.add('is-empty');
  el.lastWordTelemetry.innerHTML = '&nbsp;';
  updateStageHeaderUI();
  updateSRSQuickBadge();
  renderSuggestionBarDefault();
  renderPrompt();
  updateMetricsUI();
  updateKeyboardVisuals();
}

function updateStageHeaderUI() {
  const isEn = state.settings.uiLang === 'en';
  el.stageBadge.textContent = String(currentStage.tier);
  const baseTitle = (isEn ? currentStage.titleEn : currentStage.titleDe).replace(/^Stufe \d+ · |^Stage \d+ · /, '');
  el.stageTitleLabel.textContent = baseTitle;
  el.stageTipText.textContent = isEn ? currentStage.tipEn : currentStage.tipDe;
}

/* ---------- Modals: Stage Picker, 3-Tab Analytics/SRS, Settings ---------- */
function openModal(id) {
  document.getElementById(id)?.classList.remove('hidden');
}

function closeModal(id) {
  document.getElementById(id)?.classList.add('hidden');
}

function renderStageModal() {
  const isEn = state.settings.uiLang === 'en';
  el.stageList.innerHTML = '';

  for (const stage of getActiveCurriculum()) {
    const prog = state.stageProgress[stage.id];
    const poolInfo = stage.mode === 'words'
      ? getActiveWorkingPool(state.wordStats, stage.words, state.settings.wordCount)
      : null;

    let stars = prog ? '★'.repeat(prog.stars) + '☆'.repeat(3 - prog.stars) : '☆☆☆';
    let bestMeta = prog
      ? `${prog.bestWpm} WPM · ${prog.bestAcc}%`
      : isEn ? 'Not started' : 'Noch offen';

    if (poolInfo) {
      if (poolInfo.allStageMastered) {
        stars = '★★★';
        bestMeta = `✓ ${poolInfo.masteredCount}/${poolInfo.totalStageWords}`;
      } else if (poolInfo.masteredCount > 0) {
        bestMeta = `${poolInfo.masteredCount}/${poolInfo.totalStageWords} ${isEn ? 'mastered' : 'gemeistert'}`;
      }
    }

    const card = document.createElement('button');
    card.type = 'button';
    card.className = `stage-card ${stage.id === currentStage.id ? 'active' : ''}`;
    card.innerHTML = `
      <div class="stage-card-top">
        <span class="stage-card-title">${escapeHtml(isEn ? stage.titleEn : stage.titleDe)}</span>
        <span class="stage-card-stars">${stars}</span>
      </div>
      <div class="stage-card-sub">${escapeHtml(isEn ? stage.subtitleEn : stage.subtitleDe)}</div>
      <div class="stage-card-meta">
        <span>${stage.words?.slice(0, 5).join(', ') || (stage.mode === 'sentences' ? 'Sätze & Satzzeichen' : 'Freitext')}</span>
        <span>${bestMeta}</span>
      </div>
    `;
    card.addEventListener('click', () => {
      if (stage.mode === 'custom') {
        el.customTextPanel.classList.remove('hidden');
        el.customTextInput.value = state.settings.customText;
        el.customTextInput.focus();
      } else {
        el.customTextPanel.classList.add('hidden');
        startStage(stage, { persistSelection: true });
        closeModal('stageModal');
      }
    });
    el.stageList.appendChild(card);
  }

  el.customTextPanel.classList.toggle('hidden', currentStage.mode !== 'custom');
  el.customTextInput.value = state.settings.customText;
}

function switchAnalyticsTab(tabName) {
  activeStatsTab = tabName;
  el.tabButtons.forEach((btn) => btn.classList.toggle('active', btn.dataset.tab === tabName));
  el.tabPanelWords.classList.toggle('hidden', tabName !== 'words');
  el.tabPanelKeys.classList.toggle('hidden', tabName !== 'keys');
  el.tabPanelHistory.classList.toggle('hidden', tabName !== 'history');
}

function renderAnalyticsModal() {
  switchAnalyticsTab(activeStatsTab);
  updateSyncBadge();
  renderWordsSRSTab();
  renderKeysHeatmapTab();
  renderHistoryTab();
}

function updateSyncBadge() {
  if (!el.syncStatusBadge) return;
  const info = getSyncStatus();
  el.syncStatusBadge.className = `sync-badge sync-${info.status}`;
  if (info.status === 'synced') {
    el.syncStatusBadge.textContent = state.settings.uiLang === 'en' ? '✓ Synced to home.mare.nz' : '✓ Synchronisiert';
  } else if (info.status === 'syncing') {
    el.syncStatusBadge.textContent = state.settings.uiLang === 'en' ? '↻ Syncing…' : '↻ Synchronisiere…';
  } else if (info.status === 'local') {
    el.syncStatusBadge.textContent = state.settings.uiLang === 'en' ? '✓ Saved locally' : '✓ Lokal gespeichert';
  } else if (info.status === 'offline') {
    el.syncStatusBadge.textContent = 'Offline (lokal)';
  } else {
    el.syncStatusBadge.textContent = '';
  }
}

function renderWordsSRSTab() {
  const now = Date.now();
  const srs = getSRSSummary(state.wordStats, now);

  el.srsSummaryRow.innerHTML = `
    <div class="stat-tile"><span class="stat-tile-val">${srs.overallTotalWpm}</span><span class="stat-tile-lbl">${t('statTotalWpm')}</span></div>
    <div class="stat-tile"><span class="stat-tile-val accent-cyan">${srs.overallExecWpm}</span><span class="stat-tile-lbl">${t('statActiveWpm')}</span></div>
    <div class="stat-tile"><span class="stat-tile-val">${formatMs(srs.overallAvgReactionMs)}</span><span class="stat-tile-lbl">${t('statAvgReact')}</span></div>
    <div class="stat-tile"><span class="stat-tile-val">${formatMs(srs.overallAvgExecMs)}</span><span class="stat-tile-lbl">${t('statAvgExec')}</span></div>
    <div class="stat-tile"><span class="stat-tile-val" style="color:var(--danger)">${srs.problemCount}</span><span class="stat-tile-lbl">${t('statProblems')}</span></div>
    <div class="stat-tile"><span class="stat-tile-val accent-amber">${srs.dueCount}</span><span class="stat-tile-lbl">${t('statDueSrs')}</span></div>
  `;

  let rows = Object.values(state.wordStats || {}).filter((r) => r.attempts > 0);

  // Filter
  if (activeWordFilter === 'problem') {
    rows = rows.filter((r) => r.masteryState === 'problem');
  } else if (activeWordFilter === 'due') {
    rows = rows.filter((r) => r.dueAt > 0 && r.dueAt <= now);
  } else if (activeWordFilter === 'mastered') {
    rows = rows.filter((r) => r.masteryState === 'mastered');
  }

  // Sort
  const sorters = {
    problem: (a, b) => b.problemScore - a.problemScore,
    reaction: (a, b) => b.avgReactionMs - a.avgReactionMs,
    exec: (a, b) => b.avgExecMs - a.avgExecMs,
    total: (a, b) => b.avgTotalMs - a.avgTotalMs,
    wpmAsc: (a, b) => a.avgWpm - b.avgWpm,
    wpmDesc: (a, b) => b.avgWpm - a.avgWpm,
    errors: (a, b) => (b.misses / b.attempts) - (a.misses / a.attempts) || b.misses - a.misses,
    due: (a, b) => (a.dueAt || Infinity) - (b.dueAt || Infinity),
  };
  rows.sort(sorters[activeWordSort] || sorters.problem);

  if (rows.length === 0) {
    const msg = Object.keys(state.wordStats || {}).length === 0 ? t('noneYet') : t('noFilterMatch');
    el.wordStatsBody.innerHTML = `<tr><td colspan="8" class="empty-table-cell">${escapeHtml(msg)}</td></tr>`;
    return;
  }

  const statusLabels = t('statusLabels');
  const lang = state.settings.uiLang;

  el.wordStatsBody.innerHTML = rows
    .map((r) => {
      const acc = Math.round((r.correct / r.attempts) * 100);
      const isDue = r.dueAt > 0 && r.dueAt <= now;
      const badgeKey = r.masteryState === 'problem' ? 'problem' : isDue ? 'due' : r.masteryState;
      const badgeLabel = statusLabels[badgeKey] || badgeKey;
      const recentAvg = getRecentTimingAverages(r);
      const dispReact = recentAvg.recentReactionMs || r.avgReactionMs;
      const dispExec = recentAvg.recentExecMs || r.avgExecMs;
      const dispTotal = recentAvg.recentTotalMs || r.avgTotalMs;
      const dispWpm = computeWpm(r.word.length, dispTotal);
      const dispExecWpm = computeWpm(r.word.length, dispExec);
      const bestReact = r.bestReactionMs ? `Best ${formatMs(r.bestReactionMs)}` : '';
      const bestExec = r.bestExecMs ? `Best ${formatMs(r.bestExecMs)}` : '';

      return `
        <tr>
          <td class="word-cell">${escapeHtml(r.word)}</td>
          <td><span class="status-pill ${badgeKey}">${escapeHtml(badgeLabel)}</span></td>
          <td><strong>${acc}%</strong><span class="sub-val">${r.attempts}× (${r.misses} ✕)</span></td>
          <td><strong>${formatMs(dispReact)}</strong>${bestReact ? `<span class="sub-val">${bestReact}</span>` : ''}</td>
          <td><strong>${formatMs(dispExec)}</strong>${bestExec ? `<span class="sub-val">${bestExec}</span>` : ''}</td>
          <td><strong>${formatMs(dispTotal)}</strong></td>
          <td><strong>${dispWpm}</strong> / <span class="accent-cyan">${dispExecWpm}</span><span class="sub-val">Best ${r.bestWpm || dispWpm}</span></td>
          <td>${escapeHtml(formatDueLabel(r.dueAt, lang, now))}</td>
        </tr>`;
    })
    .join('');
}

function renderKeysHeatmapTab() {
  el.totalsSummary.innerHTML = `
    <div class="stat-tile"><span class="stat-tile-val">${state.totals.wordsCompleted}</span><span class="stat-tile-lbl">${t('statWords')}</span></div>
    <div class="stat-tile"><span class="stat-tile-val">${state.totals.sessionsCompleted}</span><span class="stat-tile-lbl">${t('statSessions')}</span></div>
    <div class="stat-tile"><span class="stat-tile-val">${state.totals.swipesCompleted}</span><span class="stat-tile-lbl">${t('statSwipes')}</span></div>
    <div class="stat-tile"><span class="stat-tile-val">${state.totals.streakDays}</span><span class="stat-tile-lbl">${t('statStreakDays')}</span></div>
  `;

  el.heatmapGrid.innerHTML = '';
  for (const key of KASROZ_KEYS) {
    const cell = document.createElement('div');
    cell.className = `hm-cell ${key.type !== 'letter' ? 'func' : ''}`;
    cell.style.gridColumn = `${key.col + 1} / span ${key.colSpan}`;
    cell.style.gridRow = `${key.row + 1} / span ${key.rowSpan}`;

    let sub = '';
    if (key.type === 'letter') {
      const stat = state.keyStats[key.id];
      const mastery = getKeyMastery(state, key.id);
      if (mastery !== null && stat) {
        const accPct = Math.round((stat.correct / stat.attempts) * 100);
        sub = `${accPct}%`;
        if (mastery < 0.55) cell.classList.add('lvl-weak');
        else if (mastery < 0.8) cell.classList.add('lvl-learning');
        else cell.classList.add('lvl-mastered');
      }
    }

    cell.innerHTML = `<span>${escapeHtml(key.label)}</span>${sub ? `<span class="hm-sub">${sub}</span>` : ''}`;
    el.heatmapGrid.appendChild(cell);
  }

  const weakKeys = Object.entries(state.keyStats)
    .filter(([k, s]) => KEY_MAP.get(k)?.type === 'letter' && s.attempts >= 3)
    .map(([k, s]) => ({
      key: k,
      acc: Math.round((s.correct / s.attempts) * 100),
      avgMs: s.avgMs || 0,
      mastery: getKeyMastery(state, k) ?? 1,
    }))
    .sort((a, b) => a.mastery - b.mastery)
    .slice(0, 6);

  el.weakKeysList.innerHTML =
    weakKeys.length > 0
      ? weakKeys
          .map((w) => `<span class="tag ${w.mastery < 0.65 ? 'warn' : ''}">${w.key.toUpperCase()} · ${w.acc}%${w.avgMs ? ` · ${w.avgMs}ms` : ''}</span>`)
          .join('')
      : `<span class="modal-sub">${t('noneYet')}</span>`;

  const problemWords = Object.values(state.wordStats || {})
    .filter((r) => r.attempts > 0)
    .sort((a, b) => b.problemScore - a.problemScore)
    .slice(0, 8);

  el.weakWordsList.innerHTML =
    problemWords.length > 0
      ? problemWords
          .map((r) => `<span class="tag ${r.masteryState === 'problem' ? 'warn' : ''}">${escapeHtml(r.word)} · ${formatMs(r.avgTotalMs)}</span>`)
          .join('')
      : `<span class="modal-sub">${t('noneYet')}</span>`;
}

function renderHistoryTab() {
  const hist = [...(state.history || [])].reverse();
  if (hist.length === 0) {
    el.historyBody.innerHTML = `<tr><td colspan="6" class="empty-table-cell">${escapeHtml(t('noneYet'))}</td></tr>`;
    return;
  }

  const isEn = state.settings.uiLang === 'en';
  const curriculum = getActiveCurriculum();
  el.historyBody.innerHTML = hist
    .map((h) => {
      const stage = curriculum.find((s) => s.id === h.stageId);
      const stageName = stage ? (isEn ? stage.titleEn : stage.titleDe).replace(/^Stufe \d+ · |^Stage \d+ · /, '') : h.stageId;
      return `
        <tr>
          <td>${escapeHtml(h.date)}</td>
          <td>${escapeHtml(stageName)}</td>
          <td><strong>${h.wpm}</strong> / <span class="accent-cyan">${h.execWpm || h.wpm}</span></td>
          <td>${formatMs(h.avgReactionMs)}</td>
          <td>${formatMs(h.avgExecMs)}</td>
          <td><strong>${h.acc}%</strong></td>
        </tr>`;
    })
    .join('');
}

/* ---------- Settings & i18n Application ---------- */
function applySettingsToUI() {
  const s = state.settings;
  document.documentElement.dataset.theme = s.theme;
  document.documentElement.lang = s.uiLang;
  el.langBtn.textContent = s.uiLang.toUpperCase();
  if (el.practiceLangSelect) {
    el.practiceLangSelect.value = s.practiceLang || 'de';
  }

  sound.setEnabled(s.soundEnabled);

  el.modeButtons.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === s.inputMode);
  });

  const gLabels = t('guideLabels');
  el.guideToggleLabel.textContent = gLabels[s.guideMode] || gLabels.auto;
  el.guideToggleBtn.classList.toggle('guide-off', s.guideMode === 'off');
  el.setSizeLabel.textContent = `Pool: ${s.wordCount}`;

  el.keyboardFrame.classList.remove('size-compact', 'size-phone', 'size-wide', 'align-left', 'align-center', 'align-right');
  el.keyboardFrame.classList.add(`size-${s.keyboardSize}`, `align-${s.oneHandAlign}`);

  el.settingSmartRequeue.checked = Boolean(s.smartRequeue);
  el.settingMasteryPreset.value = s.masteryPreset || 'standard';
  el.settingGuideMode.value = s.guideMode;
  el.settingWordCount.value = String(s.wordCount);
  el.settingUmlautTap.value = s.umlautTapMode;
  el.settingKbSize.value = s.keyboardSize;
  el.settingAlign.value = s.oneHandAlign;
  el.settingBlindMode.checked = Boolean(s.blindMode);
  el.settingSound.checked = Boolean(s.soundEnabled);
  el.settingTheme.value = s.theme;

  document.querySelectorAll('[data-i18n]').forEach((node) => {
    const key = node.getAttribute('data-i18n');
    const val = t(key);
    if (typeof val === 'string') node.textContent = val;
  });

  updateStageHeaderUI();
  updateSRSQuickBadge();
  renderSuggestionBarDefault();

  requestAnimationFrame(() => {
    syncCanvasSize();
    updateKeyboardVisuals();
  });
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/* ---------- Event Wiring ---------- */
function bindEvents() {
  el.keyboardFrame.addEventListener('pointerdown', onPointerDown);
  el.keyboardFrame.addEventListener('pointermove', onPointerMove);
  el.keyboardFrame.addEventListener('pointerup', onPointerUp);
  el.keyboardFrame.addEventListener('pointercancel', onPointerCancel);
  el.keyboardFrame.addEventListener('contextmenu', (e) => e.preventDefault());

  window.addEventListener('resize', () => {
    syncCanvasSize();
    renderSwipeGuideSVG();
  });

  // Flush stats cleanly when switching tabs or closing on mobile
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      flushSyncBeacon(state);
    }
  });
  window.addEventListener('pagehide', () => {
    flushSyncBeacon(state);
  });

  el.practiceLangSelect.addEventListener('change', (e) => {
    const newLang = e.target.value;
    switchPracticeLanguage(state, newLang);
    decoder.setLanguage(newLang);
    refreshAllWordStats(state.wordStats);
    umlautBarOpen = false;
    const resolved = resolveInitialStage();
    applySettingsToUI();
    startStage(resolved.stage);
  });

  el.stageSelectorBtn.addEventListener('click', () => {
    renderStageModal();
    openModal('stageModal');
  });

  el.srsQuickBtn.addEventListener('click', () => {
    const adaptive = getActiveCurriculum().find((s) => s.id === 'adaptive');
    startStage(adaptive);
  });

  el.modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.settings.inputMode = btn.dataset.mode;
      saveState(state);
      applySettingsToUI();
      renderPrompt();
    });
  });

  el.heatmapBtn.addEventListener('click', () => {
    renderAnalyticsModal();
    openModal('heatmapModal');
  });

  el.settingsBtn.addEventListener('click', () => {
    applySettingsToUI();
    openModal('settingsModal');
  });

  el.langBtn.addEventListener('click', () => {
    state.settings.uiLang = state.settings.uiLang === 'de' ? 'en' : 'de';
    saveState(state);
    applySettingsToUI();
    renderPrompt();
  });

  const setSizeOrder = [3, 5, 7, 10];
  el.setSizeBtn.addEventListener('click', () => {
    const idx = setSizeOrder.indexOf(state.settings.wordCount);
    state.settings.wordCount = setSizeOrder[(idx + 1) % setSizeOrder.length];
    state.settings.wordCountCustomized = true;
    saveState(state);
    applySettingsToUI();
    startStage(currentStage);
  });

  const guideOrder = ['auto', 'always', 'mistake', 'off'];
  el.guideToggleBtn.addEventListener('click', () => {
    const idx = guideOrder.indexOf(state.settings.guideMode);
    state.settings.guideMode = guideOrder[(idx + 1) % guideOrder.length];
    saveState(state);
    applySettingsToUI();
    renderPrompt();
  });

  el.restartBtn.addEventListener('click', () => {
    startStage(currentStage);
  });

  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.close));
  });
  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.classList.add('hidden');
    });
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-backdrop').forEach((m) => m.classList.add('hidden'));
    }
  });

  // Analytics Tabs, Filters & Sorts
  el.tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      switchAnalyticsTab(btn.dataset.tab);
      renderAnalyticsModal();
    });
  });

  el.wordFilterPills.addEventListener('click', (e) => {
    const pill = e.target.closest('.filter-pill');
    if (!pill) return;
    activeWordFilter = pill.dataset.filter;
    el.wordFilterPills.querySelectorAll('.filter-pill').forEach((p) => p.classList.toggle('active', p === pill));
    renderWordsSRSTab();
  });

  el.wordSortSelect.addEventListener('change', (e) => {
    activeWordSort = e.target.value;
    renderWordsSRSTab();
  });

  el.startCustomBtn.addEventListener('click', () => {
    state.settings.customText = el.customTextInput.value.trim() || state.settings.customText;
    saveState(state);
    const customStage = getActiveCurriculum().find((s) => s.id === 'custom');
    startStage(customStage, { persistSelection: true });
    closeModal('stageModal');
  });

  el.drillProblemsOnlyBtn.addEventListener('click', () => {
    const adaptive = getActiveCurriculum().find((s) => s.id === 'adaptive');
    startStage(adaptive, { focusProblemsOnly: true });
    closeModal('heatmapModal');
  });

  el.drillWeakBtn.addEventListener('click', () => {
    const adaptive = getActiveCurriculum().find((s) => s.id === 'adaptive');
    startStage(adaptive);
    closeModal('heatmapModal');
  });

  // Full lossless JSON file download (for backup, device transfer & deep analysis)
  el.exportFileBtn.addEventListener('click', () => {
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        totals: state.totals,
        settings: state.settings,
        wordStats: state.wordStats,
        keyStats: state.keyStats,
        stageProgress: state.stageProgress,
        langBuckets: state.langBuckets,
        history: state.history,
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kasroz-stats-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    const orig = el.exportFileBtn.textContent;
    el.exportFileBtn.textContent = t('exportedFile');
    setTimeout(() => { el.exportFileBtn.textContent = orig; }, 2000);
  });

  // Compact report copy (fits easily in any chat message even with hundreds of words!)
  el.copyStatsBtn.addEventListener('click', async () => {
    const srs = getSRSSummary(state.wordStats);
    const lines = [
      `KASROZ Report (${new Date().toISOString().slice(0, 10)})`,
      `Totals: ${state.totals.wordsCompleted} words (${state.totals.swipesCompleted} swipes, ${state.totals.tapsCompleted} taps) | Preset: ${state.settings.masteryPreset} | Pool: ${state.settings.wordCount}`,
      `Overall: ${srs.overallTotalWpm} WPM (Active ${srs.overallExecWpm}) | React ${srs.overallAvgReactionMs}ms | Exec ${srs.overallAvgExecMs}ms | Mastered: ${srs.masteredCount}/${srs.trackedWords}`,
      'Words (word | att/err | recentReact->Exec | wpm/act | g/f | state):',
    ];
    const sorted = Object.values(state.wordStats || {})
      .filter((r) => r.attempts > 0)
      .sort((a, b) => b.problemScore - a.problemScore || b.attempts - a.attempts);
    for (const r of sorted) {
      const avg = getRecentTimingAverages(r);
      const wpm = computeWpm(r.word.length, avg.recentTotalMs || r.avgTotalMs);
      const act = computeWpm(r.word.length, avg.recentExecMs || r.avgExecMs);
      lines.push(
        `${r.word} | ${r.attempts}x/${r.misses}e | ${avg.recentReactionMs}->${avg.recentExecMs}ms | ${wpm}/${act}wpm | g${r.guidedReps || 0}/f${r.unassistedFastReps || 0} | ${r.masteryState}`
      );
    }
    const report = lines.join('\n');
    try {
      await navigator.clipboard.writeText(report);
      const orig = el.copyStatsBtn.textContent;
      el.copyStatsBtn.textContent = t('copiedStats');
      setTimeout(() => { el.copyStatsBtn.textContent = orig; }, 2000);
    } catch {
      el.importStatsTextarea.value = report;
      openModal('importModal');
    }
  });

  function applyImportedJson(raw) {
    if (!raw || !raw.trim()) return false;
    try {
      const parsed = JSON.parse(raw.trim());
      const src = parsed?.state && typeof parsed.state === 'object' ? parsed.state : parsed;
      if (!src || typeof src !== 'object' || (!src.wordStats && !src.totals)) {
        el.importStatusMsg.textContent = t('importInvalid');
        el.importStatusMsg.style.color = 'var(--danger)';
        return false;
      }
      state = hydrateState(src);
      decoder.setLanguage(state.settings.practiceLang || 'de');
      refreshAllWordStats(state.wordStats);
      saveState(state);
      applySettingsToUI();
      const resolved = resolveInitialStage();
      startStage(resolved.stage, { persistSelection: true });
      renderAnalyticsModal();

      const wordsDone = state.totals?.wordsCompleted || 0;
      const tracked = Object.keys(state.wordStats || {}).length;
      el.importStatusMsg.textContent = t('importDone')(wordsDone, tracked);
      el.importStatusMsg.style.color = 'var(--success)';
      setTimeout(() => closeModal('importModal'), 900);
      return true;
    } catch {
      el.importStatusMsg.textContent = t('importInvalid');
      el.importStatusMsg.style.color = 'var(--danger)';
      return false;
    }
  }

  el.importStatsBtn.addEventListener('click', () => {
    el.importStatsTextarea.value = '';
    el.importStatusMsg.textContent = '';
    el.importStatusMsg.style.color = '';
    openModal('importModal');
  });

  el.importFromFileBtn.addEventListener('click', () => {
    el.importFileInput.value = '';
    el.importFileInput.click();
  });

  el.importFileInput.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      el.importStatsTextarea.value = text;
      applyImportedJson(text);
    } catch {
      el.importStatusMsg.textContent = t('importInvalid');
      el.importStatusMsg.style.color = 'var(--danger)';
    }
  });

  el.importFromClipboardBtn.addEventListener('click', async () => {
    try {
      const text = await navigator.clipboard.readText();
      el.importStatsTextarea.value = text;
      applyImportedJson(text);
    } catch {
      el.importStatusMsg.textContent = t('importClipboardDenied');
      el.importStatusMsg.style.color = 'var(--amber)';
      el.importStatsTextarea.focus();
    }
  });

  el.confirmImportBtn.addEventListener('click', () => {
    applyImportedJson(el.importStatsTextarea.value);
  });

  el.resetProgressBtn.addEventListener('click', () => {
    if (window.confirm(t('confirmReset'))) {
      state = resetProgress(state);
      renderAnalyticsModal();
      updateSRSQuickBadge();
      updateKeyboardVisuals();
    }
  });

  // Settings listeners
  el.settingSmartRequeue.addEventListener('change', (e) => {
    state.settings.smartRequeue = e.target.checked;
    saveState(state);
  });
  el.settingMasteryPreset.addEventListener('change', (e) => {
    state.settings.masteryPreset = e.target.value;
    saveState(state);
    renderPrompt();
  });
  el.settingGuideMode.addEventListener('change', (e) => {
    state.settings.guideMode = e.target.value;
    saveState(state);
    applySettingsToUI();
    renderPrompt();
  });
  el.settingWordCount.addEventListener('change', (e) => {
    state.settings.wordCount = Number(e.target.value);
    state.settings.wordCountCustomized = true;
    saveState(state);
    applySettingsToUI();
    startStage(currentStage);
  });
  el.settingUmlautTap.addEventListener('change', (e) => {
    state.settings.umlautTapMode = e.target.value;
    saveState(state);
  });
  el.settingKbSize.addEventListener('change', (e) => {
    state.settings.keyboardSize = e.target.value;
    saveState(state);
    applySettingsToUI();
  });
  el.settingAlign.addEventListener('change', (e) => {
    state.settings.oneHandAlign = e.target.value;
    saveState(state);
    applySettingsToUI();
  });
  el.settingBlindMode.addEventListener('change', (e) => {
    state.settings.blindMode = e.target.checked;
    saveState(state);
    updateKeyboardVisuals();
  });
  el.settingSound.addEventListener('change', (e) => {
    state.settings.soundEnabled = e.target.checked;
    saveState(state);
    sound.setEnabled(e.target.checked);
  });
  el.settingTheme.addEventListener('change', (e) => {
    state.settings.theme = e.target.value;
    saveState(state);
    applySettingsToUI();
  });

  // Summary actions (retained if modal is opened manually)
  el.summaryRepeatBtn.addEventListener('click', () => {
    closeModal('summaryModal');
    startStage(currentStage);
  });
  el.summaryNextSetBtn.addEventListener('click', () => {
    closeModal('summaryModal');
    startStage(currentStage);
  });
  el.summaryDrillProblemsBtn.addEventListener('click', () => {
    closeModal('summaryModal');
    const adaptive = getActiveCurriculum().find((s) => s.id === 'adaptive');
    startStage(adaptive, { focusProblemsOnly: true });
  });
  el.summaryNextBtn.addEventListener('click', () => {
    closeModal('summaryModal');
    const curriculum = getActiveCurriculum();
    const idx = curriculum.findIndex((s) => s.id === currentStage.id);
    if (idx >= 0 && idx + 1 < curriculum.length) {
      startStage(curriculum[idx + 1], { persistSelection: true });
    }
  });

  // First-launch onboarding language selection
  if (el.welcomeLangGrid) {
    el.welcomeLangGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('.welcome-lang-btn');
      if (!btn) return;
      const plang = btn.dataset.plang;
      el.welcomeLangGrid.querySelectorAll('.welcome-lang-btn').forEach((b) => b.classList.toggle('active', b === btn));
      switchPracticeLanguage(state, plang);
      if (plang === 'de') state.settings.uiLang = 'de';
      else if (plang === 'en') state.settings.uiLang = 'en';
      decoder.setLanguage(plang);
      applySettingsToUI();
      startStage(resolveInitialStage().stage);
    });
  }
  if (el.welcomeStartBtn) {
    el.welcomeStartBtn.addEventListener('click', () => {
      state.settings.onboardingDismissed = true;
      saveState(state);
      closeModal('welcomeModal');
    });
  }
}

/* ---------- Boot ---------- */
refreshAllWordStats(state.wordStats);
buildKeyboardDOM();
bindEvents();
applySettingsToUI();
{
  const resolved = resolveInitialStage();
  startStage(resolved.stage);
  if (resolved.autoAdvancedFrom) {
    const doneName = (state.settings.uiLang === 'en' ? resolved.autoAdvancedFrom.titleEn : resolved.autoAdvancedFrom.titleDe).replace(/^Stufe \d+ · |^Stage \d+ · /, '');
    const nextName = state.settings.uiLang === 'en' ? resolved.stage.titleEn : resolved.stage.titleDe;
    showUnlockToast(t('toastStageAutoAdvance')(doneName, nextName), false);
  }
}

// Show compact onboarding only to brand-new learners (never interrupts returning users!)
if ((state.totals?.wordsCompleted || 0) === 0 && !state.settings.onboardingDismissed && el.welcomeModal) {
  const activePlang = state.settings.practiceLang || 'en';
  el.welcomeLangGrid?.querySelectorAll('.welcome-lang-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.plang === activePlang);
  });
  openModal('welcomeModal');
}

// Register offline Service Worker for web/PWA (skipped inside Capacitor native WebView)
if (
  typeof navigator !== 'undefined' &&
  'serviceWorker' in navigator &&
  !window.Capacitor &&
  (location.protocol === 'https:' || location.hostname === 'localhost')
) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

// Bidirectional startup sync: uploads existing phone localStorage to fortuna OR hydrates from server
syncStateOnStartup(state).then(({ state: synced, changed }) => {
  if (changed) {
    state = synced;
    decoder.setLanguage(state.settings.practiceLang || 'de');
    refreshAllWordStats(state.wordStats);
    applySettingsToUI();
    const resolved = resolveInitialStage();
    startStage(resolved.stage);
  }
  updateSyncBadge();
});
