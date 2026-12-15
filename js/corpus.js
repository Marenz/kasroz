import { buildSmartSRSQueue } from './srs.js?v=16';
import { SUPPORTED_LANGUAGES, EXTRA_LANGUAGE_PACKS } from './languages.js?v=16';

export { SUPPORTED_LANGUAGES };

/**
 * German Frequency-Ordered Curriculum & Lexicon for KASROZ Trainer
 * Ordered from the most frequent everyday German words upward,
 * plus targeted drills for German umlauts/ß, high-frequency clusters,
 * noun capitalization, and real everyday sentences.
 */

export const TOP_WORDS_1_25 = [
  'der', 'die', 'und', 'in', 'den',
  'von', 'zu', 'das', 'mit', 'sich',
  'des', 'auf', 'für', 'ist', 'im',
  'dem', 'nicht', 'ein', 'eine', 'als',
  'auch', 'es', 'an', 'werden', 'aus',
];

export const TOP_WORDS_26_70 = [
  'er', 'hat', 'dass', 'sie', 'nach',
  'wird', 'bei', 'einer', 'um', 'am',
  'sind', 'noch', 'wie', 'einem', 'über',
  'einen', 'so', 'zum', 'war', 'haben',
  'nur', 'oder', 'aber', 'vor', 'zur',
  'bis', 'mehr', 'durch', 'man', 'sein',
  'wurde', 'sei', 'hatte', 'kann', 'gegen',
  'vom', 'können', 'schon', 'wenn', 'habe',
  'seine', 'ihre', 'dann', 'unter', 'wir',
];

export const TOP_WORDS_71_140 = [
  'soll', 'ich', 'eines', 'jahr', 'zwei',
  'jahren', 'diese', 'dieser', 'wieder', 'keine',
  'uhr', 'seiner', 'worden', 'will', 'zwischen',
  'immer', 'was', 'sagte', 'gibt', 'alle',
  'diesem', 'seit', 'muss', 'ohne', 'sondern',
  'weil', 'doch', 'jetzt', 'wurden', 'sehr',
  'hier', 'ihm', 'ihr', 'gut', 'neue',
  'andere', 'viel', 'macht', 'leben', 'zeit',
  'tag', 'welt', 'haus', 'hand', 'stadt',
  'land', 'heute', 'morgen', 'abend', 'woche',
  'geht', 'kommt', 'sehen', 'geben', 'machen',
  'sagen', 'wissen', 'nehmen', 'finden', 'bleiben',
  'liegen', 'denken', 'stehen', 'lassen', 'zeigen',
  'führen', 'sprechen', 'bringen', 'arbeiten', 'lernen',
];

export const TOP_WORDS_141_260 = [
  'menschen', 'kinder', 'arbeit', 'frage', 'beispiel',
  'problem', 'wasser', 'straße', 'schule', 'freund',
  'familie', 'mutter', 'vater', 'monat', 'minute',
  'stunde', 'nacht', 'sonne', 'regen', 'wetter',
  'essen', 'trinken', 'kaffee', 'brot', 'buch',
  'musik', 'film', 'spiel', 'platz', 'weg',
  'zimmer', 'tür', 'fenster', 'tisch', 'stuhl',
  'auto', 'zug', 'fahrrad', 'reise', 'urlaub',
  'geld', 'preis', 'kauf', 'laden', 'markt',
  'groß', 'klein', 'lang', 'kurz', 'schnell',
  'langsam', 'richtig', 'falsch', 'wichtig', 'einfach',
  'schwer', 'leicht', 'möglich', 'deutsch', 'klar',
  'genau', 'natürlich', 'vielleicht', 'wirklich', 'eigentlich',
  'zusammen', 'allein', 'gerne', 'leider', 'sofort',
  'später', 'früher', 'bald', 'oft', 'selten',
  'manchmal', 'niemals', 'überall', 'nirgendwo', 'oben',
  'unten', 'links', 'rechts', 'vorne', 'hinten',
  'brauchen', 'spielen', 'schreiben', 'lesen', 'fragen',
  'glauben', 'verstehen', 'erzählen', 'versuchen', 'helfen',
  'kaufen', 'bezahlen', 'öffnen', 'schließen', 'warten',
  'suchen', 'hören', 'fühlen', 'kennen', 'möchten',
  'dürfen', 'müssen', 'sollen', 'wollen', 'heißen',
  'tragen', 'fahren', 'laufen', 'fliegen', 'schlafen',
  'beginnen', 'enden', 'ändern', 'planen', 'prüfen',
];

