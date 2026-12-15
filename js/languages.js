/**
 * Multi-Language Frequency-Ordered Curricula & Dictionaries for KASROZ Trainer
 * Supported practice languages:
 *   de (Deutsch), en (English), es (Español), fr (Français), it (Italiano), pt (Português)
 */

export const SUPPORTED_LANGUAGES = [
  { code: 'de', flag: '🇩🇪', name: 'Deutsch',   englishName: 'German' },
  { code: 'en', flag: '🇬🇧', name: 'English',   englishName: 'English' },
  { code: 'es', flag: '🇪🇸', name: 'Español',   englishName: 'Spanish' },
  { code: 'fr', flag: '🇫🇷', name: 'Français',  englishName: 'French' },
  { code: 'it', flag: '🇮🇹', name: 'Italiano',  englishName: 'Italian' },
  { code: 'pt', flag: '🇵🇹', name: 'Português', englishName: 'Portuguese' },
];

/* ==================== ENGLISH (EN) ==================== */
const EN_TOP_25 = [
  'the', 'be', 'to', 'of', 'and',
  'in', 'that', 'have', 'it', 'for',
  'not', 'on', 'with', 'he', 'as',
  'you', 'do', 'at', 'this', 'but',
  'his', 'by', 'from', 'they', 'we',
];

const EN_TOP_70 = [
  'say', 'her', 'she', 'or', 'an',
  'will', 'my', 'one', 'all', 'would',
  'there', 'their', 'what', 'so', 'up',
  'out', 'if', 'about', 'who', 'get',
  'which', 'go', 'me', 'when', 'make',
  'can', 'like', 'time', 'no', 'just',
  'him', 'know', 'take', 'into', 'year',
  'your', 'good', 'some', 'could', 'them',
  'see', 'other', 'than', 'then', 'now',
];

const EN_TOP_140 = [
  'look', 'only', 'come', 'its', 'over',
  'think', 'also', 'back', 'after', 'use',
  'two', 'how', 'our', 'work', 'first',
  'well', 'way', 'even', 'new', 'want',
  'because', 'any', 'these', 'give', 'day',
  'most', 'us', 'very', 'here', 'much',
  'find', 'here', 'thing', 'tell', 'need',
  'feel', 'become', 'leave', 'put', 'mean',
  'keep', 'let', 'begin', 'seem', 'help',
  'talk', 'turn', 'start', 'might', 'show',
  'hear', 'play', 'run', 'move', 'live',
  'believe', 'hold', 'bring', 'happen', 'write',
  'world', 'life', 'hand', 'part', 'place',
  'week', 'home', 'water', 'room', 'mother',
];

const EN_TOP_250 = [
  'people', 'right', 'still', 'should', 'every',
  'never', 'under', 'last', 'great', 'same',
  'another', 'while', 'where', 'before', 'must',
  'through', 'long', 'little', 'own', 'down',
  'side', 'been', 'many', 'such', 'high',
  'small', 'large', 'next', 'early', 'young',
  'important', 'public', 'able', 'change', 'story',
  'point', 'school', 'family', 'friend', 'night',
  'morning', 'today', 'tomorrow', 'always', 'often',
  'maybe', 'really', 'together', 'around', 'between',
  'without', 'again', 'enough', 'almost', 'already',
  'quick', 'fast', 'slow', 'clear', 'simple',
  'better', 'best', 'learn', 'study', 'read',
  'watch', 'listen', 'speak', 'answer', 'question',
  'problem', 'idea', 'plan', 'project', 'phone',
  'coffee', 'bread', 'music', 'movie', 'book',
  'house', 'street', 'city', 'country', 'travel',
];