export const UMLAUT_WORDS = [
  'für', 'über', 'können', 'müssen', 'möchten',
  'groß', 'straße', 'weiß', 'heißt', 'schön',
  'später', 'nächste', 'möglich', 'natürlich', 'zurück',
  'früher', 'führen', 'hören', 'öffnen', 'ändern',
  'lässt', 'hätte', 'wäre', 'würde', 'größe',
  'füße', 'süß', 'schließen', 'außerdem', 'genießen',
  'dürfen', 'tür', 'glück', 'stück', 'brücke',
  'küche', 'bücher', 'wörter', 'länder', 'häuser',
  'städte', 'hände', 'nächte', 'pläne', 'träume',
  'lösung', 'übung', 'prüfung', 'gefühl', 'gespräch',
  'erzählen', 'wählen', 'zählen', 'kämpfen', 'lächeln',
  'außen', 'heißen', 'reißen', 'gießen', 'fließen',
];

export const CLUSTER_WORDS = [
  // sch / ch / ei / ie / au / ck / tz / pf / qu / ng
  'schon', 'schule', 'schreiben', 'schnell', 'schwer',
  'schön', 'schließen', 'schlafen', 'mensch', 'deutsch',
  'nicht', 'auch', 'noch', 'nach', 'durch',
  'machen', 'suchen', 'buch', 'woche', 'sprache',
  'ein', 'mein', 'dein', 'sein', 'kein',
  'zeit', 'weit', 'klein', 'bleiben', 'arbeit',
  'die', 'sie', 'wie', 'hier', 'viel',
  'spiel', 'brief', 'tief', 'fliegen', 'genießen',
  'auf', 'aus', 'haus', 'kaufen', 'laufen',
  'brauchen', 'glauben', 'traum', 'raum', 'baum',
  'zurück', 'glück', 'stück', 'brücke', 'blick',
  'jetzt', 'platz', 'satz', 'netz', 'schatz',
  'kopf', 'apfel', 'kampf', 'pferd', 'pflanze',
  'quelle', 'qualität', 'bequem', 'quer', 'quiz',
  'lang', 'ding', 'bringen', 'singen', 'anfang',
  'übung', 'lösung', 'zeitung', 'meinung', 'wohnung',
];

export const CAPITALIZED_WORDS = [
  'Der', 'Die', 'Das', 'Und', 'Nicht',
  'Zeit', 'Jahr', 'Tag', 'Welt', 'Haus',
  'Stadt', 'Land', 'Hand', 'Weg', 'Platz',
  'Mensch', 'Kind', 'Freund', 'Familie', 'Arbeit',
  'Frage', 'Antwort', 'Beispiel', 'Problem', 'Lösung',
  'Wasser', 'Kaffee', 'Brot', 'Buch', 'Musik',
  'Schule', 'Straße', 'Zimmer', 'Fenster', 'Tisch',
  'Morgen', 'Abend', 'Nacht', 'Woche', 'Monat',
  'Sonne', 'Regen', 'Wetter', 'Reise', 'Urlaub',
  'Sprache', 'Tastatur', 'Übung', 'Erfolg', 'Ziel',
  'Deutschland', 'Berlin', 'Hamburg', 'München', 'Köln',
];

export const GERMAN_SENTENCES = [
  'Der Tag beginnt mit gutem Kaffee.',
  'Ich lerne heute das neue Layout.',
  'Wir gehen am Abend in die Stadt.',
  'Das ist eine sehr gute Frage!',
  'Kannst du mir bitte kurz helfen?',
  'Sie schreibt schnell und genau auf Deutsch.',
  'Morgen fahren wir mit dem Zug nach Berlin.',
  'Übung macht den Meister, jeden Tag ein Stück besser.',
  'Wo liegt das Buch auf dem Tisch?',
  'Es gibt noch viel Zeit für die Lösung.',
  'Die Sonne scheint über das ganze Land.',
  'Wir treffen unsere Freunde vor der Schule.',
  'Man kann Wörter einfach wischen oder tippen.',
  'Nach der Arbeit gehen wir zusammen spazieren.',
  'Das Wetter wird am Wochenende wieder schön!',
  'Hast du die neue Nachricht schon gelesen?',
  'In dieser Woche habe ich viel gelernt.',
  'Ein klarer Weg führt schnell zum Ziel.',
  'Ohne Übung bleibt der Anfang oft schwer.',
  'Mit Geduld werden die Finger immer sicherer.',
  'Welche Wörter kommen im Alltag am häufigsten vor?',
  'Die Straße ist heute ruhig und leer.',
  'Ich möchte später noch ein wenig lesen.',
  'Viele kleine Schritte bringen großen Erfolg.',
];

/**
 * Curriculum stages shown in the trainer sidebar / selector.
 */
export const CURRICULUM = [
  {
    id: 'top25',
    tier: 1,
    titleDe: 'Stufe 1 · Top 25 Kernwörter',
    titleEn: 'Stage 1 · Top 25 Core Words',
    subtitleDe: 'Die 25 häufigsten deutschen Wörter (~30% aller Texte)',
    subtitleEn: 'The 25 most common German words (~30% of all text)',
    words: TOP_WORDS_1_25,
    mode: 'words',
    recommendedCount: 25,
    tipDe: 'Starte hier: der, die, und, in, den, von, zu, das… Lerne den Fluss im Zentrum von KASROZ (a-s-r-o / e-t-i-u).',
    tipEn: 'Start here: der, die, und, in, den, von, zu, das… Build muscle memory in KASROZ’s dense core (a-s-r-o / e-t-i-u).',
  },
  {
    id: 'top70',
    tier: 2,
    titleDe: 'Stufe 2 · Top 26–70 Alltagsbasis',
    titleEn: 'Stage 2 · Top 26–70 Everyday Base',
    subtitleDe: 'Verben, Pronomen und Bindewörter für flüssige Sätze',
    subtitleEn: 'Essential verbs, pronouns, and conjunctions',
    words: TOP_WORDS_26_70,
    mode: 'words',
    recommendedCount: 30,
    tipDe: 'Erweitert deinen Radius auf k, z, h, f, w, g, d, n, m — inklusive erster Umlaute wie über und können.',
    tipEn: 'Expands across k, z, h, f, w, g, d, n, m — introducing common umlaut words like über and können.',
  },
  {
    id: 'top140',
    tier: 3,
    titleDe: 'Stufe 3 · Top 71–140 Häufige Wörter',
    titleEn: 'Stage 3 · Top 71–140 Frequent Words',
    subtitleDe: 'Häufige Grundverben, Zeitangaben und Nomen',
    subtitleEn: 'Common core verbs, time words, and everyday nouns',
    words: TOP_WORDS_71_140,
    mode: 'words',
    recommendedCount: 30,
    tipDe: 'Trainiert längere Wischpfade und sichere Sprünge in die vierte Reihe (y, c, l, p, b, q).',
    tipEn: 'Builds longer glide shapes and confident reaches into row 4 (y, c, l, p, b, q).',
  },
  {
    id: 'top260',
    tier: 4,
    titleDe: 'Stufe 4 · Top 141–260 Wortschatz',
    titleEn: 'Stage 4 · Top 141–260 Vocabulary',
    subtitleDe: 'Alltagswortschatz: Nomen, Verben, Adjektive & Adverbien',
    subtitleEn: 'Everyday nouns, verbs, adjectives & adverbs',
    words: TOP_WORDS_141_260,
    mode: 'words',
    recommendedCount: 30,
    tipDe: 'Deckt alle 26 Buchstaben ab — inklusive seltenerer Ecken wie v, x, j, q und y.',
    tipEn: 'Exercises all 26 keys, including corner letters v, x, j, q, and y.',
  },
  {
    id: 'umlauts',
    tier: 5,
    titleDe: 'Stufe 5 · Umlaute & ß (ä, ö, ü, ß)',
    titleEn: 'Stage 5 · Umlauts & ß (ä, ö, ü, ß)',
    subtitleDe: 'Beim Wischen über a/o/u/s gleiten — beim Tippen lang drücken',
    subtitleEn: 'Glide base a/o/u/s when swiping — long-press when tapping',
    words: UMLAUT_WORDS,
    mode: 'words',
    recommendedCount: 25,
    tipDe: 'Wie bei FUTO Keyboard: Im Wisch-Modus einfach über a, o, u, s wischen. Im Tipp-Modus a/o/u/s gedrückt halten oder äöü nutzen!',
    tipEn: 'Just like FUTO Keyboard: swipe over base a, o, u, s in Swipe mode, or long-press a/o/u/s (or tap äöü) in Tap mode!',
  },
  {
    id: 'clusters',
    tier: 6,
    titleDe: 'Stufe 6 · Deutsche Cluster (sch, ch, ei, ie)',
    titleEn: 'Stage 6 · German Clusters (sch, ch, ei, ie)',
    subtitleDe: 'Typische deutsche Buchstabenfolgen rhythmisch meistern',
    subtitleEn: 'Master high-frequency German letter combinations',
    words: CLUSTER_WORDS,
    mode: 'words',
    recommendedCount: 30,
    tipDe: 'Achte auf wiederkehrende Formen auf KASROZ: s→c→h (Dreieck), e→i (direkt nebeneinander!), a→u und n→d.',
    tipEn: 'Notice signature KASROZ shapes: s→c→h triangle, e→i horizontal hop, a→u, and n→d.',
  },
  {
    id: 'capitalized',
    tier: 7,
    titleDe: 'Stufe 7 · Großschreibung & Nomen',
    titleEn: 'Stage 7 · Capitalization & Nouns',
    subtitleDe: 'Deutsche Substantive mit der linken Shift-Taste (⇧)',
    subtitleEn: 'German nouns using KASROZ’s tall left Shift key (⇧)',
    words: CAPITALIZED_WORDS,
    mode: 'words',
    recommendedCount: 25,
    tipDe: 'Nutze die große ⇧-Taste links oben (oder wische das Wort — im Wisch-Modus wird Großschreibung automatisch akzeptiert).',
    tipEn: 'Use the tall left ⇧ key when tapping (in Swipe mode, casing is automatically matched for the target word).',
  },
  {
    id: 'sentences',
    tier: 8,
    titleDe: 'Stufe 8 · Echte Deutsche Sätze',
    titleEn: 'Stage 8 · Real German Sentences',
    subtitleDe: 'Fließtext mit Satzzeichen (! ? , .) direkt auf dem KASROZ-Grid',
    subtitleEn: 'Natural sentences with KASROZ punctuation (! ? , .)',
    sentences: GERMAN_SENTENCES,
    mode: 'sentences',
    recommendedCount: 5,
    tipDe: 'Satzzeichen liegen bei KASROZ direkt in Reichweite: ! und ? in Reihe 1, Komma und Punkt in Reihe 5.',
    tipEn: 'Punctuation sits right on KASROZ’s frame: ! and ? on Row 1, comma and period on Row 5.',
  },
  {
    id: 'adaptive',
    tier: 9,
    titleDe: 'Stufe 9 · Smart SRS & Problemwörter',
    titleEn: 'Stage 9 · Smart SRS & Problem Words',
    subtitleDe: 'Spaced Repetition: wiederholt fällige & schwerste Wörter gezielt',
    subtitleEn: 'Spaced Repetition: prioritizes overdue & highest-problem words',
    words: [...TOP_WORDS_1_25, ...TOP_WORDS_26_70, ...TOP_WORDS_71_140, ...TOP_WORDS_141_260, ...UMLAUT_WORDS],
    mode: 'adaptive',
    recommendedCount: 25,
    tipDe: 'Smart-SRS mischt deine größten Problemwörter (langsame Reaktion, Fehler) mit fälligen Wiederholungen und neuen häufigen Wörtern.',
    tipEn: 'Smart SRS mixes your biggest problem words (slow reaction, errors) with due reviews and new frequent words.',
  },
  {
    id: 'custom',
    tier: 10,
    titleDe: 'Eigener Text / Freies Üben',
    titleEn: 'Custom Text / Free Practice',
    subtitleDe: 'Füge beliebigen deutschen Text zum Üben ein',
    subtitleEn: 'Paste any German text you want to practice',
    words: [],
    mode: 'custom',
    recommendedCount: 20,
    tipDe: 'Füge unten deinen eigenen Text ein — perfekt für Fachbegriffe, Chat-Nachrichten oder Buchauszüge.',
    tipEn: 'Paste your own German text below — great for messages, articles, or personal vocabulary.',
  },
];