const EN_CLUSTERS = [
  'the', 'that', 'this', 'with', 'they', 'there', 'their', 'think', 'through', 'three',
  'she', 'should', 'show', 'short', 'share', 'finish', 'push', 'fresh', 'flash', 'wish',
  'which', 'much', 'such', 'change', 'check', 'watch', 'reach', 'teach', 'each', 'match',
  'what', 'when', 'where', 'while', 'white', 'whole', 'why', 'wheel', 'whisper', 'worth',
  'going', 'making', 'taking', 'coming', 'working', 'looking', 'feeling', 'playing', 'writing', 'learning',
  'question', 'action', 'motion', 'nation', 'station', 'quick', 'quite', 'quiet', 'back', 'clock',
];

const EN_SENTENCES = [
  'The quick brown fox jumps over the lazy dog.',
  'Good morning! Ready for some fast swipe practice?',
  'Every small step brings you closer to real speed.',
  'Practice makes your thumb flow naturally across KASROZ.',
  'Can you send me that note before tomorrow?',
  'We meet downtown right after work for coffee.',
  'Learning a new layout takes patience and daily reps.',
  'Short words build rhythm, long words build precision!',
  'Where did you leave the keys on the table?',
  'With steady practice, your fingers remember every path.',
  'Today feels like a great day to learn something new.',
  'Clear focus beats rushing through hard words.',
];

/* ==================== ESPAÑOL (ES) ==================== */
const ES_TOP_25 = [
  'de', 'la', 'que', 'el', 'en',
  'los', 'se', 'del', 'las', 'un',
  'por', 'con', 'no', 'una', 'su',
  'para', 'es', 'al', 'lo', 'como',
  'más', 'pero', 'sus', 'le', 'ya',
];

const ES_TOP_70 = [
  'fue', 'este', 'ha', 'sí', 'porque',
  'esta', 'son', 'entre', 'está', 'cuando',
  'muy', 'sin', 'sobre', 'ser', 'tiene',
  'también', 'me', 'hasta', 'hay', 'donde',
  'han', 'quien', 'están', 'estado', 'desde',
  'todo', 'nos', 'durante', 'todos', 'uno',
  'les', 'ni', 'contra', 'otros', 'fueron',
  'ese', 'eso', 'había', 'ante', 'ellos',
  'esto', 'mí', 'antes', 'algunos', 'qué',
];

const ES_TOP_140 = [
  'unos', 'yo', 'otro', 'otras', 'otra',
  'él', 'tanto', 'esa', 'estos', 'mucho',
  'quienes', 'nada', 'muchos', 'cual', 'sea',
  'poco', 'ella', 'estar', 'haber', 'estas',
  'estaba', 'estamos', 'algunas', 'algo', 'nosotros',
  'tiempo', 'año', 'día', 'vez', 'vida',
  'casa', 'mundo', 'país', 'parte', 'lugar',
  'gente', 'agua', 'mano', 'hora', 'noche',
  'hacer', 'poder', 'decir', 'ir', 'ver',
  'dar', 'saber', 'querer', 'llegar', 'pasar',
  'deber', 'poner', 'parecer', 'quedar', 'creer',
  'hablar', 'llevar', 'dejar', 'seguir', 'encontrar',
  'llamar', 'venir', 'pensar', 'salir', 'volver',
  'tomar', 'conocer', 'vivir', 'sentir', 'trabajar',
];

const ES_ACCENTS = [
  'más', 'está', 'también', 'sí', 'qué', 'día', 'año', 'niño', 'español', 'mañana',
  'después', 'aquí', 'así', 'había', 'podía', 'tenía', 'será', 'están', 'según', 'país',
  'café', 'música', 'rápido', 'fácil', 'difícil', 'último', 'próximo', 'número', 'público', 'corazón',
  'razón', 'canción', 'acción', 'información', 'sueño', 'pequeño', 'otoño', 'señor', 'compañero', 'pingüino',
];

const ES_SENTENCES = [
  'El día empieza muy bien con un buen café.',
  'Hoy practico español rápido con el teclado KASROZ.',
  'La práctica diaria hace que los dedos fluyan solos.',
  '¿Puedes ayudarme un momento con esta pregunta?',
  'Mañana vamos todos juntos a caminar por la ciudad.',
  'Cada palabra nueva se vuelve más fácil con tiempo!',
  'Me gusta mucho aprender idiomas y escribir rápido.',
  '¿Dónde está el libro que dejaste sobre la mesa?',
];