/**
 * Full German frequency dictionary for the swipe decoder.
 * Words appearing earlier have higher frequency priors (rank 1 = highest).
 */
const EXTRA_COMMON_WORDS = [
  'bin', 'bist', 'seid', 'hab', 'hast', 'habt', 'warst', 'waren', 'wart',
  'kannst', 'könnt', 'muss', 'musst', 'müsst', 'willst', 'wollt', 'sollst', 'sollt',
  'darf', 'darfst', 'dürft', 'mag', 'magst', 'möchte', 'möchtest', 'geht', 'gehe',
  'gehst', 'komme', 'kommst', 'kommt', 'sehe', 'siehst', 'sieht', 'gebe', 'gibst',
  'mache', 'machst', 'sage', 'sagst', 'sagt', 'weiß', 'weißt', 'nehme', 'nimmst',
  'nimmt', 'finde', 'findest', 'findet', 'bleibe', 'bleibst', 'bleibt', 'denke',
  'denkst', 'denkt', 'stehe', 'stehst', 'steht', 'lasse', 'lässt', 'zeige', 'zeigst',
  'zeigt', 'spreche', 'sprichst', 'spricht', 'bringe', 'bringst', 'bringt', 'arbeite',
  'arbeitest', 'arbeitet', 'lerne', 'lernst', 'lernt', 'gelernt', 'schreibe', 'schreibst',
  'schreibt', 'lese', 'liest', 'gelesen', 'frage', 'fragst', 'fragt', 'glaube', 'glaubst',
  'glaubt', 'verstehe', 'verstehst', 'versteht', 'helfe', 'hilfst', 'hilft', 'bitte',
  'danke', 'hallo', 'tschüss', 'gutem', 'guten', 'guter', 'gutes', 'gute', 'neuen',
  'neuer', 'neues', 'kleinen', 'kleiner', 'kleines', 'kleine', 'großen', 'großer',
  'großes', 'große', 'ganze', 'ganzen', 'ganzer', 'ganzes', 'viele', 'vielen', 'vieler',
  'wenig', 'wenige', 'jeden', 'jeder', 'jedes', 'jede', 'welche', 'welcher', 'welches',
  'welchen', 'diese', 'diesen', 'dieses', 'unsere', 'unseren', 'unserer', 'unserem',
  'eure', 'euren', 'meine', 'meinen', 'meiner', 'meinem', 'deine', 'deinen', 'deiner',
  'deinem', 'mir', 'dir', 'mich', 'dich', 'uns', 'euch', 'ihnen', 'wo', 'wer', 'wen',
  'wem', 'warum', 'wieso', 'wann', 'wohin', 'woher', 'ja', 'nein', 'vielleicht',
  'bestimmt', 'sicher', 'sicherer', 'besser', 'besten', 'lieber', 'ruhig', 'leer',
  'klarer', 'meister', 'layout', 'nachricht', 'wochenende', 'spazieren', 'treffen',
  'scheint', 'wörter', 'finger', 'geduld', 'schritte', 'erfolg', 'ziel', 'anfang',
  'alltag', 'häufigsten', 'stück', 'fahren', 'beginnt', 'tastatur', 'wischen', 'tippen',
  'kurz', 'sätze', 'buchstaben', 'üben', 'trainer', 'kasroz',
];