/* ==================== FRANÇAIS (FR) ==================== */
const FR_TOP_25 = [
  'de', 'la', 'le', 'et', 'les',
  'des', 'en', 'un', 'du', 'une',
  'que', 'est', 'pour', 'qui', 'dans',
  'par', 'plus', 'pas', 'au', 'sur',
  'ne', 'se', 'ce', 'il', 'sont',
];

const FR_TOP_70 = [
  'avec', 'tout', 'faire', 'son', 'mais',
  'nous', 'comme', 'ou', 'si', 'leur',
  'elle', 'bien', 'sans', 'être', 'avoir',
  'je', 'tu', 'vous', 'ils', 'elles',
  'très', 'aussi', 'même', 'tout', 'tous',
  'cette', 'ces', 'mon', 'ton', 'notre',
  'votre', 'qui', 'quoi', 'où', 'quand',
  'comment', 'pourquoi', 'donc', 'alors', 'déjà',
  'encore', 'toujours', 'jamais', 'rien', 'peu',
];

const FR_TOP_140 = [
  'temps', 'jour', 'année', 'monde', 'vie',
  'homme', 'femme', 'enfant', 'ami', 'famille',
  'maison', 'ville', 'pays', 'eau', 'pain',
  'café', 'livre', 'travail', 'place', 'heure',
  'nuit', 'matin', 'soir', 'semaine', 'mois',
  'aller', 'voir', 'savoir', 'pouvoir', 'vouloir',
  'devoir', 'venir', 'dire', 'prendre', 'donner',
  'parler', 'aimer', 'passer', 'mettre', 'trouver',
  'rester', 'croire', 'penser', 'écrire', 'lire',
  'grand', 'petit', 'bon', 'nouveau', 'beau',
  'jeune', 'vieux', 'long', 'court', 'rapide',
  'simple', 'clair', 'vrai', 'libre', 'seul',
  'après', 'avant', 'entre', 'sous', 'vers',
  'chez', 'depuis', 'pendant', 'contre', 'selon',
];

const FR_ACCENTS = [
  'être', 'très', 'déjà', 'où', 'même', 'après', 'année', 'café', 'écrire', 'français',
  'ça', 'garçon', 'leçon', 'façon', 'reçu', 'aperçu', 'été', 'idée', 'journée', 'soirée',
  'mère', 'père', 'frère', 'près', 'fenêtre', 'fête', 'tête', 'bientôt', 'plutôt', 'côté',
  'sûr', 'goût', 'août', 'voilà', 'là', 'début', 'réponse', 'problème', 'système', 'numéro',
];

const FR_SENTENCES = [
  'Bonjour! La journée commence bien avec un bon café.',
  'Je pratique le clavier KASROZ chaque matin en français.',
  'Avec un peu de patience, les gestes deviennent naturels.',
  'Peux-tu me donner ton avis sur cette nouvelle idée?',
  'Demain, nous allons ensemble faire un tour en ville.',
  'Chaque mot maîtrisé rend la frappe encore plus fluide!',
  'Où est le livre que tu as lu hier soir?',
  'C’est très simple quand on connaît bien le chemin.',
];

/* ==================== ITALIANO (IT) ==================== */
const IT_TOP_25 = [
  'di', 'il', 'la', 'che', 'in',
  'per', 'un', 'non', 'sono', 'con',
  'si', 'una', 'da', 'le', 'ma',
  'lo', 'come', 'al', 'più', 'del',
  'su', 'anche', 'ha', 'se', 'io',
];