function buildDictionary() {
  const seen = new Map();
  const orderedLists = [
    TOP_WORDS_1_25,
    TOP_WORDS_26_70,
    TOP_WORDS_71_140,
    TOP_WORDS_141_260,
    UMLAUT_WORDS,
    CLUSTER_WORDS,
    CAPITALIZED_WORDS,
    EXTRA_COMMON_WORDS,
  ];

  // Also include every word from sentences
  const sentenceWords = GERMAN_SENTENCES.flatMap((s) =>
    s.replace(/[!?.,;:„“"()]/g, '').split(/\s+/).filter(Boolean)
  );
  orderedLists.push(sentenceWords);

  let rank = 1;
  for (const list of orderedLists) {
    for (const raw of list) {
      const lower = raw.toLowerCase();
      if (!seen.has(lower)) {
        seen.set(lower, { word: lower, rank });
        rank++;
      }
    }
  }
  return Array.from(seen.values());
}

export const GERMAN_DICTIONARY = buildDictionary();

/**
 * Get the curriculum stages for any supported practice language ('de', 'en', 'es', 'fr', 'it', 'pt').
 */
export function getCurriculumForLang(langCode = 'de') {
  if (langCode === 'de') return CURRICULUM;
  return EXTRA_LANGUAGE_PACKS[langCode]?.curriculum || CURRICULUM;
}

/**
 * Get the frequency-ranked swipe dictionary for any supported practice language.
 */
export function getDictionaryForLang(langCode = 'de') {
  if (langCode === 'de') return GERMAN_DICTIONARY;
  return EXTRA_LANGUAGE_PACKS[langCode]?.dictionary || GERMAN_DICTIONARY;
}

/**
 * Sample a sequence of words for a lesson.
 * Keeps top-tier frequency weighting so the most important words appear early and often,
 * while preventing immediate back-to-back duplicates.
 */
export function generateLessonItems(stage, options = {}) {
  const {
    count = stage.recommendedCount || 5,
    weakKeys = {},
    weakWords = {},
    wordStats = {},
    customText = '',
    focusProblemsOnly = false,
    batchIndex = 0,
  } = options;

  if (stage.mode === 'custom') {
    const tokens = customText
      .trim()
      .split(/\s+/)
      .filter((t) => t.length > 0);
    if (tokens.length > 0) return tokens;
    return ['Bitte', 'füge', 'deinen', 'eigenen', 'deutschen', 'Text', 'ein.'];
  }

  if (stage.mode === 'sentences') {
    const sentenceCount = Math.max(1, Math.min(stage.sentences.length, count <= 5 ? 2 : Math.round(count / 4)));
    const shuffled = [...stage.sentences].sort(() => Math.random() - 0.5);
    const chosen = shuffled.slice(0, sentenceCount);
    return chosen.flatMap((sentence) => sentence.split(/\s+/).filter(Boolean));
  }

  const pool = stage.words || TOP_WORDS_1_25;

  if (stage.mode === 'adaptive') {
    if (Object.keys(wordStats).length > 0) {
      return buildSmartSRSQueue(wordStats, pool, { count, focusProblemsOnly });
    }
    const scored = pool.map((w) => {
      let score = 1;
      const lower = w.toLowerCase();
      if (weakWords[lower]) score += weakWords[lower] * 4;
      for (const ch of lower) {
        const keyStat = weakKeys[ch];
        if (keyStat && keyStat.attempts >= 2) {
          const errRate = 1 - keyStat.correct / keyStat.attempts;
          const slowness = Math.max(0, (keyStat.avgMs - 450) / 500);
          score += errRate * 6 + slowness * 2;
        }
      }
      return { word: w, weight: score };
    });
    return weightedSample(scored, count);
  }

  // Progressive frequency mini-sets when orderedStart is enabled or practicing small sets (<= 12 words)
  if (options.orderedStart || (count <= 12 && !options.shuffled)) {
    const totalBatches = Math.max(1, Math.ceil(pool.length / count));
    const bIdx = ((batchIndex % totalBatches) + totalBatches) % totalBatches;
    const start = bIdx * count;
    const items = [];
    for (let i = 0; i < count; i++) {
      items.push(pool[(start + i) % pool.length]);
    }
    return items;
  }

  // Frequency-weighted sampling with slight boost to earlier (more frequent) words
  const scored = pool.map((w, idx) => ({
    word: w,
    weight: 1 + Math.max(0, (pool.length - idx) / pool.length) * 0.85,
  }));
  return weightedSample(scored, count);
}

function weightedSample(scoredItems, count) {
  const result = [];
  const totalWeight = scoredItems.reduce((acc, item) => acc + item.weight, 0);
  let lastWord = null;

  for (let i = 0; i < count; i++) {
    let pick = scoredItems[0].word;
    for (let tries = 0; tries < 6; tries++) {
      let r = Math.random() * totalWeight;
      for (const item of scoredItems) {
        r -= item.weight;
        if (r <= 0) {
          pick = item.word;
          break;
        }
      }
      if (pick !== lastWord || scoredItems.length <= 1) break;
    }
    result.push(pick);
    lastWord = pick;
  }
  return result;
}