const IT_TOP_70 = [
  'questo', 'questa', 'quello', 'tutto', 'tutti',
  'molto', 'bene', 'fare', 'essere', 'avere',
  'dire', 'andare', 'vedere', 'sapere', 'potere',
  'volere', 'dovere', 'stare', 'venire', 'dare',
  'chi', 'cosa', 'dove', 'quando', 'perché',
  'ora', 'sempre', 'mai', 'ancora', 'già',
  'solo', 'prima', 'dopo', 'tra', 'senza',
  'sotto', 'sopra', 'qui', 'lì', 'così',
  'noi', 'voi', 'loro', 'mio', 'tuo',
];

const IT_TOP_140 = [
  'tempo', 'anno', 'giorno', 'volta', 'vita',
  'casa', 'mondo', 'uomo', 'donna', 'amico',
  'famiglia', 'lavoro', 'città', 'paese', 'acqua',
  'caffè', 'pane', 'libro', 'strada', 'notte',
  'mattina', 'sera', 'settimana', 'mese', 'mano',
  'parlare', 'pensare', 'trovare', 'sentire', 'prendere',
  'portare', 'lasciare', 'passare', 'credere', 'scrivere',
  'leggere', 'imparare', 'giocare', 'vivere', 'aprire',
  'grande', 'piccolo', 'buono', 'nuovo', 'bello',
  'lungo', 'breve', 'veloce', 'lento', 'chiaro',
  'facile', 'difficile', 'vero', 'libero', 'felice',
  'insieme', 'subito', 'presto', 'tardi', 'spesso',
  'meglio', 'ottimo', 'giusto', 'pronto', 'sicuro',
];

const IT_ACCENTS = [
  'più', 'perché', 'già', 'così', 'città', 'caffè', 'lì', 'là', 'però', 'può',
  'sarà', 'farà', 'verità', 'libertà', 'felicità', 'qualità', 'università', 'attività', 'velocità', 'facilità',
  'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'perciò', 'finché', 'poiché', 'benché', 'cioè',
];

const IT_SENTENCES = [
  'Buongiorno! La giornata inizia bene con un caffè.',
  'Oggi imparo a scrivere veloce in italiano su KASROZ.',
  'Con un po di pratica ogni gesto diventa naturale.',
  'Puoi aiutarmi un attimo con questa domanda?',
  'Domani andiamo insieme a fare una passeggiata in città.',
  'Ogni parola nuova migliora il tuo ritmo ogni giorno!',
  'Dove hai lasciato il libro nuovo sul tavolo?',
];

/* ==================== PORTUGUÊS (PT) ==================== */
const PT_TOP_25 = [
  'de', 'que', 'do', 'da', 'em',
  'um', 'para', 'com', 'não', 'uma',
  'os', 'no', 'se', 'na', 'por',
  'mais', 'as', 'dos', 'como', 'mas',
  'foi', 'ao', 'ele', 'das', 'tem',
];

const PT_TOP_70 = [
  'seu', 'sua', 'ou', 'ser', 'quando',
  'muito', 'há', 'nos', 'já', 'está',
  'eu', 'também', 'só', 'pelo', 'pela',
  'até', 'isso', 'ela', 'entre', 'era',
  'depois', 'sem', 'mesmo', 'aos', 'ter',
  'seus', 'quem', 'nas', 'me', 'esse',
  'eles', 'estão', 'você', 'tinha', 'foram',
  'essa', 'num', 'nem', 'suas', 'meu',
  'minha', 'têm', 'numa', 'pelos', 'elas',
];

const PT_TOP_140 = [
  'tempo', 'ano', 'dia', 'vez', 'vida',
  'casa', 'mundo', 'país', 'cidade', 'água',
  'café', 'pão', 'livro', 'trabalho', 'lugar',
  'hora', 'noite', 'manhã', 'tarde', 'semana',
  'mês', 'mão', 'amigo', 'família', 'pessoa',
  'fazer', 'poder', 'dizer', 'ir', 'ver',
  'dar', 'saber', 'querer', 'chegar', 'passar',
  'ficar', 'falar', 'levar', 'deixar', 'encontrar',
  'vir', 'pensar', 'sair', 'voltar', 'viver',
  'sentir', 'trabalhar', 'aprender', 'escrever', 'ler',
  'grande', 'pequeno', 'bom', 'novo', 'belo',
  'longo', 'curto', 'rápido', 'claro', 'fácil',
  'simples', 'certo', 'livre', 'juntos', 'sempre',
  'agora', 'hoje', 'amanhã', 'aqui', 'onde',
];

const PT_ACCENTS = [
  'não', 'está', 'também', 'você', 'já', 'só', 'até', 'há', 'estão', 'têm',
  'manhã', 'amanhã', 'pão', 'mão', 'coração', 'ação', 'razão', 'informação', 'solução', 'lição',
  'português', 'inglês', 'mês', 'três', 'café', 'água', 'família', 'país', 'rápido', 'fácil',
  'difícil', 'próximo', 'último', 'número', 'público', 'música', 'história', 'memória', 'vitória', 'saúde',
];

const PT_SENTENCES = [
  'Bom dia! O dia começa muito bem com um café.',
  'Hoje treino português rápido no teclado KASROZ.',
  'Com prática diária os dedos fluem sem pensar.',
  'Você pode me ajudar um minuto com esta pergunta?',
  'Amanhã vamos todos juntos passear pela cidade.',
  'Cada palavra dominada deixa a digitação mais rápida!',
  'Onde está o livro novo que ficou sobre a mesa?',
];

/* ==================== BUILDERS ==================== */
function makeCurriculum({
  langCode,
  top25,
  top70,
  top140,
  top250 = null,
  accents = null,
  clusters = null,
  sentences,
  accentLabelDe,
  accentLabelEn,
  accentTipDe,
  accentTipEn,
  customPlaceholderDe,
  customPlaceholderEn,
}) {
  const stages = [];
  let tier = 1;

  stages.push({
    id: `${langCode}_top25`,
    tier: tier++,
    titleDe: `Stufe ${tier - 1} · Top 25 Kernwörter`,
    titleEn: `Stage ${tier - 1} · Top 25 Core Words`,
    subtitleDe: 'Die 25 häufigsten Wörter — starte hier im Zentrum von KASROZ',
    subtitleEn: 'The 25 most frequent words — start here in KASROZ’s core',
    words: top25,
    mode: 'words',
    recommendedCount: 25,
    tipDe: `Starte mit den 25 häufigsten Wörtern (${top25.slice(0, 5).join(', ')}…). 10× mit Hilfe, dann 5× schnell ohne Hilfe.`,
    tipEn: `Start with the 25 most common words (${top25.slice(0, 5).join(', ')}…). 10× guided, then 5× fast without help.`,
  });

  stages.push({
    id: `${langCode}_top70`,
    tier: tier++,
    titleDe: `Stufe ${tier - 1} · Top 26–70 Alltagsbasis`,
    titleEn: `Stage ${tier - 1} · Top 26–70 Everyday Base`,
    subtitleDe: 'Häufige Verben, Pronomen und Bindewörter',
    subtitleEn: 'Essential verbs, pronouns, and connectors',
    words: top70,
    mode: 'words',
    recommendedCount: 30,
    tipDe: 'Erweitert deinen Wisch-Radius über alle 5 KASROZ-Reihen.',
    tipEn: 'Expands your glide reach across all 5 KASROZ rows.',
  });

  stages.push({
    id: `${langCode}_top140`,
    tier: tier++,
    titleDe: `Stufe ${tier - 1} · Top 71–140 Häufige Wörter`,
    titleEn: `Stage ${tier - 1} · Top 71–140 Frequent Words`,
    subtitleDe: 'Grundverben, Alltagsnomen und Zeitwörter',
    subtitleEn: 'Core verbs, everyday nouns, and time expressions',
    words: top140,
    mode: 'words',
    recommendedCount: 30,
    tipDe: 'Trainiert längere Wischpfade und flüssige Übergänge.',
    tipEn: 'Builds longer glide shapes and smooth row transitions.',
  });

  if (top250) {
    stages.push({
      id: `${langCode}_top250`,
      tier: tier++,
      titleDe: `Stufe ${tier - 1} · Top 141–250 Wortschatz`,
      titleEn: `Stage ${tier - 1} · Top 141–250 Vocabulary`,
      subtitleDe: 'Breiter Alltagswortschatz über alle 26 Buchstaben',
      subtitleEn: 'Broad everyday vocabulary across all 26 letters',
      words: top250,
      mode: 'words',
      recommendedCount: 30,
      tipDe: 'Deckt alle Ecken von KASROZ sicher ab (w, v, x, j, q, y).',
      tipEn: 'Exercises every corner of KASROZ (w, v, x, j, q, y).',
    });
  }

  if (accents) {
    stages.push({
      id: `${langCode}_accents`,
      tier: tier++,
      titleDe: `Stufe ${tier - 1} · ${accentLabelDe}`,
      titleEn: `Stage ${tier - 1} · ${accentLabelEn}`,
      subtitleDe: accentTipDe,
      subtitleEn: accentTipEn,
      words: accents,
      mode: 'words',
      recommendedCount: 25,
      tipDe: accentTipDe,
      tipEn: accentTipEn,
    });
  }

  if (clusters) {
    stages.push({
      id: `${langCode}_clusters`,
      tier: tier++,
      titleDe: `Stufe ${tier - 1} · Typische Cluster`,
      titleEn: `Stage ${tier - 1} · Signature Clusters`,
      subtitleDe: 'Häufige Buchstabenkombinationen rhythmisch meistern',
      subtitleEn: 'Master high-frequency letter combinations',
      words: clusters,
      mode: 'words',
      recommendedCount: 30,
      tipDe: 'Achte auf wiederkehrende geometrische Muster auf KASROZ.',
      tipEn: 'Feel the recurring geometric patterns across KASROZ.',
    });
  }

  stages.push({
    id: `${langCode}_sentences`,
    tier: tier++,
    titleDe: `Stufe ${tier - 1} · Echte Sätze`,
    titleEn: `Stage ${tier - 1} · Real Sentences`,
    subtitleDe: 'Fließtext mit Satzzeichen (! ? , .) direkt auf KASROZ',
    subtitleEn: 'Natural sentences with KASROZ punctuation (! ? , .)',
    sentences,
    mode: 'sentences',
    recommendedCount: 5,
    tipDe: 'Satzzeichen liegen bei KASROZ direkt am Rand: ! ? oben, , . unten.',
    tipEn: 'Punctuation sits right on KASROZ’s frame: ! ? on Row 1, , . on Row 5.',
  });

  const allWords = [
    ...top25,
    ...top70,
    ...top140,
    ...(top250 || []),
    ...(accents || []),
    ...(clusters || []),
  ];

  stages.push({
    id: 'adaptive',
    tier: tier++,
    titleDe: `Stufe ${tier - 1} · Smart SRS & Problemwörter`,
    titleEn: `Stage ${tier - 1} · Smart SRS & Problem Words`,
    subtitleDe: 'Spaced Repetition: wiederholt fällige & schwerste Wörter gezielt',
    subtitleEn: 'Spaced Repetition: prioritizes overdue & hardest words',
    words: allWords,
    mode: 'adaptive',
    recommendedCount: 25,
    tipDe: 'Smart-SRS trainiert zuerst deine gestarteten Problemwörter und fällige Wiederholungen.',
    tipEn: 'Smart SRS prioritizes your active problem words and overdue reviews first.',
  });

  stages.push({
    id: 'custom',
    tier: tier++,
    titleDe: customPlaceholderDe || 'Eigener Text / Freies Üben',
    titleEn: customPlaceholderEn || 'Custom Text / Free Practice',
    subtitleDe: 'Füge beliebigen Text zum Üben ein',
    subtitleEn: 'Paste any text you want to practice',
    words: [],
    mode: 'custom',
    recommendedCount: 20,
    tipDe: 'Füge deinen eigenen Text zum freien Üben ein.',
    tipEn: 'Paste any text of your choice to practice freely.',
  });

  // Build frequency-ranked dictionary for this language's swipe decoder
  const seen = new Map();
  const sentenceWords = sentences.flatMap((s) =>
    s.replace(/[!?.,;:¿¡„“"'’()]/g, ' ').split(/\s+/).filter(Boolean)
  );
  let rank = 1;
  for (const raw of [...allWords, ...sentenceWords]) {
    const lower = raw.toLowerCase();
    if (!seen.has(lower)) {
      seen.set(lower, { word: lower, rank: rank++ });
    }
  }

  return {
    curriculum: stages,
    dictionary: Array.from(seen.values()),
  };
}

export const EXTRA_LANGUAGE_PACKS = {
  en: makeCurriculum({
    langCode: 'en',
    top25: EN_TOP_25,
    top70: EN_TOP_70,
    top140: EN_TOP_140,
    top250: EN_TOP_250,
    clusters: EN_CLUSTERS,
    sentences: EN_SENTENCES,
  }),
  es: makeCurriculum({
    langCode: 'es',
    top25: ES_TOP_25,
    top70: ES_TOP_70,
    top140: ES_TOP_140,
    accents: ES_ACCENTS,
    sentences: ES_SENTENCES,
    accentLabelDe: 'Akzente & ñ (á, é, í, ó, ú, ñ)',
    accentLabelEn: 'Accents & ñ (á, é, í, ó, ú, ñ)',
    accentTipDe: 'Beim Wischen über Basis-Tasten gleiten — beim Tippen lang drücken oder ñáé nutzen.',
    accentTipEn: 'Glide base keys when swiping — long-press or tap ñáé when tapping.',
  }),
  fr: makeCurriculum({
    langCode: 'fr',
    top25: FR_TOP_25,
    top70: FR_TOP_70,
    top140: FR_TOP_140,
    accents: FR_ACCENTS,
    sentences: FR_SENTENCES,
    accentLabelDe: 'Akzente & ç (é, è, ê, à, ç, ô)',
    accentLabelEn: 'Accents & ç (é, è, ê, à, ç, ô)',
    accentTipDe: 'Beim Wischen über Basis-Tasten gleiten — beim Tippen lang drücken oder éèç nutzen.',
    accentTipEn: 'Glide base keys when swiping — long-press or tap éèç when tapping.',
  }),
  it: makeCurriculum({
    langCode: 'it',
    top25: IT_TOP_25,
    top70: IT_TOP_70,
    top140: IT_TOP_140,
    accents: IT_ACCENTS,
    sentences: IT_SENTENCES,
    accentLabelDe: 'Akzente (à, è, é, ì, ò, ù)',
    accentLabelEn: 'Accents (à, è, é, ì, ò, ù)',
    accentTipDe: 'Beim Wischen über Basis-Tasten gleiten — beim Tippen lang drücken oder àèì nutzen.',
    accentTipEn: 'Glide base keys when swiping — long-press or tap àèì when tapping.',
  }),
  pt: makeCurriculum({
    langCode: 'pt',
    top25: PT_TOP_25,
    top70: PT_TOP_70,
    top140: PT_TOP_140,
    accents: PT_ACCENTS,
    sentences: PT_SENTENCES,
    accentLabelDe: 'Diakritika (ã, õ, ç, á, é, ê)',
    accentLabelEn: 'Diacritics (ã, õ, ç, á, é, ê)',
    accentTipDe: 'Beim Wischen über Basis-Tasten gleiten — beim Tippen lang drücken oder ãõç nutzen.',
    accentTipEn: 'Glide base keys when swiping — long-press or tap ãõç when tapping.',
  }),
};
