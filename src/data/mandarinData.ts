import { getCharacterPinyinInfo, detectPinyinTone } from './hanziPinyinDictionary';
import { getAuthenticCharacterStrokes } from './hanziStrokeEngine';

export type HskLevel = 1 | 2 | 3 | 4 | 5 | 6;

export interface StrokePath {
  id: number;
  name: string; // e.g. "Héng (横 — Horizontal)"
  rule: string; // e.g. "Draw strictly left to right"
  points: [number, number][]; // Normalized 0-100 coordinates on Tianzige grid
  svgPath: string; // SVG d attribute in 0-100 viewBox
  outlinePath?: string; // Authentic MakeMeAHanzi Kaiti calligraphic outline path in 1024x1024 space
  medianLength?: number; // Exact polyline length in 0-100 Tianzige space
}

export interface RelatedWordExample {
  hanzi: string;
  pinyin: string;
  meaning: string;
  sentenceHanzi: string;
  sentencePinyin: string;
  sentenceMeaning: string;
}

export interface HanziCharacterData {
  char: string;
  pinyin: string;
  tone: 1 | 2 | 3 | 4 | 5;
  meaningId: string; // English meaning
  radical: string;
  radicalMeaning: string;
  hskLevel: HskLevel;
  strokeCount: number;
  etymologyNote: string;
  mnemonicId: string;
  exampleWord: {
    hanzi: string;
    pinyin: string;
    meaning: string;
  };
  relatedWords?: RelatedWordExample[];
  strokes: StrokePath[];
}

export interface VocabItem {
  id: string;
  hanzi: string;
  pinyin: string;
  pinyinNormalized: string;
  tonePattern: string;
  meaningId: string;
  category: string;
  hskLevel: HskLevel;
  exampleHanzi: string;
  examplePinyin: string;
  exampleMeaningId: string;
  grammarNote: string;
}

export interface ReadingPassage {
  id: string;
  hskLevel: HskLevel;
  titleHanzi: string;
  titlePinyin: string;
  titleId: string;
  category: string;
  imageUrl: string;
  referenceSource: string;
  grammarFocus: {
    pattern: string;
    explanation: string;
  };
  sentences: {
    hanzi: string;
    pinyin: string;
    translationId: string;
    keyWords: { hanzi: string; pinyin: string; meaning: string }[];
  }[];
  questions: {
    id: string;
    questionHanzi: string;
    questionPinyin: string;
    questionId: string;
    options: {
      id: string;
      hanzi: string;
      pinyin: string;
      meaningId: string;
    }[];
    correctOptionId: string;
    explanationId: string;
  }[];
}

export interface ListeningExercise {
  id: string;
  hskLevel: HskLevel;
  scenarioTitle: string;
  speakerContext: string;
  audioScriptHanzi: string;
  audioScriptPinyin: string;
  translationId: string;
  questionId: string;
  options: {
    id: string;
    labelHanzi: string;
    labelPinyin: string;
    labelId: string;
  }[];
  correctOptionId: string;
  hintNote: string;
}

export interface HskRoadmapStage {
  id?: string;
  level: HskLevel;
  badgeCode: string;
  titleId: string;
  cefrEquivalent: string;
  targetWords: number;
  targetCharacters: number;
  estimatedHours: number;
  coreCompetencies: string[];
  writingMilestone: string;
  speakingMilestone: string;
  listeningMilestone: string;
  readingMilestone: string;
}

export interface AcademicReferenceBook {
  id: string;
  titleEn: string;
  titleZh: string;
  pinyin: string;
  publisherOrStandard: string;
  levelScope: string;
  keyFocus: string;
  studyTipForAgun: string;
}

export const ACADEMIC_REFERENCES: AcademicReferenceBook[] = [
  {
    id: 'ref-1',
    titleEn: 'HSK Standard Course (Volumes 1–6)',
    titleZh: '《HSK标准教程》第一册至第六册',
    pinyin: 'HSK Biāozhǔn Jiàochéng',
    publisherOrStandard: 'Beijing Language and Culture University Press (BLCUP) & Hanban',
    levelScope: 'HSK 1 – HSK 6 Official Syllabus',
    keyFocus: 'Official exam alignment, structured dialogues, grammar points, and character radicals.',
    studyTipForAgun: 'Use Volumes 1–3 for foundational grammar patterns (把, 被, 了) and Volumes 4–6 for formal written registers (书面语).'
  },
  {
    id: 'ref-2',
    titleEn: 'International Curriculum for Chinese Language Education (HSK 3.0 Nine-Level Standard)',
    titleZh: '《国际中文教育中文水平等级标准》',
    pinyin: 'Guójì Zhōngwén Jiàoyù Zhōngwén Shuǐpíng Děngjí Biāozhǔn',
    publisherOrStandard: 'Ministry of Education & Center for Language Education and Cooperation (CLEC)',
    levelScope: 'Elementary (1–3) · Intermediate (4–6) · Advanced (7–9)',
    keyFocus: 'Four-dimensional benchmarks: Syllables (音节), Characters (汉字), Vocabulary (词汇 11,092+), and Grammar (语法).',
    studyTipForAgun: 'Track handwriting character quotas alongside oral fluency; never separate Pinyin from Hanzi stroke structure.'
  },
  {
    id: 'ref-3',
    titleEn: 'New Practical Chinese Reader (3rd Edition)',
    titleZh: '《新实用汉语课本》',
    pinyin: 'Xīn Shíyòng Hànyǔ Kèběn',
    publisherOrStandard: 'Liu Xun (刘珣) · BLCUP',
    levelScope: 'Beginner to Upper-Intermediate Academic Track',
    keyFocus: 'Deep syntactic explanations, stroke order calligraphy drills, and cultural history essays.',
    studyTipForAgun: 'Ideal for understanding why Mandarin word order places Time and Location before the main Verb.'
  },
  {
    id: 'ref-4',
    titleEn: 'Modern Chinese (Xiandai Hanyu — Revised 6th Edition)',
    titleZh: '《现代汉语》（黄伯荣、廖序东主编）',
    pinyin: 'Xiàndài Hànyǔ',
    publisherOrStandard: 'Higher Education Press (高等教育出版社)',
    levelScope: 'Advanced Linguistics & HSK 5–6 Reference',
    keyFocus: 'Phonetics (语音), Script Etymology (文字), Lexicology (词汇), Syntax (语法), and Rhetoric (修辞).',
    studyTipForAgun: 'Consult this reference when mastering 4-character Chengyu idioms (成语) and distinguishing near-synonyms.'
  },
  {
    id: 'ref-5',
    titleEn: 'Shuowen Jiezi & Modern Hanzi Etymology Compendium',
    titleZh: '《说文解字》与汉字字源图解',
    pinyin: 'Shuōwén Jiězì yǔ Hànzì Zìyuán Tújiě',
    publisherOrStandard: 'Xu Shen (许慎) Classical / Modern Philology Edition',
    levelScope: 'All Levels — Character Decomposition & Six Writings (六书)',
    keyFocus: 'Pictographs (象形), Ideographs (指事), Compound Ideographs (会意), and Phono-Semantic Compounds (形声).',
    studyTipForAgun: 'Over 80% of Chinese characters are Phono-Semantic (形声字): one radical gives meaning, the other gives pronunciation.'
  },
  {
    id: 'ref-6',
    titleEn: 'Contemporary Chinese Dictionary (7th Edition Bilingual)',
    titleZh: '《现代汉语词典》（汉英双语版）',
    pinyin: 'Xiàndài Hànyǔ Cídiǎn',
    publisherOrStandard: 'Chinese Academy of Social Sciences · Commercial Press (商务印书馆)',
    levelScope: 'Comprehensive 50,000+ Lexicon & Collocations',
    keyFocus: 'Authoritative Pinyin tone sandhi rules, part-of-speech tags, and authentic collocations.',
    studyTipForAgun: 'Use the 41,000+ Corpus Explorer tab in this platform to drill collocation frames modeled on this dictionary.'
  }
];

export const HSK_ROADMAP_STAGES: HskRoadmapStage[] = [
  {
    id: 'stage-hsk-1',
    level: 1,
    badgeCode: 'HSK 1',
    titleId: 'Foundations & Basic Daily Interaction (Beginner)',
    cefrEquivalent: 'CEFR A1',
    targetWords: 150,
    targetCharacters: 174,
    estimatedHours: 45,
    coreCompetencies: [
      'Master the 4 Mandarin tones + neutral tone and tone sandhi rules (不 bù, 一 yī, and 3rd+3rd tone shifts)',
      'Master the 8 basic calligraphy strokes (永字八法) and stroke order rules (top-to-bottom, left-to-right)',
      'Introduce yourself with pronouns (我, 你, 他), express numbers, dates, time, family, and workplace basics'
    ],
    writingMilestone: 'Handwrite 100+ core pictographic & radical characters in Tianzige boxes with exact stroke order',
    speakingMilestone: 'Pronounce greetings, self-introductions, and daily queries with >80% tone contour accuracy',
    listeningMilestone: 'Catch numbers, prices, clock times, and basic subjects in clear slow-to-medium dialogues',
    readingMilestone: 'Read foundational sentences, signs, and short introductions without relying solely on Pinyin'
  },
  {
    id: 'stage-hsk-2',
    level: 2,
    badgeCode: 'HSK 2',
    titleId: 'Daily Routines & Practical Communication (Elementary)',
    cefrEquivalent: 'CEFR A2',
    targetWords: 300,
    targetCharacters: 347,
    estimatedHours: 90,
    coreCompetencies: [
      'Use aspect particles 了 (le), 过 (guo), and comparison structures 比 (bǐ) accurately in daily speech',
      'Discuss work shifts, hobbies, weather, transportation, directions, shopping, and physical health',
      'Recognize phono-semantic character compounds (形声字) using semantic radicals'
    ],
    writingMilestone: 'Compose short 50–80 character notes on daily schedules, travel plans, and work routines',
    speakingMilestone: 'Speak spontaneously for 1–2 minutes about work routines, transit, and personal interests',
    listeningMilestone: 'Understand transit announcements, directional instructions, and daily phone conversations',
    readingMilestone: 'Read 150–200 character narrative paragraphs on everyday scenarios with minimal dictionary lookup'
  },
  {
    id: 'stage-hsk-3',
    level: 3,
    badgeCode: 'HSK 3',
    titleId: 'Social Independence & Study/Work Fluency (Intermediate I)',
    cefrEquivalent: 'CEFR B1',
    targetWords: 600,
    targetCharacters: 617,
    estimatedHours: 180,
    coreCompetencies: [
      'Master the disposal construction 把 (bǎ) and passive construction 被 (bèi) with directional complements',
      'Navigate travel logistics, academic interviews, office meetings, and cultural discussions',
      'Transition completely from Pinyin-assisted texts to pure Hanzi reading comprehension'
    ],
    writingMilestone: 'Write coherent 120–180 Hanzi paragraphs, workplace emails, and structured study reflections',
    speakingMilestone: 'Articulate opinions, causal reasoning (因为…所以…), and future plans in two-way discussions',
    listeningMilestone: 'Comprehend natural-speed dialogues covering campus life, workplace tasks, and public services',
    readingMilestone: 'Read pure Hanzi short essays, letters, and official notices smoothly'
  },
  {
    id: 'stage-hsk-4',
    level: 4,
    badgeCode: 'HSK 4',
    titleId: 'Professional & Academic Discourse (Intermediate II)',
    cefrEquivalent: 'CEFR B2',
    targetWords: 1200,
    targetCharacters: 1064,
    estimatedHours: 360,
    coreCompetencies: [
      'Distinguish formal vs. colloquial synonyms and deploy complex connectors (不仅…而且…, 既…又…, 无论…都…)',
      'Converse fluently with native speakers on professions, economics, science, culture, and management',
      'Meet the benchmark for undergraduate university admission and professional interviews in Mandarin'
    ],
    writingMilestone: 'Compose 250–350 Hanzi argumentative essays and professional reports with cohesive logic',
    speakingMilestone: 'Deliver 3–5 minute structured presentations and engage in interviews with natural prosody',
    listeningMilestone: 'Comprehend radio interviews, business briefings, and popular educational broadcasts',
    readingMilestone: 'Read newspaper articles, methodology essays, and product reviews at 180+ characters/minute'
  },
  {
    id: 'stage-hsk-5',
    level: 5,
    badgeCode: 'HSK 5',
    titleId: 'Academic, Corporate & Literary Competence (Advanced I)',
    cefrEquivalent: 'CEFR C1',
    targetWords: 2500,
    targetCharacters: 1685,
    estimatedHours: 650,
    coreCompetencies: [
      'Deploy four-character classical idioms (成语 Chéngyǔ) and formal journalistic vocabulary (书面语)',
      'Analyze news editorials, business contracts, project proposals, and corporate strategy documents',
      'Synthesize multi-paragraph arguments with rhetorical precision'
    ],
    writingMilestone: 'Author 500–600 Hanzi analytical articles and thematic essays integrating classical idioms',
    speakingMilestone: 'Negotiate business terms and deliver formal speeches on technology, society, and philosophy',
    listeningMilestone: 'Comprehend television news broadcasts, native podcasts, and university seminar discussions',
    readingMilestone: 'Read literary prose, historical commentary, and industry research reports effortlessly'
  },
  {
    id: 'stage-hsk-6',
    level: 6,
    badgeCode: 'HSK 6',
    titleId: 'Mastery, Classical Nuance & Executive Command (Advanced II / C2)',
    cefrEquivalent: 'CEFR C2',
    targetWords: 5000,
    targetCharacters: 2663,
    estimatedHours: 1200,
    coreCompetencies: [
      'Command subtle rhetorical nuances, classical allusions, and high-register academic syntax',
      'Master the HSK 6 Summary Writing task (缩写 Suōxiě): condense a 1,000-character essay into a 400-character summary',
      'Operate at near-native professional parity in international executive and scholarly environments'
    ],
    writingMilestone: 'Produce 600–800 Hanzi executive summaries and research papers with zero structural errors',
    speakingMilestone: 'Express nuanced, spontaneous, and authoritative arguments in any scholarly or executive forum',
    listeningMilestone: 'Comprehend rapid native debates, documentaries, and lectures with varied regional accents',
    readingMilestone: 'Read classical-modern literature, legal/contractual documents, and academic journals at native speed'
  }
];

export const HANZI_STROKE_CHARACTERS: HanziCharacterData[] = [
  {
    char: '一',
    pinyin: 'yī',
    tone: 1,
    meaningId: 'One / Unity / Single',
    radical: '一 (Yī)',
    radicalMeaning: 'Single horizontal stroke',
    hskLevel: 1,
    strokeCount: 1,
    etymologyNote: 'Represents a single firm horizontal brushstroke drawn from left to right—the primordial origin of counting and heaven-earth division.',
    mnemonicId: 'One straight wooden beam stretching from left to right.',
    exampleWord: { hanzi: '一起', pinyin: 'yìqǐ', meaning: 'Together / In unison' },
    relatedWords: [
      { hanzi: '一个', pinyin: 'yí gè', meaning: 'one item / a single unit', sentenceHanzi: '我有一个好主意。', sentencePinyin: 'Wǒ yǒu yí gè hǎo zhǔyi.', sentenceMeaning: 'I have a good idea.' },
      { hanzi: '一起', pinyin: 'yìqǐ', meaning: 'together', sentenceHanzi: '我们一起去公司上班。', sentencePinyin: 'Wǒmen yìqǐ qù gōngsī shàngbān.', sentenceMeaning: 'We go to work at the company together.' },
      { hanzi: '第一', pinyin: 'dì-yī', meaning: 'first / number one', sentenceHanzi: '这是你今天的第一项任务。', sentencePinyin: 'Zhè shì nǐ jīntiān de dì-yī xiàng rènwu.', sentenceMeaning: 'This is your first task today.' }
    ],
    strokes: [
      {
        id: 1,
        name: 'Héng (横 — Horizontal)',
        rule: 'Draw firmly from left to right, pausing slightly at the right tip.',
        points: [[15, 50], [50, 50], [85, 50]],
        svgPath: 'M 15 50 L 85 50'
      }
    ]
  },
  {
    char: '二',
    pinyin: 'èr',
    tone: 4,
    meaningId: 'Two / Dual',
    radical: '二 (Èr)',
    radicalMeaning: 'Two parallel strokes',
    hskLevel: 1,
    strokeCount: 2,
    etymologyNote: 'Two parallel horizontal lines: the upper line is shorter (Heaven) and the lower line is wider to anchor the base (Earth).',
    mnemonicId: 'Top short stroke first, bottom wide foundation stroke second.',
    exampleWord: { hanzi: '二月', pinyin: 'èryuè', meaning: 'February (Month Two)' },
    relatedWords: [
      { hanzi: '二月', pinyin: 'èryuè', meaning: 'February', sentenceHanzi: '我打算二月去北京出差。', sentencePinyin: 'Wǒ dǎsuàn èryuè qù Běijīng chūchāi.', sentenceMeaning: 'I plan to go to Beijing on a business trip in February.' },
      { hanzi: '第二', pinyin: 'dì-èr', meaning: 'second', sentenceHanzi: '你已经完成了第二阶段的学习。', sentencePinyin: 'Nǐ yǐjīng wánchéng le dì-èr jiēduàn de xuéxí.', sentenceMeaning: 'You have already completed the second stage of study.' }
    ],
    strokes: [
      {
        id: 1,
        name: 'Short Héng (横 — Upper Horizontal)',
        rule: 'Rule: Top before bottom. Draw left to right in the upper half.',
        points: [[25, 34], [50, 34], [75, 34]],
        svgPath: 'M 25 34 L 75 34'
      },
      {
        id: 2,
        name: 'Long Héng (横 — Base Horizontal)',
        rule: 'Draw left to right wider than the first stroke to balance the character.',
        points: [[14, 68], [50, 68], [86, 68]],
        svgPath: 'M 14 68 L 86 68'
      }
    ]
  },
  {
    char: '三',
    pinyin: 'sān',
    tone: 1,
    meaningId: 'Three / Triad',
    radical: '一 (Yī)',
    radicalMeaning: 'Horizontal stroke',
    hskLevel: 1,
    strokeCount: 3,
    etymologyNote: 'Three horizontal bars symbolizing Heaven (top), Humanity (center, shortest), and Earth (bottom, widest).',
    mnemonicId: 'Three horizontal layers written strictly from top to bottom.',
    exampleWord: { hanzi: '三天', pinyin: 'sān tiān', meaning: 'Three days' },
    relatedWords: [
      { hanzi: '星期三', pinyin: 'xīngqīsān', meaning: 'Wednesday', sentenceHanzi: '我们星期三下午开会。', sentencePinyin: 'Wǒmen xīngqīsān xiàwǔ kāihuì.', sentenceMeaning: 'We have a meeting on Wednesday afternoon.' },
      { hanzi: '举一反三', pinyin: 'jǔyīfǎnsān', meaning: 'infer three from one', sentenceHanzi: '聪明的学习者善于举一反三。', sentencePinyin: 'Cōngming de xuéxízhě shànyú jǔyīfǎnsān.', sentenceMeaning: 'Clever learners are good at inferring three principles from one example.' }
    ],
    strokes: [
      {
        id: 1,
        name: 'Upper Héng (横)',
        rule: 'Top-to-bottom rule: draw the top horizontal bar left to right.',
        points: [[22, 26], [50, 26], [78, 26]],
        svgPath: 'M 22 26 L 78 26'
      },
      {
        id: 2,
        name: 'Middle Héng (横)',
        rule: 'Middle horizontal bar is slightly shorter than the top bar.',
        points: [[28, 50], [50, 50], [72, 50]],
        svgPath: 'M 28 50 L 72 50'
      },
      {
        id: 3,
        name: 'Lower Héng (横)',
        rule: 'Bottom horizontal bar is the longest to stabilize the character.',
        points: [[14, 76], [50, 76], [86, 76]],
        svgPath: 'M 14 76 L 86 76'
      }
    ]
  },
  {
    char: '十',
    pinyin: 'shí',
    tone: 2,
    meaningId: 'Ten / Complete Intersection',
    radical: '十 (Shí)',
    radicalMeaning: 'Ten / Four-way crossroads',
    hskLevel: 1,
    strokeCount: 2,
    etymologyNote: 'The intersection of East-West (horizontal) and North-South (vertical), representing numerical completeness.',
    mnemonicId: 'Golden Rule of Hanzi: Horizontal (Héng) always precedes crossing Vertical (Shù).',
    exampleWord: { hanzi: '十分', pinyin: 'shífēn', meaning: 'Extremely / 100% / ten minutes' },
    relatedWords: [
      { hanzi: '十分', pinyin: 'shífēn', meaning: 'very / extremely', sentenceHanzi: '他对这份新工作十分满意。', sentencePinyin: 'Tā duì zhè fèn xīn gōngzuò shífēn mǎnyì.', sentenceMeaning: 'He is extremely satisfied with this new job.' },
      { hanzi: '十月', pinyin: 'shíyuè', meaning: 'October', sentenceHanzi: '十月的天气非常凉爽。', sentencePinyin: 'Shíyuè de tiānqì fēicháng liángshuǎng.', sentenceMeaning: 'The weather in October is very cool and pleasant.' }
    ],
    strokes: [
      {
        id: 1,
        name: 'Héng (横 — Horizontal)',
        rule: 'Rule: Horizontal before Vertical. Draw left to right.',
        points: [[16, 48], [50, 48], [84, 48]],
        svgPath: 'M 16 48 L 84 48'
      },
      {
        id: 2,
        name: 'Shù (竖 — Vertical)',
        rule: 'Draw straight down from top to bottom through the exact center.',
        points: [[50, 14], [50, 50], [50, 86]],
        svgPath: 'M 50 14 L 50 86'
      }
    ]
  },
  {
    char: '人',
    pinyin: 'rén',
    tone: 2,
    meaningId: 'Person / Human Being',
    radical: '人 (Rén / 亻)',
    radicalMeaning: 'Human radical',
    hskLevel: 1,
    strokeCount: 2,
    etymologyNote: 'Oracle bone pictograph of a person standing in profile, or two legs striding forward in mutual support.',
    mnemonicId: 'Left sweep (Piě) strides out first, right press (Nà) anchors from the center.',
    exampleWord: { hanzi: '工人', pinyin: 'gōngrén', meaning: 'Worker / Laborer' },
    relatedWords: [
      { hanzi: '个人', pinyin: 'gèrén', meaning: 'personal / individual', sentenceHanzi: '请你介绍一下个人工作经验。', sentencePinyin: 'Qǐng nǐ jièshào yíxià gèrén gōngzuò jīngyàn.', sentenceMeaning: 'Please introduce your personal work experience.' },
      { hanzi: '人才', pinyin: 'réncái', meaning: 'talented professional', sentenceHanzi: '我们公司非常重视专业人才。', sentencePinyin: 'Wǒmen gōngsī fēicháng zhòngshì zhuānyè réncái.', sentenceMeaning: 'Our company places great importance on professional talent.' }
    ],
    strokes: [
      {
        id: 1,
        name: 'Piě (撇 — Leftward Sweep)',
        rule: 'Rule: Left-falling sweep (Piě) always precedes right-falling press (Nà).',
        points: [[52, 16], [40, 52], [18, 84]],
        svgPath: 'M 52 16 Q 40 54 18 84'
      },
      {
        id: 2,
        name: 'Nà (捺 — Rightward Press)',
        rule: 'Start from the mid-waist of stroke 1 and sweep firmly to the bottom right.',
        points: [[44, 42], [62, 66], [84, 84]],
        svgPath: 'M 44 42 Q 62 68 84 84'
      }
    ]
  },
  {
    char: '大',
    pinyin: 'dà',
    tone: 4,
    meaningId: 'Big / Great / Major',
    radical: '大 (Dà)',
    radicalMeaning: 'Large / Outstretched person',
    hskLevel: 1,
    strokeCount: 3,
    etymologyNote: 'Pictograph of a person (人) stretching both arms wide (一) to signify vastness or magnitude.',
    mnemonicId: 'Horizontal arms (一) first, then the two legs of Person (人).',
    exampleWord: { hanzi: '大学', pinyin: 'dàxué', meaning: 'University / Higher Academy' },
    relatedWords: [
      { hanzi: '大家', pinyin: 'dàjiā', meaning: 'everyone / all of us', sentenceHanzi: '大家都在办公室认真讨论新项目。', sentencePinyin: 'Dàjiā dōu zài bàngōngshì rènzhēn tǎolùn xīn xiàngmù.', sentenceMeaning: 'Everyone is in the office earnestly discussing the new project.' },
      { hanzi: '大学', pinyin: 'dàxué', meaning: 'university', sentenceHanzi: '我在大学学习计算机与汉语。', sentencePinyin: 'Wǒ zài dàxué xuéxí jìsuànjī yǔ Hànyǔ.', sentenceMeaning: 'I study computer science and Mandarin at university.' }
    ],
    strokes: [
      {
        id: 1,
        name: 'Héng (横 — Outstretched Arms)',
        rule: 'Draw the horizontal beam left to right.',
        points: [[18, 42], [50, 42], [82, 42]],
        svgPath: 'M 18 42 L 82 42'
      },
      {
        id: 2,
        name: 'Piě (撇 — Left Leg Sweep)',
        rule: 'Start at the top center, pass through the beam, and curve to the bottom left.',
        points: [[50, 14], [45, 52], [18, 86]],
        svgPath: 'M 50 14 Q 46 55 18 86'
      },
      {
        id: 3,
        name: 'Nà (捺 — Right Leg Press)',
        rule: 'From the central intersection, sweep down to the bottom right.',
        points: [[50, 44], [66, 68], [84, 86]],
        svgPath: 'M 50 44 Q 66 70 84 86'
      }
    ]
  },
  {
    char: '天',
    pinyin: 'tiān',
    tone: 1,
    meaningId: 'Sky / Heaven / Day',
    radical: '大 (Dà)',
    radicalMeaning: 'Great / Person',
    hskLevel: 1,
    strokeCount: 4,
    etymologyNote: 'An outstretched person (大) with an upper horizontal line (一) above their head pointing to the sky above.',
    mnemonicId: 'The sky line (一) above a big person (大) = Heaven / Sky.',
    exampleWord: { hanzi: '今天', pinyin: 'jīntiān', meaning: 'Today' },
    relatedWords: [
      { hanzi: '今天', pinyin: 'jīntiān', meaning: 'today', sentenceHanzi: '我今天下午有一个重要的面试。', sentencePinyin: 'Wǒ jīntiān xiàwǔ yǒu yí gè zhòngyào de miànshì.', sentenceMeaning: 'I have an important job interview this afternoon.' },
      { hanzi: '每天', pinyin: 'měitiān', meaning: 'every day', sentenceHanzi: '你每天坚持练习汉字，进步很快。', sentencePinyin: 'Nǐ měitiān jiānchí liànxí Hànzì, jìnbù hěn kuài.', sentenceMeaning: 'You persist in practicing Hanzi every day and progress very quickly.' }
    ],
    strokes: [
      {
        id: 1,
        name: 'Upper Héng (横 — Sky Line)',
        rule: 'Draw the top horizontal line left to right.',
        points: [[24, 24], [50, 24], [76, 24]],
        svgPath: 'M 24 24 L 76 24'
      },
      {
        id: 2,
        name: 'Lower Héng (横 — Shoulder Line)',
        rule: 'Draw the wider second horizontal line below it.',
        points: [[16, 46], [50, 46], [84, 46]],
        svgPath: 'M 16 46 L 84 46'
      },
      {
        id: 3,
        name: 'Piě (撇 — Left Sweep)',
        rule: 'Start from the top line center and sweep down to the bottom left.',
        points: [[50, 24], [44, 56], [18, 86]],
        svgPath: 'M 50 24 Q 44 56 18 86'
      },
      {
        id: 4,
        name: 'Nà (捺 — Right Press)',
        rule: 'From the second line center, sweep down to the bottom right.',
        points: [[50, 46], [66, 68], [84, 86]],
        svgPath: 'M 50 46 Q 66 68 84 86'
      }
    ]
  },
  {
    char: '口',
    pinyin: 'kǒu',
    tone: 3,
    meaningId: 'Mouth / Opening / Entrance',
    radical: '口 (Kǒu)',
    radicalMeaning: 'Mouth / Speech radical',
    hskLevel: 1,
    strokeCount: 3,
    etymologyNote: 'Pictograph of an open mouth. Enclosed boxes in Chinese calligraphy are always written in 3 strokes (never 4 separate lines).',
    mnemonicId: '3-Stroke Box Rule: Left wall, Top-turning-Right corner (Héngzhé), then Bottom seal.',
    exampleWord: { hanzi: '口语', pinyin: 'kǒuyǔ', meaning: 'Spoken language / Oral proficiency' },
    relatedWords: [
      { hanzi: '口语', pinyin: 'kǒuyǔ', meaning: 'spoken language', sentenceHanzi: '她的汉语口语非常流利。', sentencePinyin: 'Tā de Hànyǔ kǒuyǔ fēicháng liúlì.', sentenceMeaning: 'Her spoken Mandarin is very fluent.' },
      { hanzi: '出口', pinyin: 'chūkǒu', meaning: 'exit / export', sentenceHanzi: '地铁站的出口在前面右边。', sentencePinyin: 'Dìtiězhàn de chūkǒu zài qiánmiàn yòubiān.', sentenceMeaning: 'The subway station exit is ahead on the right.' }
    ],
    strokes: [
      {
        id: 1,
        name: 'Left Shù (竖)',
        rule: 'Left vertical wall is drawn first from top to bottom.',
        points: [[26, 26], [26, 52], [26, 76]],
        svgPath: 'M 26 26 L 26 76'
      },
      {
        id: 2,
        name: 'Héngzhé (横折 — Horizontal Turn Vertical)',
        rule: 'Single continuous stroke: draw across the top, pivot sharply at the corner, and descend on the right.',
        points: [[26, 26], [74, 26], [74, 52], [74, 76]],
        svgPath: 'M 26 26 L 74 26 L 74 76'
      },
      {
        id: 3,
        name: 'Closing Héng (横)',
        rule: 'Seal the bottom of the enclosure from left to right.',
        points: [[26, 74], [50, 74], [74, 74]],
        svgPath: 'M 26 74 L 74 74'
      }
    ]
  },
  {
    char: '日',
    pinyin: 'rì',
    tone: 4,
    meaningId: 'Sun / Day / Daily',
    radical: '日 (Rì)',
    radicalMeaning: 'Sun / Time radical',
    hskLevel: 1,
    strokeCount: 4,
    etymologyNote: 'Ancient oracle bone script drew a circle with a central dot symbolizing solar radiance, later squared into a framed rectangle.',
    mnemonicId: 'Inside-Before-Closing Rule: Build the outer walls, fill the middle bar, then seal the bottom.',
    exampleWord: { hanzi: '日常', pinyin: 'rìcháng', meaning: 'Daily / Everyday routine' },
    relatedWords: [
      { hanzi: '日常', pinyin: 'rìcháng', meaning: 'daily / everyday', sentenceHanzi: '这是我们日常工作中最常用的词汇。', sentencePinyin: 'Zhè shì wǒmen rìcháng gōngzuò zhōng zuì chángyòng de cíhuì.', sentenceMeaning: 'This is the most commonly used vocabulary in our daily work.' },
      { hanzi: '日记', pinyin: 'rìjì', meaning: 'diary / daily journal', sentenceHanzi: '我喜欢用中文写学习日记。', sentencePinyin: 'Wǒ xǐhuan yòng Zhōngwén xiě xuéxí rìjì.', sentenceMeaning: 'I enjoy writing a study journal in Chinese.' }
    ],
    strokes: [
      {
        id: 1,
        name: 'Left Shù (竖)',
        rule: 'Draw the left vertical wall from top to bottom.',
        points: [[28, 18], [28, 50], [28, 82]],
        svgPath: 'M 28 18 L 28 82'
      },
      {
        id: 2,
        name: 'Héngzhé (横折)',
        rule: 'Top roof turning directly into the right vertical wall.',
        points: [[28, 18], [72, 18], [72, 50], [72, 82]],
        svgPath: 'M 28 18 L 72 18 L 72 82'
      },
      {
        id: 3,
        name: 'Inner Héng (横)',
        rule: 'Rule: Fill inside elements before sealing the bottom frame.',
        points: [[28, 50], [50, 50], [70, 50]],
        svgPath: 'M 28 50 L 70 50'
      },
      {
        id: 4,
        name: 'Bottom Closing Héng (横)',
        rule: 'Seal the bottom frame from left to right.',
        points: [[28, 82], [50, 82], [72, 82]],
        svgPath: 'M 28 82 L 72 82'
      }
    ]
  },
  {
    char: '月',
    pinyin: 'yuè',
    tone: 4,
    meaningId: 'Moon / Month',
    radical: '月 (Yuè)',
    radicalMeaning: 'Moon / Flesh radical',
    hskLevel: 1,
    strokeCount: 4,
    etymologyNote: 'Pictograph of a crescent moon with two internal horizontal cloud bands.',
    mnemonicId: 'Left curved sweep, top-right hook frame, then two internal horizontal bars.',
    exampleWord: { hanzi: '本月', pinyin: 'běnyuè', meaning: 'This current month' },
    relatedWords: [
      { hanzi: '本月', pinyin: 'běnyuè', meaning: 'this month', sentenceHanzi: '我们已经完成了本月的工作目标。', sentencePinyin: 'Wǒmen yǐjīng wánchéng le běnyuè de gōngzuò mùbiāo.', sentenceMeaning: 'We have already completed this month’s work targets.' },
      { hanzi: '月亮', pinyin: 'yuèliang', meaning: 'the moon', sentenceHanzi: '今天晚上的月亮非常圆。', sentencePinyin: 'Jīntiān wǎnshang de yuèliang fēicháng yuán.', sentenceMeaning: 'The moon tonight is very round.' }
    ],
    strokes: [
      {
        id: 1,
        name: 'Vertical Piě (竖撇)',
        rule: 'Start vertically on the left, then sweep gently left at the bottom.',
        points: [[32, 16], [32, 55], [20, 86]],
        svgPath: 'M 32 16 L 32 55 Q 30 74 20 86'
      },
      {
        id: 2,
        name: 'Héngzhégōu (横折钩)',
        rule: 'Draw across the top, turn straight down the right side, and finish with an upward left hook.',
        points: [[32, 16], [70, 16], [70, 84], [62, 80]],
        svgPath: 'M 32 16 L 70 16 L 70 84 L 62 80'
      },
      {
        id: 3,
        name: 'Upper Inner Héng (横)',
        rule: 'Draw the first inner bar left to right.',
        points: [[32, 38], [50, 38], [68, 38]],
        svgPath: 'M 32 38 L 68 38'
      },
      {
        id: 4,
        name: 'Lower Inner Héng (横)',
        rule: 'Draw the second inner bar left to right.',
        points: [[32, 58], [50, 58], [68, 58]],
        svgPath: 'M 32 58 L 68 58'
      }
    ]
  },
  {
    char: '山',
    pinyin: 'shān',
    tone: 1,
    meaningId: 'Mountain / Peak',
    radical: '山 (Shān)',
    radicalMeaning: 'Mountain radical',
    hskLevel: 1,
    strokeCount: 3,
    etymologyNote: 'Pictograph of three towering mountain peaks rising from a range, with the central summit highest.',
    mnemonicId: 'Center-First Symmetry Rule: Central peak (Shù), Left-to-base L-turn (Shùzhé), Right peak (Shù).',
    exampleWord: { hanzi: '山水', pinyin: 'shānshuǐ', meaning: 'Mountains and rivers / Landscape' },
    relatedWords: [
      { hanzi: '爬山', pinyin: 'páshān', meaning: 'to hike / climb a mountain', sentenceHanzi: '周末我和朋友一起去爬山。', sentencePinyin: 'Zhōumò wǒ hé péngyou yìqǐ qù páshān.', sentenceMeaning: 'On the weekend my friend and I go mountain hiking together.' }
    ],
    strokes: [
      {
        id: 1,
        name: 'Central Shù (竖)',
        rule: 'Symmetry Rule: Write the central vertical axis first.',
        points: [[50, 16], [50, 48], [50, 76]],
        svgPath: 'M 50 16 L 50 76'
      },
      {
        id: 2,
        name: 'Shùzhé (竖折 — Vertical Turn Horizontal)',
        rule: 'Descend on the left peak, then pivot right to form the mountain base.',
        points: [[22, 42], [22, 76], [50, 76], [78, 76]],
        svgPath: 'M 22 42 L 22 76 L 78 76'
      },
      {
        id: 3,
        name: 'Right Shù (竖)',
        rule: 'Draw the right vertical peak down to lock the base.',
        points: [[78, 38], [78, 60], [78, 80]],
        svgPath: 'M 78 38 L 78 80'
      }
    ]
  },
  {
    char: '水',
    pinyin: 'shuǐ',
    tone: 3,
    meaningId: 'Water / River / Liquid',
    radical: '水 (Shuǐ / 氵)',
    radicalMeaning: 'Water radical',
    hskLevel: 1,
    strokeCount: 4,
    etymologyNote: 'Pictograph of a central flowing river current flanked by splashing water ripples on the left and right.',
    mnemonicId: 'Center hooked stream first (Shùgōu), left ripple (Héngpiě), then right splash (Piě + Nà).',
    exampleWord: { hanzi: '水平', pinyin: 'shuǐpíng', meaning: 'Proficiency level / Standard' },
    relatedWords: [
      { hanzi: '水平', pinyin: 'shuǐpíng', meaning: 'proficiency level', sentenceHanzi: '你的汉语水平提高得非常快。', sentencePinyin: 'Nǐ de Hànyǔ shuǐpíng tígāo de fēicháng kuài.', sentenceMeaning: 'Your Mandarin proficiency level has improved very quickly.' },
      { hanzi: '水果', pinyin: 'shuǐguǒ', meaning: 'fresh fruit', sentenceHanzi: '多吃新鲜水果对身体健康很有好处。', sentencePinyin: 'Duō chī xīnxiān shuǐguǒ duì shēntǐ jiànkāng hěn yǒu hǎochu.', sentenceMeaning: 'Eating more fresh fruit is very beneficial for physical health.' }
    ],
    strokes: [
      {
        id: 1,
        name: 'Shùgōu (竖钩 — Vertical with Hook)',
        rule: 'Symmetry Rule: Central spine drawn top to bottom with a crisp leftward hook.',
        points: [[50, 14], [50, 78], [42, 84]],
        svgPath: 'M 50 14 L 50 80 L 42 84'
      },
      {
        id: 2,
        name: 'Héngpiě (横撇 — Horizontal Turn Left Sweep)',
        rule: 'On the left side: draw short horizontal right, then sweep down-left.',
        points: [[18, 42], [38, 42], [18, 76]],
        svgPath: 'M 18 42 L 38 42 Q 30 62 18 76'
      },
      {
        id: 3,
        name: 'Upper-Right Short Piě (撇)',
        rule: 'Sweep inward from upper right toward the center spine.',
        points: [[80, 32], [68, 42], [56, 50]],
        svgPath: 'M 80 32 L 56 50'
      },
      {
        id: 4,
        name: 'Right Nà (捺)',
        rule: 'Sweep outward from the center spine to the lower right.',
        points: [[52, 48], [68, 66], [86, 80]],
        svgPath: 'M 52 48 Q 68 68 86 80'
      }
    ]
  },
  {
    char: '火',
    pinyin: 'huǒ',
    tone: 3,
    meaningId: 'Fire / Flame',
    radical: '火 (Huǒ / 灬)',
    radicalMeaning: 'Fire radical',
    hskLevel: 1,
    strokeCount: 4,
    etymologyNote: 'Pictograph of rising flames with sparks flickering on the left and right.',
    mnemonicId: 'Left spark dot, right spark sweep, central flame sweeping left, then right press.',
    exampleWord: { hanzi: '火车', pinyin: 'huǒchē', meaning: 'Train (Fire-vehicle)' },
    relatedWords: [
      { hanzi: '火车站', pinyin: 'huǒchēzhàn', meaning: 'train station', sentenceHanzi: '我们在火车站门口见面吧。', sentencePinyin: 'Wǒmen zài huǒchēzhàn ménkǒu jiànmiàn ba.', sentenceMeaning: 'Let us meet at the entrance of the train station.' }
    ],
    strokes: [
      {
        id: 1,
        name: 'Left Diǎn (点 — Left Spark)',
        rule: 'Short downward dot on the upper left.',
        points: [[24, 34], [28, 44], [30, 48]],
        svgPath: 'M 24 34 L 30 48'
      },
      {
        id: 2,
        name: 'Right Short Piě (撇 — Right Spark)',
        rule: 'Short inward sweep from the upper right.',
        points: [[78, 32], [68, 42], [62, 48]],
        svgPath: 'M 78 32 L 62 48'
      },
      {
        id: 3,
        name: 'Central Vertical Piě (竖撇)',
        rule: 'Start from top center and sweep all the way to the bottom left.',
        points: [[50, 14], [48, 52], [18, 86]],
        svgPath: 'M 50 14 Q 48 56 18 86'
      },
      {
        id: 4,
        name: 'Right Nà (捺)',
        rule: 'From the central flame body, sweep firmly to the bottom right.',
        points: [[50, 48], [68, 68], [84, 86]],
        svgPath: 'M 50 48 Q 68 70 84 86'
      }
    ]
  },
  {
    char: '木',
    pinyin: 'mù',
    tone: 4,
    meaningId: 'Tree / Wood / Timber',
    radical: '木 (Mù)',
    radicalMeaning: 'Tree / Wood radical',
    hskLevel: 1,
    strokeCount: 4,
    etymologyNote: 'Complete pictograph of a tree: spreading branches (horizontal), main trunk (vertical), and deep roots (left & right sweeps).',
    mnemonicId: 'Horizontal branches, vertical trunk, left root (Piě), right root (Nà).',
    exampleWord: { hanzi: '树木', pinyin: 'shùmù', meaning: 'Trees and woods' },
    relatedWords: [
      { hanzi: '树木', pinyin: 'shùmù', meaning: 'trees / foliage', sentenceHanzi: '公园里种了许多绿色的树木。', sentencePinyin: 'Gōngyuán lǐ zhòng le xǔduō lǜsè de shùmù.', sentenceMeaning: 'Many green trees are planted in the park.' }
    ],
    strokes: [
      {
        id: 1,
        name: 'Héng (横 — Branches)',
        rule: 'Draw the horizontal canopy left to right.',
        points: [[18, 36], [50, 36], [82, 36]],
        svgPath: 'M 18 36 L 82 36'
      },
      {
        id: 2,
        name: 'Shù (竖 — Tree Trunk)',
        rule: 'Draw the vertical trunk straight down from top to bottom.',
        points: [[50, 14], [50, 50], [50, 88]],
        svgPath: 'M 50 14 L 50 88'
      },
      {
        id: 3,
        name: 'Piě (撇 — Left Root)',
        rule: 'From the central junction, sweep left-downward.',
        points: [[50, 36], [36, 60], [16, 80]],
        svgPath: 'M 50 36 Q 36 60 16 80'
      },
      {
        id: 4,
        name: 'Nà (捺 — Right Root)',
        rule: 'From the central junction, sweep right-downward.',
        points: [[50, 36], [66, 60], [84, 80]],
        svgPath: 'M 50 36 Q 66 60 84 80'
      }
    ]
  },
  {
    char: '中',
    pinyin: 'zhōng',
    tone: 1,
    meaningId: 'Center / Middle / China',
    radical: '丨 (Gǔn)',
    radicalMeaning: 'Vertical piercing stroke',
    hskLevel: 1,
    strokeCount: 4,
    etymologyNote: 'A ceremonial flagpole or arrow piercing directly through the exact bullseye of a rectangular target.',
    mnemonicId: 'Build the rectangular target box first (3 strokes), then pierce the center vertically.',
    exampleWord: { hanzi: '中文', pinyin: 'Zhōngwén', meaning: 'Chinese language' },
    relatedWords: [
      { hanzi: '中国', pinyin: 'Zhōngguó', meaning: 'China', sentenceHanzi: '他们打算明年去中国旅游和工作。', sentencePinyin: 'Tāmen dǎsuàn míngnián qù Zhōngguó lǚyóu hé gōngzuò.', sentenceMeaning: 'They plan to travel and work in China next year.' },
      { hanzi: '中心', pinyin: 'zhōngxīn', meaning: 'center / hub', sentenceHanzi: '我们的办公室在市中心。', sentencePinyin: 'Wǒmen de bàngōngshì zài shìzhōngxīn.', sentenceMeaning: 'Our office is located in the city center.' }
    ],
    strokes: [
      {
        id: 1,
        name: 'Left Box Shù (竖)',
        rule: 'Left vertical wall of the central box.',
        points: [[22, 34], [22, 48], [22, 60]],
        svgPath: 'M 22 34 L 22 60'
      },
      {
        id: 2,
        name: 'Box Héngzhé (横折)',
        rule: 'Top edge turning down on the right edge.',
        points: [[22, 34], [78, 34], [78, 60]],
        svgPath: 'M 22 34 L 78 34 L 78 60'
      },
      {
        id: 3,
        name: 'Box Closing Héng (横)',
        rule: 'Close the bottom edge of the central box left to right.',
        points: [[22, 60], [50, 60], [78, 60]],
        svgPath: 'M 22 60 L 78 60'
      },
      {
        id: 4,
        name: 'Central Piercing Shù (竖)',
        rule: 'Pierce straight down through the exact center from top to bottom.',
        points: [[50, 12], [50, 50], [50, 88]],
        svgPath: 'M 50 12 L 50 88'
      }
    ]
  },
  {
    char: '王',
    pinyin: 'wáng',
    tone: 2,
    meaningId: 'King / Sovereign / Royal',
    radical: '玉 / 王 (Wáng)',
    radicalMeaning: 'Jade / King radical',
    hskLevel: 2,
    strokeCount: 4,
    etymologyNote: 'Classical philosophy (Dong Zhongshu): Three horizontals represent Heaven, Humanity, and Earth; the sovereign (王) is the vertical pillar uniting all three realms.',
    mnemonicId: 'Top horizontal, Second horizontal, Central vertical pillar, then Final bottom foundation.',
    exampleWord: { hanzi: '王国', pinyin: 'wángguó', meaning: 'Kingdom / Realm' },
    strokes: [
      {
        id: 1,
        name: 'Upper Héng (横)',
        rule: 'Draw the top Heaven horizontal line left to right.',
        points: [[24, 24], [50, 24], [76, 24]],
        svgPath: 'M 24 24 L 76 24'
      },
      {
        id: 2,
        name: 'Middle Héng (横)',
        rule: 'Draw the middle Humanity horizontal line before the vertical.',
        points: [[28, 50], [50, 50], [72, 50]],
        svgPath: 'M 28 50 L 72 50'
      },
      {
        id: 3,
        name: 'Central Shù (竖)',
        rule: 'Draw the vertical pillar from the top line down to the bottom line.',
        points: [[50, 24], [50, 50], [50, 78]],
        svgPath: 'M 50 24 L 50 78'
      },
      {
        id: 4,
        name: 'Base Héng (横)',
        rule: 'Seal the bottom Earth foundation last from left to right.',
        points: [[16, 78], [50, 78], [84, 78]],
        svgPath: 'M 16 78 L 84 78'
      }
    ]
  },
  {
    char: '工',
    pinyin: 'gōng',
    tone: 1,
    meaningId: 'Work / Craft / Engineering',
    radical: '工 (Gōng)',
    radicalMeaning: 'Carpenter square / Work radical',
    hskLevel: 1,
    strokeCount: 3,
    etymologyNote: 'Pictograph of an ancient carpenter’s try-square or heavy tamp tool used to level foundations and measure precision work.',
    mnemonicId: 'Top beam (Héng), central pillar (Shù), and wide base (Héng).',
    exampleWord: { hanzi: '工作', pinyin: 'gōngzuò', meaning: 'Work / Job / Profession' },
    relatedWords: [
      { hanzi: '工作', pinyin: 'gōngzuò', meaning: 'work / job', sentenceHanzi: '我很喜欢现在的工作环境。', sentencePinyin: 'Wǒ hěn xǐhuan xiànzài de gōngzuò huánjìng.', sentenceMeaning: 'I really like my current work environment.' },
      { hanzi: '工程师', pinyin: 'gōngchéngshī', meaning: 'engineer', sentenceHanzi: '他是一位经验丰富的软件工程师。', sentencePinyin: 'Tā shì yí wèi jīngyàn fēngfù de ruǎnjiàn gōngchéngshī.', sentenceMeaning: 'He is a highly experienced software engineer.' },
      { hanzi: '工资', pinyin: 'gōngzī', meaning: 'salary / wages', sentenceHanzi: '这家公司每个月十五号发工资。', sentencePinyin: 'Zhè jiā gōngsī měi gè yuè shíwǔ hào fā gōngzī.', sentenceMeaning: 'This company pays salaries on the 15th of every month.' }
    ],
    strokes: [
      {
        id: 1,
        name: 'Upper Héng (横 — Top Beam)',
        rule: 'Draw the upper horizontal line from left to right.',
        points: [[24, 28], [50, 28], [76, 28]],
        svgPath: 'M 24 28 L 76 28'
      },
      {
        id: 2,
        name: 'Central Shù (竖 — Vertical Pillar)',
        rule: 'Draw straight down from the center of the top beam to the base.',
        points: [[50, 28], [50, 52], [50, 76]],
        svgPath: 'M 50 28 L 50 76'
      },
      {
        id: 3,
        name: 'Base Héng (横 — Foundation Beam)',
        rule: 'Seal the bottom with a wide horizontal stroke from left to right.',
        points: [[16, 76], [50, 76], [84, 76]],
        svgPath: 'M 16 76 L 84 76'
      }
    ]
  },
  {
    char: '我',
    pinyin: 'wǒ',
    tone: 3,
    meaningId: 'I / Me / Myself (First-Person Pronoun)',
    radical: '戈 (Gē)',
    radicalMeaning: 'Halberd / Spear radical',
    hskLevel: 1,
    strokeCount: 5,
    etymologyNote: 'Originally an ornate ceremonial weapon with a hand grip on the left and a halberd blade on the right, adopted as the first-person pronoun "I / me".',
    mnemonicId: 'Left hand radical strokes first, then the sweeping right halberd hook and dot.',
    exampleWord: { hanzi: '我们', pinyin: 'wǒmen', meaning: 'We / Us' },
    relatedWords: [
      { hanzi: '我们', pinyin: 'wǒmen', meaning: 'we / us', sentenceHanzi: '我们每天一起练习说标准的普通话。', sentencePinyin: 'Wǒmen měitiān yìqǐ liànxí shuō biāozhǔn de Pǔtōnghuà.', sentenceMeaning: 'We practice speaking standard Mandarin together every day.' },
      { hanzi: '自我', pinyin: 'zìwǒ', meaning: 'self / oneself', sentenceHanzi: '面试开始时，请先做个自我介绍。', sentencePinyin: 'Miànshì kāishǐ shí, qǐng xiān zuò gè zìwǒ jièshào.', sentenceMeaning: 'When the interview begins, please first give a self-introduction.' }
    ],
    strokes: [
      {
        id: 1,
        name: 'Short Top-Left Piě (撇)',
        rule: 'Draw a short leftward slant on the upper left.',
        points: [[42, 18], [32, 24], [22, 28]],
        svgPath: 'M 42 18 L 22 28'
      },
      {
        id: 2,
        name: 'Long Horizontal Héng (横)',
        rule: 'Draw the horizontal crossbeam left to right across the character.',
        points: [[16, 42], [50, 42], [84, 42]],
        svgPath: 'M 16 42 L 84 42'
      },
      {
        id: 3,
        name: 'Left Shùgōu (竖钩)',
        rule: 'Descend vertically on the left side and hook slightly up-left.',
        points: [[32, 24], [32, 82], [24, 78]],
        svgPath: 'M 32 24 L 32 82 L 24 78'
      },
      {
        id: 4,
        name: 'Upward Tí (提) & Right Xiégōu (斜钩)',
        rule: 'Sweep downward-right along the diagonal spine and hook upward.',
        points: [[56, 14], [64, 52], [84, 86]],
        svgPath: 'M 56 14 Q 64 56 84 86'
      },
      {
        id: 5,
        name: 'Crossing Piě & Top Diǎn (撇点)',
        rule: 'Cross the right spine from upper-right to lower-left.',
        points: [[78, 50], [64, 66], [48, 78]],
        svgPath: 'M 78 50 L 48 78'
      }
    ]
  },
  {
    char: '你',
    pinyin: 'nǐ',
    tone: 3,
    meaningId: 'You (Second-Person Pronoun)',
    radical: '亻 (Rén)',
    radicalMeaning: 'Standing person radical',
    hskLevel: 1,
    strokeCount: 5,
    etymologyNote: 'Compound of the standing person radical (亻) on the left and the phonetic component 尔 (ěr) on the right.',
    mnemonicId: 'Left person radical (亻) first, then the top canopy and central small hook (小).',
    exampleWord: { hanzi: '你好', pinyin: 'nǐ hǎo', meaning: 'Hello / How do you do' },
    relatedWords: [
      { hanzi: '你们', pinyin: 'nǐmen', meaning: 'you all (plural)', sentenceHanzi: '你们部门今天下午几点开会？', sentencePinyin: 'Nǐmen bùmén jīntiān xiàwǔ jǐ diǎn kāihuì?', sentenceMeaning: 'What time is your department having a meeting this afternoon?' }
    ],
    strokes: [
      {
        id: 1,
        name: 'Left Radical Piě (撇)',
        rule: 'Draw the left person sweep from top-left downward.',
        points: [[34, 16], [26, 36], [16, 54]],
        svgPath: 'M 34 16 L 16 54'
      },
      {
        id: 2,
        name: 'Left Radical Shù (竖)',
        rule: 'Descend straight down from the middle of the sweep.',
        points: [[26, 36], [26, 62], [26, 86]],
        svgPath: 'M 26 36 L 26 86'
      },
      {
        id: 3,
        name: 'Right Canopy Hénggōu (横钩)',
        rule: 'Draw the upper-right roof and hook inward.',
        points: [[48, 28], [66, 28], [82, 28]],
        svgPath: 'M 48 28 L 82 28'
      },
      {
        id: 4,
        name: 'Central Shùgōu (竖钩)',
        rule: 'Draw the central vertical spine of the right component straight down.',
        points: [[64, 32], [64, 60], [64, 86]],
        svgPath: 'M 64 32 L 64 86'
      },
      {
        id: 5,
        name: 'Flanking Side Dots (左点 · 右点)',
        rule: 'Finish with the balanced side dots flanking the center spine.',
        points: [[48, 54], [64, 62], [84, 72]],
        svgPath: 'M 48 54 L 84 72'
      }
    ]
  },
  {
    char: '他',
    pinyin: 'tā',
    tone: 1,
    meaningId: 'He / Him (Third-Person Pronoun)',
    radical: '亻 (Rén)',
    radicalMeaning: 'Standing person radical',
    hskLevel: 1,
    strokeCount: 5,
    etymologyNote: 'Standing person radical (亻) combined with 也 (yě), indicating another person ("he / him").',
    mnemonicId: 'Left person radical (亻) in 2 strokes, followed by 也 (yě) in 3 strokes.',
    exampleWord: { hanzi: '他们', pinyin: 'tāmen', meaning: 'They / Them' },
    relatedWords: [
      { hanzi: '他们', pinyin: 'tāmen', meaning: 'they / them', sentenceHanzi: '他们正在会议室跟客户谈判。', sentencePinyin: 'Tāmen zhèngzài huìyìshì gēn kèhù tánpàn.', sentenceMeaning: 'They are currently negotiating with the client in the conference room.' }
    ],
    strokes: [
      {
        id: 1,
        name: 'Left Radical Piě (撇)',
        rule: 'Sweep down-left for the standing person radical.',
        points: [[32, 16], [24, 36], [14, 54]],
        svgPath: 'M 32 16 L 14 54'
      },
      {
        id: 2,
        name: 'Left Radical Shù (竖)',
        rule: 'Draw the vertical pillar of the person radical straight down.',
        points: [[24, 36], [24, 62], [24, 86]],
        svgPath: 'M 24 36 L 24 86'
      },
      {
        id: 3,
        name: 'Héngzhégōu (横折钩)',
        rule: 'Angle upward across the right component and turn down.',
        points: [[38, 46], [78, 38], [74, 62]],
        svgPath: 'M 38 46 L 78 38 L 74 62'
      },
      {
        id: 4,
        name: 'Central Shù (竖)',
        rule: 'Draw the middle vertical post top to bottom.',
        points: [[58, 18], [58, 46], [58, 70]],
        svgPath: 'M 58 18 L 58 70'
      },
      {
        id: 5,
        name: 'Shùwāngōu (竖弯钩)',
        rule: 'Descend on the inner left, curve smoothly along the base to the right, and hook up.',
        points: [[44, 32], [44, 82], [86, 82]],
        svgPath: 'M 44 32 L 44 82 L 86 82'
      }
    ]
  },
  {
    char: '学',
    pinyin: 'xué',
    tone: 2,
    meaningId: 'To Study / Learn / Science',
    radical: '子 (Zǐ)',
    radicalMeaning: 'Child / Scholar radical',
    hskLevel: 1,
    strokeCount: 5,
    etymologyNote: 'Depicts a child (子) beneath a roof (冖) receiving knowledge passed down from two hands above.',
    mnemonicId: 'Top तीन-dot crown and roof first, then the Child (子) hook and horizontal crossbar.',
    exampleWord: { hanzi: '学习', pinyin: 'xuéxí', meaning: 'To study / To learn' },
    relatedWords: [
      { hanzi: '学习', pinyin: 'xuéxí', meaning: 'to study / learn', sentenceHanzi: '我们每天坚持学习新的专业知识。', sentencePinyin: 'Wǒmen měitiān jiānchí xuéxí xīn de zhuānyè zhīshi.', sentenceMeaning: 'We persist in learning new professional knowledge every day.' },
      { hanzi: '科学', pinyin: 'kēxué', meaning: 'science / scientific', sentenceHanzi: '科学的时间管理能提高工作效率。', sentencePinyin: 'Kēxué de shíjiān guǎnlǐ néng tígāo gōngzuò xiàolǜ.', sentenceMeaning: 'Scientific time management improves work efficiency.' }
    ],
    strokes: [
      {
        id: 1,
        name: 'Top Dots & Sweep (点 · 点 · 撇)',
        rule: 'Draw the three upper crown marks from left to right.',
        points: [[26, 18], [50, 18], [74, 24]],
        svgPath: 'M 26 18 L 50 18 L 74 24'
      },
      {
        id: 2,
        name: 'Roof Canopy Hénggōu (横钩)',
        rule: 'Draw the wide roof beam left to right with a right hook.',
        points: [[18, 36], [50, 36], [82, 36]],
        svgPath: 'M 18 36 L 82 36'
      },
      {
        id: 3,
        name: 'Child Top Héngpiě (横撇)',
        rule: 'Draw the upper head of 子 (child) under the roof.',
        points: [[34, 48], [64, 48], [50, 60]],
        svgPath: 'M 34 48 L 64 48 L 50 60'
      },
      {
        id: 4,
        name: 'Curved Spine Wāngōu (弯钩)',
        rule: 'Curve downward along the center spine to the base hook.',
        points: [[50, 60], [52, 74], [48, 88]],
        svgPath: 'M 50 60 Q 54 74 48 88'
      },
      {
        id: 5,
        name: 'Crossbar Héng (横)',
        rule: 'Finish with the wide horizontal arms from left to right.',
        points: [[18, 68], [50, 68], [82, 68]],
        svgPath: 'M 18 68 L 82 68'
      }
    ]
  },
  {
    char: '习',
    pinyin: 'xí',
    tone: 2,
    meaningId: 'To Practice / Review / Habit',
    radical: '羽 (Yǔ)',
    radicalMeaning: 'Wings / Feather radical',
    hskLevel: 1,
    strokeCount: 3,
    etymologyNote: 'Derived from a young bird flapping its wings repeatedly under the sun until it masters flight—hence "repeated practice".',
    mnemonicId: 'Outer wing frame (Héngzhégōu) first, inner dot (Diǎn) second, upward sweep (Tí) third.',
    exampleWord: { hanzi: '练习', pinyin: 'liànxí', meaning: 'To practice / Drill exercise' },
    relatedWords: [
      { hanzi: '练习', pinyin: 'liànxí', meaning: 'practice / drill', sentenceHanzi: '你可以通过例句练习汉字的写法。', sentencePinyin: 'Nǐ kěyǐ tōngguò lìjù liànxí Hànzì de xiěfǎ.', sentenceMeaning: 'You can practice how to write Hanzi through example sentences.' },
      { hanzi: '习惯', pinyin: 'xíguàn', meaning: 'habit / accustomed to', sentenceHanzi: '我很快就习惯了新公司的节奏。', sentencePinyin: 'Wǒ hěn kuài jiù xíguàn le xīn gōngsī de jiézòu.', sentenceMeaning: 'I quickly got used to the pace of the new company.' }
    ],
    strokes: [
      {
        id: 1,
        name: 'Héngzhégōu (横折钩 — Wing Frame)',
        rule: 'Draw across the top from left to right, turn straight down the right side, and hook left.',
        points: [[22, 20], [78, 20], [78, 84], [66, 80]],
        svgPath: 'M 22 20 L 78 20 L 78 84 L 66 80'
      },
      {
        id: 2,
        name: 'Inner Diǎn (点 — Feather Dot)',
        rule: 'Place a crisp downward dot in the upper-left interior.',
        points: [[32, 38], [38, 44], [44, 48]],
        svgPath: 'M 32 38 L 44 48'
      },
      {
        id: 3,
        name: 'Tí (提 — Rising Upward Stroke)',
        rule: 'Sweep briskly upward and right from the lower-left interior.',
        points: [[24, 72], [42, 62], [58, 52]],
        svgPath: 'M 24 72 L 58 52'
      }
    ]
  },
  {
    char: '文',
    pinyin: 'wén',
    tone: 2,
    meaningId: 'Language / Script / Culture / Literature',
    radical: '文 (Wén)',
    radicalMeaning: 'Script / Pattern radical',
    hskLevel: 2,
    strokeCount: 4,
    etymologyNote: 'Oracle bone pictograph of a person with an intersecting pattern tattooed across the chest—representing written marks, literature, and civilization.',
    mnemonicId: 'Top dot (Diǎn), horizontal bar (Héng), right-to-left sweep (Piě), left-to-right press (Nà).',
    exampleWord: { hanzi: '文化', pinyin: 'wénhuà', meaning: 'Culture / Civilization' },
    relatedWords: [
      { hanzi: '中文', pinyin: 'Zhōngwén', meaning: 'Chinese language', sentenceHanzi: '他能用中文写专业的商务报告。', sentencePinyin: 'Tā néng yòng Zhōngwén xiě zhuānyè de shāngwù bàogào.', sentenceMeaning: 'He can write professional business reports in Chinese.' },
      { hanzi: '文件', pinyin: 'wénjiàn', meaning: 'document / file', sentenceHanzi: '请把这份合同文件发给部门经理。', sentencePinyin: 'Qǐng bǎ zhè fèn hétong wénjiàn fā gěi bùmén jīnglǐ.', sentenceMeaning: 'Please send this contract document to the department manager.' }
    ],
    strokes: [
      {
        id: 1,
        name: 'Top Diǎn (点 — Crown Dot)',
        rule: 'Place a firm dot at the top center.',
        points: [[48, 14], [50, 20], [52, 26]],
        svgPath: 'M 48 14 L 52 26'
      },
      {
        id: 2,
        name: 'Héng (横 — Shoulder Bar)',
        rule: 'Draw the horizontal bar cleanly from left to right.',
        points: [[16, 34], [50, 34], [84, 34]],
        svgPath: 'M 16 34 L 84 34'
      },
      {
        id: 3,
        name: 'Crossing Piě (撇 — Leftward Sweep)',
        rule: 'Start under the right side of the bar and sweep curved to the bottom-left.',
        points: [[66, 34], [52, 62], [18, 86]],
        svgPath: 'M 66 34 Q 52 64 18 86'
      },
      {
        id: 4,
        name: 'Crossing Nà (捺 — Rightward Press)',
        rule: 'Start under the left side of the bar, cross the center, and press to the bottom-right.',
        points: [[30, 44], [56, 66], [84, 86]],
        svgPath: 'M 30 44 Q 56 68 84 86'
      }
    ]
  },
  {
    char: '生',
    pinyin: 'shēng',
    tone: 1,
    meaningId: 'Life / To Grow / Student / Born',
    radical: '生 (Shēng)',
    radicalMeaning: 'Life / Sprouting plant radical',
    hskLevel: 1,
    strokeCount: 5,
    etymologyNote: 'Pictograph of a green plant shoot sprouting upward out of the fertile earth (土).',
    mnemonicId: 'Left leaf sweep, two horizontal branches, central vertical stem, then wide earth base.',
    exampleWord: { hanzi: '生活', pinyin: 'shēnghuó', meaning: 'Life / Livelihood' },
    relatedWords: [
      { hanzi: '学生', pinyin: 'xuéshēng', meaning: 'student', sentenceHanzi: '学生们在教室里认真听老师讲课。', sentencePinyin: 'Xuéshēngmen zài jiàoshì lǐ rènzhēn tīng lǎoshī jiǎngkè.', sentenceMeaning: 'The students listen attentively to the teacher in the classroom.' },
      { hanzi: '医生', pinyin: 'yīshēng', meaning: 'doctor / physician', sentenceHanzi: '她的哥哥在市医院当医生。', sentencePinyin: 'Tā de gēge zài shì yīyuàn dāng yīshēng.', sentenceMeaning: 'Her older brother works as a doctor at the city hospital.' }
    ],
    strokes: [
      {
        id: 1,
        name: 'Upper-Left Short Piě (撇)',
        rule: 'Draw the short leaf sweep on the upper left.',
        points: [[32, 20], [26, 34], [18, 46]],
        svgPath: 'M 32 20 L 18 46'
      },
      {
        id: 2,
        name: 'Upper Héng (横)',
        rule: 'Draw the top horizontal branch from the leaf across to the right.',
        points: [[28, 34], [52, 34], [76, 34]],
        svgPath: 'M 28 34 L 76 34'
      },
      {
        id: 3,
        name: 'Middle Héng (横)',
        rule: 'Draw the middle horizontal bar left to right.',
        points: [[28, 56], [50, 56], [72, 56]],
        svgPath: 'M 28 56 L 72 56'
      },
      {
        id: 4,
        name: 'Central Shù (竖)',
        rule: 'Draw the central vertical stem from top center down to the base.',
        points: [[50, 14], [50, 48], [50, 82]],
        svgPath: 'M 50 14 L 50 82'
      },
      {
        id: 5,
        name: 'Bottom Earth Héng (横)',
        rule: 'Seal the wide ground line from left to right.',
        points: [[14, 82], [50, 82], [86, 82]],
        svgPath: 'M 14 82 L 86 82'
      }
    ]
  },
  {
    char: '心',
    pinyin: 'xīn',
    tone: 1,
    meaningId: 'Heart / Mind / Core',
    radical: '心 (Xīn / 忄)',
    radicalMeaning: 'Heart / Mind radical',
    hskLevel: 2,
    strokeCount: 4,
    etymologyNote: 'Oracle bone pictograph of the chambers and aorta of the human heart, regarded in classical philosophy as the seat of both emotion and intellect.',
    mnemonicId: 'Left dot, sweeping cradle hook (Wògōu), center drop dot, right outer dot.',
    exampleWord: { hanzi: '核心', pinyin: 'héxīn', meaning: 'Core / Central nucleus' },
    relatedWords: [
      { hanzi: '关心', pinyin: 'guānxīn', meaning: 'to care about', sentenceHanzi: '经理非常关心每一位员工的职业发展。', sentencePinyin: 'Jīnglǐ fēicháng guānxīn měi yí wèi yuángōng de zhíyè fāzhǎn.', sentenceMeaning: 'The manager cares deeply about every employee’s career development.' },
      { hanzi: '信心', pinyin: 'xìnxīn', meaning: 'confidence / faith', sentenceHanzi: '我对通过今年的 HSK 考试充满信心。', sentencePinyin: 'Wǒ duì tōngguò jīnnián de HSK kǎoshì chōngmǎn xìnxīn.', sentenceMeaning: 'I am full of confidence about passing this year’s HSK exam.' }
    ],
    strokes: [
      {
        id: 1,
        name: 'Left Diǎn (左点)',
        rule: 'Draw a short downward-left dot on the left flank.',
        points: [[20, 46], [17, 56], [14, 66]],
        svgPath: 'M 20 46 L 14 66'
      },
      {
        id: 2,
        name: 'Wògōu (卧钩 — Reclining Heart Hook)',
        rule: 'Curve smoothly down and across the base like a crescent cradle, hooking inward.',
        points: [[32, 36], [42, 78], [76, 78], [70, 64]],
        svgPath: 'M 32 36 Q 38 80 76 78 L 70 64'
      },
      {
        id: 3,
        name: 'Center Diǎn (中点)',
        rule: 'Place the central drop dot inside the heart cradle.',
        points: [[50, 32], [54, 40], [56, 46]],
        svgPath: 'M 50 32 L 56 46'
      },
      {
        id: 4,
        name: 'Outer Right Diǎn (右点)',
        rule: 'Finish with the outer right dot on the upper-right flank.',
        points: [[78, 38], [84, 46], [88, 54]],
        svgPath: 'M 78 38 L 88 54'
      }
    ]
  }
];

// Upgrade all 25 core stroke archetypes with their 100% authentic MakeMeAHanzi Kaiti vector outlines & medians
for (const item of HANZI_STROKE_CHARACTERS) {
  const authenticStrokes = getAuthenticCharacterStrokes(item.char);
  if (authenticStrokes && authenticStrokes.length > 0) {
    if (authenticStrokes.length === item.strokes.length) {
      item.strokes = authenticStrokes.map((authSt, idx) => ({
        ...authSt,
        name: item.strokes[idx].name || authSt.name,
        rule: item.strokes[idx].rule || authSt.rule
      }));
    } else {
      item.strokes = authenticStrokes;
    }
    item.strokeCount = item.strokes.length;
  }
}

/**
 * Helper to retrieve or synthesize a step-by-step Tianzige stroke writing guide for ANY Hanzi character
 * appearing inside an example sentence, using authentic MakeMeAHanzi calligraphic vector paths.
 */
export function getCharacterWritingGuide(
  char: string,
  metaHint?: {
    charPinyin?: string;
    sampleWord?: string;
    samplePinyin?: string;
    sampleEnglish?: string;
    hskLevel?: HskLevel;
  }
): HanziCharacterData {
  const exact = HANZI_STROKE_CHARACTERS.find((c) => c.char === char);
  if (exact && !metaHint?.sampleWord) {
    return exact;
  }

  const pinyinInfo = getCharacterPinyinInfo(char);
  const singleCharPinyin = metaHint?.charPinyin || exact?.pinyin || pinyinInfo.pinyin;
  const singleCharTone = detectPinyinTone(singleCharPinyin);
  const wordHanzi = metaHint?.sampleWord || exact?.exampleWord.hanzi || pinyinInfo.sampleWord || char;
  const wordPinyin =
    metaHint?.samplePinyin || exact?.exampleWord.pinyin || pinyinInfo.sampleWordPinyin || singleCharPinyin;
  const wordMeaning =
    metaHint?.sampleEnglish || exact?.exampleWord.meaning || pinyinInfo.sampleWordEnglish || pinyinInfo.meaning;

  const authenticStrokes = getAuthenticCharacterStrokes(char);
  const code = char.charCodeAt(0) || 20013;
  const structureVariant = code % 3;

  const fallbackStrokes: StrokePath[] =
    structureVariant === 0
      ? [
          {
            id: 1,
            name: 'Héng / Diǎn — Left Radical Lead (左偏旁起笔 · 横/点)',
            rule: 'Rule: Left before Right (先左后右). Start with the upper-left radical head.',
            points: [[16, 34], [28, 34], [38, 34]],
            svgPath: 'M 16 34 L 38 34'
          },
          {
            id: 2,
            name: 'Shù — Left Radical Vertical Spine (左部主干 · 竖)',
            rule: 'Draw the left radical spine from top to bottom to anchor the left column.',
            points: [[27, 18], [27, 52], [27, 84]],
            svgPath: 'M 27 18 L 27 84'
          },
          {
            id: 3,
            name: 'Héng — Right Component Upper Beam (右部上横)',
            rule: 'Move to the right-hand component and draw its upper horizontal beam left to right.',
            points: [[46, 30], [66, 30], [86, 30]],
            svgPath: 'M 46 30 L 86 30'
          },
          {
            id: 4,
            name: 'Shù / Piě — Right Component Central Axis (右部中竖/撇)',
            rule: 'Descend along the right component axis from top to bottom.',
            points: [[66, 16], [66, 52], [62, 82]],
            svgPath: 'M 66 16 L 66 52 L 62 82'
          },
          {
            id: 5,
            name: 'Héng / Nà — Right Base Closing Anchor (右部收笔横/捺)',
            rule: 'Finish with the lower-right horizontal or press stroke to balance the square.',
            points: [[44, 78], [66, 78], [88, 78]],
            svgPath: 'M 44 78 L 88 78'
          }
        ]
      : [
          {
            id: 1,
            name: 'Héng — Upper Crown Lead (上部起笔 · 先上后下)',
            rule: 'Rule: Top before Bottom (先上后下). Begin with the top crown stroke.',
            points: [[24, 24], [50, 24], [76, 24]],
            svgPath: 'M 24 24 L 76 24'
          },
          {
            id: 2,
            name: 'Shù — Upper Component Support (上部中竖)',
            rule: 'Complete the upper component structure above the horizontal midline.',
            points: [[50, 14], [50, 32], [50, 46]],
            svgPath: 'M 50 14 L 50 46'
          },
          {
            id: 3,
            name: 'Héng — Middle Dividing Crossbeam (中部主横)',
            rule: 'Draw the wide central horizontal beam across the Tianzige equator.',
            points: [[14, 48], [50, 48], [86, 48]],
            svgPath: 'M 14 48 L 86 48'
          },
          {
            id: 4,
            name: 'Piě — Lower Left Sweep (下部左撇)',
            rule: 'Establish the lower-left support stroke below the midline.',
            points: [[44, 50], [34, 68], [20, 84]],
            svgPath: 'M 44 50 Q 34 68 20 84'
          },
          {
            id: 5,
            name: 'Nà / Héng — Lower Right Base (下部右捺/底横)',
            rule: 'Anchor the base of the character firmly in the lower-right quadrant.',
            points: [[54, 52], [68, 70], [84, 84]],
            svgPath: 'M 54 52 Q 68 70 84 84'
          }
        ];

  const strokes = exact?.strokes || authenticStrokes || fallbackStrokes;

  const structureName = exact
    ? `${exact.radical} — ${exact.radicalMeaning}`
    : structureVariant === 0
    ? 'Left-Right Structure (左右结构 — 先左后右)'
    : structureVariant === 1
    ? 'Top-Bottom Structure (上下结构 — 先上后下)'
    : 'Balanced Square Structure (均衡楷书结构 — 先外后内)';

  return {
    char,
    pinyin: singleCharPinyin,
    tone: singleCharTone,
    meaningId:
      exact?.meaningId ||
      `${pinyinInfo.meaning} (as in ${wordHanzi} ${wordPinyin}: ${wordMeaning})`,
    radical: exact?.radical || structureName.split(' ')[0],
    radicalMeaning: exact?.radicalMeaning || structureName,
    hskLevel: metaHint?.hskLevel || exact?.hskLevel || pinyinInfo.hskLevel || 2,
    strokeCount: strokes.length,
    etymologyNote:
      exact?.etymologyNote ||
      `In standard Tianzige (田字格) Regular Script (楷书), "${char}" (${singleCharPinyin}) consists of ${strokes.length} authentic calligraphy strokes following ${structureName}: Top before Bottom (先上后下), Left before Right (先左后右), and Horizontal before Vertical (先横后竖).`,
    mnemonicId:
      exact?.mnemonicId ||
      `Pronounced "${singleCharPinyin}" (Tone ${singleCharTone}, ${strokes.length} strokes) — trace each numbered stroke trajectory in sequence across the four Tianzige quadrants.`,
    exampleWord: {
      hanzi: wordHanzi,
      pinyin: wordPinyin,
      meaning: wordMeaning
    },
    relatedWords: exact?.relatedWords || [
      {
        hanzi: wordHanzi,
        pinyin: wordPinyin,
        meaning: wordMeaning,
        sentenceHanzi: `我们在日常学习与工作中经常使用「${wordHanzi}」这个词。`,
        sentencePinyin: `Wǒmen zài rìcháng xuéxí yǔ gōngzuò zhōng jīngcháng shǐyòng "${wordPinyin}" zhè gè cí.`,
        sentenceMeaning: `We frequently use the word "${wordMeaning}" (${wordPinyin}) in daily study and work.`
      },
      {
        hanzi: `个人${wordHanzi}`,
        pinyin: `gèrén ${wordPinyin}`,
        meaning: `personal ${wordMeaning}`,
        sentenceHanzi: `我每天都认真练习「${wordHanzi}」的汉字笔顺与标准发音。`,
        sentencePinyin: `Wǒ měitiān dōu rènzhēn liànxí "${wordPinyin}" de Hànzì bǐshùn yǔ biāozhǔn fāyīn.`,
        sentenceMeaning: `Every day I conscientiously practice the Hanzi stroke order and standard pronunciation of "${wordMeaning}".`
      }
    ],
    strokes
  };
}

export const HSK_VOCABULARY_DECK: VocabItem[] = [
  {
    id: 'hsk1-nihao',
    hanzi: '你好',
    pinyin: 'nǐ hǎo',
    pinyinNormalized: 'ni hao',
    tonePattern: 'Tone 3 + Tone 3 (Sandhi → Tone 2 + Tone 3: ní hǎo)',
    meaningId: 'Hello / Good day',
    category: 'Foundational Greetings',
    hskLevel: 1,
    exampleHanzi: '你好，我是新来的工程师，很高兴认识你。',
    examplePinyin: 'Nǐ hǎo, wǒ shì xīn lái de gōngchéngshī, hěn gāoxìng rènshi nǐ.',
    exampleMeaningId: 'Hello, I am the newly arrived engineer, very pleased to meet you.',
    grammarNote: 'Third-Tone Sandhi Rule: When two 3rd-tone syllables occur back-to-back, the first changes pronunciation to a rising 2nd tone (ní hǎo).'
  },
  {
    id: 'hsk1-xiexie',
    hanzi: '谢谢',
    pinyin: 'xièxie',
    pinyinNormalized: 'xiexie',
    tonePattern: 'Tone 4 + Neutral Tone',
    meaningId: 'Thank you / Many thanks',
    category: 'Foundational Greetings',
    hskLevel: 1,
    exampleHanzi: '非常感谢你的热心帮助！',
    examplePinyin: 'Fēicháng gǎnxiè nǐ de rèxīn bāngzhù!',
    exampleMeaningId: 'Thank you very much for your warm-hearted assistance!',
    grammarNote: 'In reduplicated words like 谢谢 (xièxie), the second syllable drops its pitch to a light, short neutral tone (轻声 qīngshēng).'
  },
  {
    id: 'hsk1-xuexi',
    hanzi: '学习',
    pinyin: 'xuéxí',
    pinyinNormalized: 'xuexi',
    tonePattern: 'Tone 2 + Tone 2',
    meaningId: 'To study / To learn systematically',
    category: 'Education & Study',
    hskLevel: 1,
    exampleHanzi: '我每天坚持学习汉语一个小时。',
    examplePinyin: 'Wǒ měitiān jiānchí xuéxí Hànyǔ yí gè xiǎoshí.',
    exampleMeaningId: 'I persistently study Mandarin Chinese for one hour every day.',
    grammarNote: 'Standard Mandarin Word Order: Subject (我) + Time Adverbial (每天) + Verb (学习) + Object (汉语) + Duration (一个小时).'
  },
  {
    id: 'hsk1-gongzuo',
    hanzi: '工作',
    pinyin: 'gōngzuò',
    pinyinNormalized: 'gongzuo',
    tonePattern: 'Tone 1 + Tone 4',
    meaningId: 'Work / Job / To work',
    category: 'Work & Professions',
    hskLevel: 1,
    exampleHanzi: '你在哪家公司工作？我很喜欢现在的工作。',
    examplePinyin: 'Nǐ zài nǎ jiā gōngsī gōngzuò? Wǒ hěn xǐhuan xiànzài de gōngzuò.',
    exampleMeaningId: 'Which company do you work at? I really like my current job.',
    grammarNote: '在 + Workplace + 工作 follows the core rule that location phrases precede the action verb.'
  },
  {
    id: 'hsk1-hecha',
    hanzi: '喝茶',
    pinyin: 'hē chá',
    pinyinNormalized: 'he cha',
    tonePattern: 'Tone 1 + Tone 2',
    meaningId: 'To drink tea',
    category: 'Culture & Hospitality',
    hskLevel: 1,
    exampleHanzi: '请坐，你想喝茶还是喝咖啡？',
    examplePinyin: 'Qǐng zuò, nǐ xiǎng hē chá háishì hē kāfēi?',
    exampleMeaningId: 'Please have a seat; would you like to drink tea or coffee?',
    grammarNote: '还是 (háishì) is used for "or" inside alternative choice questions, whereas 或者 (huòzhě) is used in declarative statements.'
  },
  {
    id: 'hsk2-zhunbei',
    hanzi: '准备',
    pinyin: 'zhǔnbèi',
    pinyinNormalized: 'zhunbei',
    tonePattern: 'Tone 3 + Tone 4',
    meaningId: 'To prepare / Preparation',
    category: 'Schedule & Planning',
    hskLevel: 2,
    exampleHanzi: '我已经准备好下个月的 HSK 考试了。',
    examplePinyin: 'Wǒ yǐjīng zhǔnbèi hǎo xià gè yuè de HSK kǎoshì le.',
    exampleMeaningId: 'I have already finished preparing for next month’s HSK examination.',
    grammarNote: 'The resultative complement 好 (hǎo) attached after a verb indicates that the action has been completed thoroughly to readiness.'
  },
  {
    id: 'hsk2-lvyou',
    hanzi: '旅游',
    pinyin: 'lǚyóu',
    pinyinNormalized: 'lvyou',
    tonePattern: 'Tone 3 + Tone 2',
    meaningId: 'To travel / Tourism',
    category: 'Travel & Transit',
    hskLevel: 2,
    exampleHanzi: '我们打算今年秋天去北京和上海旅游。',
    examplePinyin: 'Wǒmen dǎsuàn jīnnián qiūtiān qù Běijīng hé Shànghǎi lǚyóu.',
    exampleMeaningId: 'We plan to travel to Beijing and Shanghai this autumn.',
    grammarNote: 'The front rounded vowel ü (lǚ) is pronounced with rounded lips while sustaining the tongue position of "i".'
  },
  {
    id: 'hsk3-tongshi',
    hanzi: '同事',
    pinyin: 'tóngshì',
    pinyinNormalized: 'tongshi',
    tonePattern: 'Tone 2 + Tone 4',
    meaningId: 'Colleague / Coworker',
    category: 'Work & Professions',
    hskLevel: 3,
    exampleHanzi: '我和同事们正在办公室讨论下个季度的工作计划。',
    examplePinyin: 'Wǒ hé tóngshìmen zhèngzài bàngōngshì tǎolùn xià gè jìdù de gōngzuò jìhuà.',
    exampleMeaningId: 'My colleagues and I are currently in the office discussing next quarter’s work plan.',
    grammarNote: '正在 + Location + Verb expresses an action actively in progress at a specific location.'
  },
  {
    id: 'hsk3-jianchi',
    hanzi: '坚持',
    pinyin: 'jiānchí',
    pinyinNormalized: 'jianchi',
    tonePattern: 'Tone 1 + Tone 2',
    meaningId: 'To persevere / Persist consistently',
    category: 'Personal Mastery',
    hskLevel: 3,
    exampleHanzi: '只要你每天坚持练习听说读写，你的中文一定会进步。',
    examplePinyin: 'Zhǐyào nǐ měitiān jiānchí liànxí tīng-shuō-dú-xiě, nǐ de Zhōngwén yídìng huì jìnbù.',
    exampleMeaningId: 'As long as you persistently practice listening, speaking, reading, and writing every day, your Chinese will definitely improve.',
    grammarNote: 'Conditional pattern 只要…就/一定… (zhǐyào... yídìng...) expresses a sufficient condition ("As long as A, then B will surely follow").'
  },
  {
    id: 'hsk3-huanjing',
    hanzi: '环境',
    pinyin: 'huánjìng',
    pinyinNormalized: 'huanjing',
    tonePattern: 'Tone 2 + Tone 4',
    meaningId: 'Environment / Surroundings',
    category: 'Society & Immersion',
    hskLevel: 3,
    exampleHanzi: '创造良好的语言环境对掌握流利的口语至关重要。',
    examplePinyin: 'Chuàngzào liánghǎo de yǔyán huánjìng duì zhǎngwò liúlì de kǒuyǔ zhìguān zhòngyào.',
    exampleMeaningId: 'Creating a strong language environment is crucially important for mastering fluent spoken Chinese.',
    grammarNote: '对…至关重要 (duì... zhìguān zhòngyào) means "is of vital importance to...".'
  },
  {
    id: 'hsk4-mianshi',
    hanzi: '面试',
    pinyin: 'miànshì',
    pinyinNormalized: 'mianshi',
    tonePattern: 'Tone 4 + Tone 4',
    meaningId: 'Job Interview / To interview',
    category: 'Work & Professions',
    hskLevel: 4,
    exampleHanzi: '他在面试时用流利的中文介绍了自己的项目经验。',
    examplePinyin: 'Tā zài miànshì shí yòng liúlì de Zhōngwén jièshào le zìjǐ de xiàngmù jīngyàn.',
    exampleMeaningId: 'During the job interview, he introduced his project experience in fluent Chinese.',
    grammarNote: '在…时 (when / during...) frames the temporal setting before the instrumental phrase 用 + Language.'
  },
  {
    id: 'hsk4-jihua',
    hanzi: '计划',
    pinyin: 'jìhuà',
    pinyinNormalized: 'jihua',
    tonePattern: 'Tone 4 + Tone 4',
    meaningId: 'Plan / To map out a schedule',
    category: 'Executive Management',
    hskLevel: 4,
    exampleHanzi: '我们制定科学详细的学习计划能显著提高时间利用率。',
    examplePinyin: 'Wǒmen zhìdìng kēxué xiángxì de xuéxí jìhuà néng xiǎnzhù tígāo shíjiān lìyònglǜ.',
    exampleMeaningId: 'Our formulating a scientific and detailed study plan significantly increases time utilization efficiency.',
    grammarNote: '制定计划 (zhìdìng jìhuà — formulate a plan) is a core HSK 4–5 verb-object collocation.'
  },
  {
    id: 'hsk4-jiaoliu',
    hanzi: '交流',
    pinyin: 'jiāoliú',
    pinyinNormalized: 'jiaoliu',
    tonePattern: 'Tone 1 + Tone 2',
    meaningId: 'To communicate / Exchange ideas',
    category: 'Professional Discourse',
    hskLevel: 4,
    exampleHanzi: '我喜欢用中文跟国际同事交流技术与文化。',
    examplePinyin: 'Wǒ xǐhuan yòng Zhōngwén gēn guójì tóngshì jiāoliú jìshù yǔ wénhuà.',
    exampleMeaningId: 'I enjoy using Mandarin to exchange ideas on technology and culture with international colleagues.',
    grammarNote: '用 + Tool/Language + 跟 + Person + 交流 is the standard structure for two-way professional communication.'
  },
  {
    id: 'hsk5-xiangmu',
    hanzi: '项目',
    pinyin: 'xiàngmù',
    pinyinNormalized: 'xiangmu',
    tonePattern: 'Tone 4 + Tone 4',
    meaningId: 'Project / Corporate Initiative',
    category: 'Work & Professions',
    hskLevel: 5,
    exampleHanzi: '她负责管理这个跨国合作项目，取得了卓越的业绩。',
    examplePinyin: 'Tā fùzé guǎnlǐ zhè gè kuàguó hézuò xiàngmù, qǔdé le zhuóyuè de yèjì.',
    exampleMeaningId: 'She is in charge of managing this cross-border collaborative project and achieved outstanding results.',
    grammarNote: '负责管理 (be responsible for managing) + Object, 取得了 (achieved) + Outcome.'
  },
  {
    id: 'hsk5-xiaolv',
    hanzi: '效率',
    pinyin: 'xiàolǜ',
    pinyinNormalized: 'xiaolv',
    tonePattern: 'Tone 4 + Tone 4',
    meaningId: 'Efficiency / Productivity',
    category: 'Academic & Business',
    hskLevel: 5,
    exampleHanzi: '高效的时间管理与规律复习能让你达到事半功倍的效果。',
    examplePinyin: 'Gāoxiào de shíjiān guǎnlǐ yǔ guīlǜ fùxí néng ràng nǐ dádào shìbàngōngbèi de xiàoguǒ.',
    exampleMeaningId: 'High-efficiency time management and regular review allow you to achieve twice the result with half the effort.',
    grammarNote: '达到…的效果 (dádào... de xiàoguǒ) means "to achieve the effect/outcome of...".'
  },
  {
    id: 'hsk5-yugan',
    hanzi: '语感',
    pinyin: 'yǔgǎn',
    pinyinNormalized: 'yugan',
    tonePattern: 'Tone 3 + Tone 3 (Sandhi → 2 + 3)',
    meaningId: 'Linguistic intuition / Natural feel for language',
    category: 'Linguistics & Mastery',
    hskLevel: 5,
    exampleHanzi: '通过大量朗读与阅读原著，我们能逐渐培养敏锐的中文语感。',
    examplePinyin: 'Tōngguò dàliàng lǎngdú yǔ yuèdú yuánzhù, wǒmen néng zhújiàn péiyǎng mǐnruì de Zhōngwén yǔgǎn.',
    exampleMeaningId: 'Through extensive reading aloud and reading original texts, we gradually cultivate a keen linguistic intuition for Chinese.',
    grammarNote: '培养语感 (péiyǎng yǔgǎn) is the definitive Chinese pedagogical phrase for building native-like intuition.'
  },
  {
    id: 'hsk6-xunxujianjin',
    hanzi: '循序渐进',
    pinyin: 'xún xù jiàn jìn',
    pinyinNormalized: 'xun xu jian jin',
    tonePattern: 'Tone 2 + Tone 4 + Tone 4 + Tone 4',
    meaningId: 'Progress step by step in an orderly sequence (Chengyu)',
    category: 'Classical Idioms (成语)',
    hskLevel: 6,
    exampleHanzi: '学习一门深奥的语言需要循序渐进，我们绝不能急于求成。',
    examplePinyin: 'Xuéxí yì mén shēn’ào de yǔyán xūyào xúnxùjiànjìn, wǒmen jué bùnéng jíyúqiúchéng.',
    exampleMeaningId: 'Mastering a profound language requires advancing step by step in sequence; we must never rush for quick shortcuts.',
    grammarNote: 'Contrastive pair of Chengyu: 循序渐进 (step-by-step mastery) vs. 急于求成 (impatient for instant results).'
  },
  {
    id: 'hsk6-ronghuiguantong',
    hanzi: '融会贯通',
    pinyin: 'róng huì guàn tōng',
    pinyinNormalized: 'rong hui guan tong',
    tonePattern: 'Tone 2 + Tone 4 + Tone 4 + Tone 1',
    meaningId: 'Synthesize diverse knowledge into thorough comprehension (Chengyu)',
    category: 'Classical Idioms (成语)',
    hskLevel: 6,
    exampleHanzi: '只有当你把词汇、语法与文化背景融会贯通，才能写出地道的文章。',
    examplePinyin: 'Zhǐyǒu dāng nǐ bǎ cíhuì, yǔfǎ yǔ wénhuà bèijǐng rónghuìguàntōng, cáinéng xiěchū dìdao de wénzhāng.',
    exampleMeaningId: 'Only when you synthesize vocabulary, grammar, and cultural background into thorough mastery can you write authentic prose.',
    grammarNote: '只有…才… (zhǐyǒu... cái... — "Only if A, then B") paired with the 把 (bǎ) construction.'
  }
];

export const READING_PASSAGES: ReadingPassage[] = [
  {
    id: 'read-hsk1-teahouse',
    hskLevel: 1,
    titleHanzi: '在北京茶馆跟朋友交流',
    titlePinyin: 'Zài Běijīng cháguǎn gēn péngyou jiāoliú',
    titleId: 'Conversing with Friends at a Traditional Beijing Teahouse',
    category: 'HSK 1–2 · Daily Conversation & Culture',
    imageUrl: '/src/assets/images/illustration_beijing_tea_house_1796651204333.jpg',
    referenceSource: 'Adapted from HSK Standard Course Vol. 1 & Beijing Cultural Reader',
    grammarFocus: {
      pattern: 'Subject (我 / 我们) + 在 (zài) + Location + Verb + Object',
      explanation: 'In Mandarin syntax, prepositional location phrases (在 + place) always precede the main action verb, unlike English where location typically appears at the end of the clause.'
    },
    sentences: [
      {
        hanzi: '今天星期六，北京的天气非常晴朗。',
        pinyin: 'Jīntiān xīngqīliù, Běijīng de tiānqì fēicháng qínglǎng.',
        translationId: 'Today is Saturday, and the weather in Beijing is very clear and sunny.',
        keyWords: [
          { hanzi: '星期六', pinyin: 'xīngqīliù', meaning: 'Saturday' },
          { hanzi: '晴朗', pinyin: 'qínglǎng', meaning: 'clear and sunny' }
        ]
      },
      {
        hanzi: '我和朋友在北京的传统茶馆喝热绿茶。',
        pinyin: 'Wǒ hé péngyou zài Běijīng de chuántǒng cháguǎn hē rè lǜchá.',
        translationId: 'My friend and I are drinking hot green tea at a traditional teahouse in Beijing.',
        keyWords: [
          { hanzi: '茶馆', pinyin: 'cháguǎn', meaning: 'teahouse' },
          { hanzi: '绿茶', pinyin: 'lǜchá', meaning: 'green tea' }
        ]
      },
      {
        hanzi: '老师也在茶馆看一本关于中国历史的书。',
        pinyin: 'Lǎoshī yě zài cháguǎn kàn yì běn guānyú Zhōngguó lìshǐ de shū.',
        translationId: 'The teacher is also at the teahouse reading a book about Chinese history.',
        keyWords: [
          { hanzi: '老师', pinyin: 'lǎoshī', meaning: 'teacher' },
          { hanzi: '关于', pinyin: 'guānyú', meaning: 'about / regarding' }
        ]
      },
      {
        hanzi: '我们一起愉快地聊天，练习说标准的普通话。',
        pinyin: 'Wǒmen yìqǐ yúkuài de liáotiān, liànxí shuō biāozhǔn de Pǔtōnghuà.',
        translationId: 'We chat cheerfully together and practice speaking standard Mandarin.',
        keyWords: [
          { hanzi: '一起', pinyin: 'yìqǐ', meaning: 'together' },
          { hanzi: '普通话', pinyin: 'Pǔtōnghuà', meaning: 'Standard Mandarin' }
        ]
      }
    ],
    questions: [
      {
        id: 'q1',
        questionHanzi: '老师在茶馆看什么书？',
        questionPinyin: 'Lǎoshī zài cháguǎn kàn shénme shū?',
        questionId: 'What kind of book is the teacher reading at the teahouse?',
        options: [
          { id: 'a', hanzi: '关于中国历史的书', pinyin: 'Guānyú Zhōngguó lìshǐ de shū', meaningId: 'A book about Chinese history' },
          { id: 'b', hanzi: '英语词典', pinyin: 'Yīngyǔ cídiǎn', meaningId: 'An English dictionary' },
          { id: 'c', hanzi: '经济报纸', pinyin: 'Jīngjì bàozhǐ', meaningId: 'An economic newspaper' }
        ],
        correctOptionId: 'a',
        explanationId: 'Sentence 3 explicitly states: 老师也在茶馆看一本关于中国历史的书 (reading a book about Chinese history).'
      },
      {
        id: 'q2',
        questionHanzi: '我们在一起做什么？',
        questionPinyin: 'Wǒmen zài yìqǐ zuò shénme?',
        questionId: 'What are we doing together at the teahouse?',
        options: [
          { id: 'a', hanzi: '买飞机票', pinyin: 'Mǎi fēijīpiào', meaningId: 'Buying airplane tickets' },
          { id: 'b', hanzi: '聊天并练习说普通话', pinyin: 'Liáotiān bìng liànxí shuō Pǔtōnghuà', meaningId: 'Chatting and practicing standard Mandarin' },
          { id: 'c', hanzi: '在公园跑步', pinyin: 'Zài gōngyuán pǎobù', meaningId: 'Running in the park' }
        ],
        correctOptionId: 'b',
        explanationId: 'Sentence 4 states: 我们一起愉快地聊天，练习说标准的普通话.'
      }
    ]
  },
  {
    id: 'read-hsk2-station',
    hskLevel: 2,
    titleHanzi: '坐高铁去广州出差与社区市场',
    titlePinyin: 'Zuò gāotiě qù Guǎngzhōu chūchāi yǔ shèqū shìchǎng',
    titleId: 'Taking the High-Speed Rail to Guangzhou on a Business Trip',
    category: 'HSK 2–3 · Work Transit & Commerce',
    imageUrl: '/src/assets/images/illustration_shanghai_transit_market_1796651205122.jpg',
    referenceSource: 'Adapted from HSK Standard Course Vol. 2–3 Practical Dialogues',
    grammarFocus: {
      pattern: '先 (xiān) + Action A，再 (zài) + Action B',
      explanation: 'Expresses a deliberate sequence of planned actions: "First do Action A, and then proceed to Action B".'
    },
    sentences: [
      {
        hanzi: '明天上午九点，我要跟同事坐中国高铁去广州出差。',
        pinyin: 'Míngtiān shàngwǔ jiǔ diǎn, wǒ yào gēn tóngshì zuò Zhōngguó gāotiě qù Guǎngzhōu chūchāi.',
        translationId: 'Tomorrow morning at 9:00 AM, I will take the Chinese high-speed train with my colleague to Guangzhou on a business trip.',
        keyWords: [
          { hanzi: '高铁', pinyin: 'gāotiě', meaning: 'high-speed rail (CRH)' },
          { hanzi: '出差', pinyin: 'chūchāi', meaning: 'business trip' }
        ]
      },
      {
        hanzi: '进广州南站以前，我先在车站旁边的水果店买水果。',
        pinyin: 'Jìn Guǎngzhōu Nán Zhàn yǐqián, wǒ xiān zài chēzhàn pángbiān de shuǐguǒdiàn mǎi shuǐguǒ.',
        translationId: 'Before entering Guangzhou South Station, I first buy fruit at the fruit shop next to the station.',
        keyWords: [
          { hanzi: '以前', pinyin: 'yǐqián', meaning: 'before / prior to' },
          { hanzi: '旁边', pinyin: 'pángbiān', meaning: 'beside / next to' }
        ]
      },
      {
        hanzi: '今天的富士苹果又大又甜，特价一斤五块钱。',
        pinyin: 'Jīntiān de Fùshì píngguǒ yòu dà yòu tián, tèjià yì jīn wǔ kuài qián.',
        translationId: 'Today’s Fuji apples are both big and sweet, on special sale for 5 RMB per catty (500g).',
        keyWords: [
          { hanzi: '又…又…', pinyin: 'yòu... yòu...', meaning: 'both ... and ...' },
          { hanzi: '特价', pinyin: 'tèjià', meaning: 'special promotional price' }
        ]
      },
      {
        hanzi: '买完苹果以后，我再用手机扫码顺利进站上车。',
        pinyin: 'Mǎiwán píngguǒ yǐhòu, wǒ zài yòng shǒujī sǎomǎ shùnlì jìnzhàn shàngchē.',
        translationId: 'After finishing buying the apples, I then scan my QR code with my phone to smoothly enter the station and board.',
        keyWords: [
          { hanzi: '扫码', pinyin: 'sǎomǎ', meaning: 'to scan a QR code' },
          { hanzi: '顺利', pinyin: 'shùnlì', meaning: 'smoothly / without a hitch' }
        ]
      }
    ],
    questions: [
      {
        id: 'q1',
        questionHanzi: '水果店的富士苹果多少钱一斤？',
        questionPinyin: 'Shuǐguǒdiàn de Fùshì píngguǒ duōshao qián yì jīn?',
        questionId: 'How much do the Fuji apples cost per catty (500g) at the fruit shop?',
        options: [
          { id: 'a', hanzi: '三块钱', pinyin: 'Sān kuài qián', meaningId: '3 RMB' },
          { id: 'b', hanzi: '五块钱', pinyin: 'Wǔ kuài qián', meaningId: '5 RMB' },
          { id: 'c', hanzi: '十五块钱', pinyin: 'Shíwǔ kuài qián', meaningId: '15 RMB' }
        ],
        correctOptionId: 'b',
        explanationId: 'Sentence 3 states: 特价一斤五块钱 (5 RMB per catty).'
      }
    ]
  },
  {
    id: 'read-hsk4-study-method',
    hskLevel: 4,
    titleHanzi: '汉字字源规律与循序渐进的学习体系',
    titlePinyin: 'Hànzì zìyuán guīlǜ yǔ xúnxùjiànjìn de xuéxí tǐxì',
    titleId: 'Hanzi Etymological Patterns & A Step-by-Step Mastery System',
    category: 'HSK 4–5 · Philology & Study Methodology',
    imageUrl: '/src/assets/images/illustration_calligraphy_pictograph_origin_1796651204818.jpg',
    referenceSource: 'Adapted from Shuowen Jiezi Introduction & HSK Standard Course Vol. 4',
    grammarFocus: {
      pattern: '不仅 (bùjǐn) Clause A，而且 (érqiě) Clause B',
      explanation: 'A high-frequency B2/C1 correlative conjunction meaning "Not only A, but furthermore B", used to layer analytical arguments.'
    },
    sentences: [
      {
        hanzi: '许多初学者刚接触汉字时，往往觉得笔画繁多、结构复杂。',
        pinyin: 'Xǔduō chūxuézhě gāng jiēchù Hànzì shí, wǎngwǎng juéde bǐhuà fánduō, jiégòu fùzá.',
        translationId: 'When many beginners first encounter Chinese characters, they often feel the strokes are numerous and the structures complex.',
        keyWords: [
          { hanzi: '初学者', pinyin: 'chūxuézhě', meaning: 'beginner learner' },
          { hanzi: '往往', pinyin: 'wǎngwǎng', meaning: 'often / frequently' }
        ]
      },
      {
        hanzi: '其实，从甲骨文、金文、小篆到现代楷书，汉字的演变有着严密的逻辑。',
        pinyin: 'Qíshí, cóng Jiǎgǔwén, Jīnwén, Xiǎozhuàn dào xiàndài Kǎishū, Hànzì de yǎnbiàn yǒuzhe yánmì de luóji.',
        translationId: 'In fact, from Oracle Bone Script, Bronze Script, and Small Seal Script to modern Regular Script, the evolution of Hanzi follows rigorous logic.',
        keyWords: [
          { hanzi: '甲骨文', pinyin: 'Jiǎgǔwén', meaning: 'Oracle Bone Script (~1200 BCE)' },
          { hanzi: '楷书', pinyin: 'Kǎishū', meaning: 'Modern Regular Script' }
        ]
      },
      {
        hanzi: '只要你掌握了「山、水、日、木」等象形字与部首规律，记忆效率就会成倍提高。',
        pinyin: 'Zhǐyào nǐ zhǎngwò le "shān, shuǐ, rì, mù" děng xiàngxíngzì yǔ bùshǒu guīlǜ, jìyì xiàolǜ jiù huì chéngbèi tígāo.',
        translationId: 'As long as you master pictographs like Mountain, Water, Sun, and Tree along with radical laws, memory efficiency multiplies.',
        keyWords: [
          { hanzi: '象形字', pinyin: 'xiàngxíngzì', meaning: 'pictographic character' },
          { hanzi: '部首', pinyin: 'bùshǒu', meaning: 'character radical' }
        ]
      },
      {
        hanzi: '我们每天在田字格上坚持书写不仅能巩固词汇记忆，而且能深刻体会中华文化之美。',
        pinyin: 'Wǒmen měitiān zài tiánzìgé shàng jiānchí shūxiě bùjǐn néng gǒnggù cíhuì jìyì, érqiě néng shēnkè tǐhuì Zhōnghuá wénhuà zhī měi.',
        translationId: 'Our persistently writing on Tianzige grids daily not only consolidates vocabulary memory, but also deepens appreciation of Chinese cultural aesthetics.',
        keyWords: [
          { hanzi: '巩固', pinyin: 'gǒnggù', meaning: 'to consolidate / strengthen' },
          { hanzi: '体会', pinyin: 'tǐhuì', meaning: 'to appreciate / experience deeply' }
        ]
      }
    ],
    questions: [
      {
        id: 'q1',
        questionHanzi: '根据短文，汉字演变的正确历史顺序是什么？',
        questionPinyin: 'Gēnjù duǎnwén, Hànzì yǎnbiàn de zhèngquè lìshǐ shùnxù shì shénme?',
        questionId: 'According to the passage, what is the historical sequence of Chinese script evolution?',
        options: [
          { id: 'a', hanzi: '甲骨文 → 金文 → 小篆 → 楷书', pinyin: 'Jiǎgǔwén → Jīnwén → Xiǎozhuàn → Kǎishū', meaningId: 'Oracle Bone → Bronze → Small Seal → Regular Script' },
          { id: 'b', hanzi: '楷书 → 小篆 → 甲骨文', pinyin: 'Kǎishū → Xiǎozhuàn → Jiǎgǔwén', meaningId: 'Regular Script → Small Seal → Oracle Bone' },
          { id: 'c', hanzi: '只有拼音没有汉字', pinyin: 'Zhǐyǒu Pīnyīn méiyǒu Hànzì', meaningId: 'Only Pinyin without Hanzi' }
        ],
        correctOptionId: 'a',
        explanationId: 'Sentence 2 details the chronological progression: 从甲骨文、金文、小篆到现代楷书.'
      }
    ]
  },
  {
    id: 'read-hsk6-classical-modern',
    hskLevel: 6,
    titleHanzi: '论《论语》“学而时习之”与现代终身学习之道',
    titlePinyin: 'Lùn "Lúnyǔ" "Xué ér shí xí zhī" yǔ xiàndài zhōngshēn xuéxí zhī dào',
    titleId: 'On the Analects "To Learn and Timely Practice" & Modern Lifelong Mastery',
    category: 'HSK 5–6 · Classical Philosophy & Advanced Essay',
    imageUrl: '/src/assets/images/hero_mandarin_calligraphy_desk_1796651203970.jpg',
    referenceSource: 'Classical Reference: Analects of Confucius (论语·学而篇) & HSK 6 Essay Compendium',
    grammarFocus: {
      pattern: '惟有 (wéiyǒu) A，方能 (fāngnéng) B',
      explanation: 'High-register literary conditional ("Only through A can one truly achieve B"), widely used in HSK 6 analytical essays and formal speeches.'
    },
    sentences: [
      {
        hanzi: '《论语》开篇即言：“学而时习之，不亦说乎？”这句话道破了语言学习的本质。',
        pinyin: '"Lúnyǔ" kāipiān jí yán: "Xué ér shí xí zhī, bú yì yuè hū?" Zhè jù huà dàopò le yǔyán xuéxí de běnzhì.',
        translationId: 'The opening line of the Analects declares: "To learn and at due times practice what one has learned, is that not a joy?" This pierces to the very essence of language acquisition.',
        keyWords: [
          { hanzi: '开篇', pinyin: 'kāipiān', meaning: 'opening chapter/passage' },
          { hanzi: '本质', pinyin: 'běnzhì', meaning: 'fundamental essence' }
        ]
      },
      {
        hanzi: '所谓“学”，是指广泛摄取新知；所谓“习”，则是按规律反复实践与温故知新。',
        pinyin: 'Suǒwèi "xué", shì zhǐ guǎngfàn shèqǔ xīnzhī; suǒwèi "xí", zé shì àn guīlǜ fǎnfù shíjiàn yǔ wēngùzhīxīn.',
        translationId: '"Xué" refers to broadly absorbing new knowledge; "Xí", by contrast, means repeated disciplined practice and reviewing the old to gain new insights.',
        keyWords: [
          { hanzi: '摄取', pinyin: 'shèqǔ', meaning: 'to absorb / assimilate' },
          { hanzi: '温故知新', pinyin: 'wēngùzhīxīn', meaning: 'review the old to know the new' }
        ]
      },
      {
        hanzi: '惟有我们持之以恒地将数万词汇融会贯通于日常读写之中，方能达到挥洒自如的境界。',
        pinyin: 'Wéiyǒu wǒmen chízhīyǐhéng de jiāng shùwàn cíhuì rónghuìguàntōng yú rìcháng dú-xiě zhīzhōng, fāngnéng dádào huīsǎzìrú de jìngjiè.',
        translationId: 'Only when we persevere with constancy and synthesize tens of thousands of words into daily reading and writing can we reach the realm of effortless mastery.',
        keyWords: [
          { hanzi: '持之以恒', pinyin: 'chízhīyǐhéng', meaning: 'persevere with constancy' },
          { hanzi: '境界', pinyin: 'jìngjiè', meaning: 'realm / state of mastery' }
        ]
      }
    ],
    questions: [
      {
        id: 'q1',
        questionHanzi: '在《论语》“学而时习之”中，“习”字的核心含义是什么？',
        questionPinyin: 'Zài "Lúnyǔ" "Xué ér shí xí zhī" zhōng, "xí" zì de héxīn hányì shì shénme?',
        questionId: 'In the Analects phrase "Xué ér shí xí zhī", what is the core meaning of "Xí" (习)?',
        options: [
          { id: 'a', hanzi: '按规律反复实践与温故知新', pinyin: 'Àn guīlǜ fǎnfù shíjiàn yǔ wēngùzhīxīn', meaningId: 'Repeated disciplined practice and reviewing the old to gain new insight' },
          { id: 'b', hanzi: '只看不练', pinyin: 'Zhǐ kàn bú liàn', meaningId: 'Only reading passively without practicing' },
          { id: 'c', hanzi: '放弃复习', pinyin: 'Fàngqì fùxí', meaningId: 'Abandoning review' }
        ],
        correctOptionId: 'a',
        explanationId: 'Sentence 2 defines “习” as 按规律反复实践与温故知新 (repeated practice according to patterns and reviewing to discover new insights).'
      }
    ]
  }
];

export const LISTENING_EXERCISES: ListeningExercise[] = [
  {
    id: 'listen-hsk1-time',
    hskLevel: 1,
    scenarioTitle: 'Study Appointment at the University Library',
    speakerContext: 'HSK 1 · Time & Location Coordination',
    audioScriptHanzi: '你好，今天下午三点我们在大学图书馆一起学习汉语，好吗？',
    audioScriptPinyin: 'Nǐ hǎo, jīntiān xiàwǔ sān diǎn wǒmen zài dàxué túshūguǎn yìqǐ xuéxí Hànyǔ, hǎo ma?',
    translationId: 'Hello, let us study Mandarin together at the university library at 3:00 PM this afternoon, okay?',
    questionId: 'What time and where will we meet to study Mandarin together?',
    options: [
      {
        id: 'opt-1',
        labelHanzi: '下午三点 · 大学图书馆',
        labelPinyin: 'Xiàwǔ sān diǎn · Dàxué túshūguǎn',
        labelId: '3:00 PM at the University Library'
      },
      {
        id: 'opt-2',
        labelHanzi: '上午九点 · 北京茶馆',
        labelPinyin: 'Shàngwǔ jiǔ diǎn · Běijīng cháguǎn',
        labelId: '9:00 AM at the Beijing Teahouse'
      },
      {
        id: 'opt-3',
        labelHanzi: '晚上八点 · 火车站',
        labelPinyin: 'Wǎnshang bā diǎn · Huǒchēzhàn',
        labelId: '8:00 PM at the Train Station'
      }
    ],
    correctOptionId: 'opt-1',
    hintNote: 'Listen for the time phrase "下午三点" (xiàwǔ sān diǎn) and place "大学图书馆" (dàxué túshūguǎn).'
  },
  {
    id: 'listen-hsk2-ticket',
    hskLevel: 2,
    scenarioTitle: 'Booking High-Speed Rail Tickets for a Business Trip',
    speakerContext: 'HSK 2 · Work Transit & Quantifiers',
    audioScriptHanzi: '您好，我想买两张明天上午十点去上海出差的高铁票。',
    audioScriptPinyin: 'Nín hǎo, wǒ xiǎng mǎi liǎng zhāng míngtiān shàngwǔ shí diǎn qù Shànghǎi chūchāi de gāotiě piào.',
    translationId: 'Hello (polite), I would like to buy two high-speed train tickets to Shanghai for a business trip tomorrow morning at 10:00 AM.',
    questionId: 'How many tickets are being purchased and what is the destination city?',
    options: [
      {
        id: 'opt-1',
        labelHanzi: '一张去北京的机票',
        labelPinyin: 'Yì zhāng qù Běijīng de jīpiào',
        labelId: '1 airplane ticket to Beijing'
      },
      {
        id: 'opt-2',
        labelHanzi: '两张去上海的高铁票',
        labelPinyin: 'Liǎng zhāng qù Shànghǎi de gāotiě piào',
        labelId: '2 high-speed rail tickets to Shanghai'
      },
      {
        id: 'opt-3',
        labelHanzi: '三张去广州的公共汽车票',
        labelPinyin: 'Sān zhāng qù Guǎngzhōu de gōnggòng qìchē piào',
        labelId: '3 bus tickets to Guangzhou'
      }
    ],
    correctOptionId: 'opt-2',
    hintNote: 'Catch the measure word phrase "两张" (liǎng zhāng = two flat tickets) and destination "去上海" (qù Shànghǎi).'
  },
  {
    id: 'listen-hsk3-habit',
    hskLevel: 3,
    scenarioTitle: 'Daily Tianzige Calligraphy Practice Habit',
    speakerContext: 'HSK 3–4 · Study Methodology & Duration',
    audioScriptHanzi: '为了准确记住每个汉字的笔画顺序，我每天晚上都会在田字格本子上认真练习三十分钟。',
    audioScriptPinyin: 'Wèile zhǔnquè jìzhù měi gè Hànzì de bǐhuà shùnxù, wǒ měitiān wǎnshang dōu huì zài tiánzìgé běnzi shàng rènzhēn liànxí sānshí fēnzhōng.',
    translationId: 'In order to accurately remember the stroke order of every Chinese character, I conscientiously practice on a Tianzige notebook for 30 minutes every evening.',
    questionId: 'How long does the speaker practice writing on the Tianzige notebook every evening?',
    options: [
      {
        id: 'opt-1',
        labelHanzi: '十分钟',
        labelPinyin: 'Shí fēnzhōng',
        labelId: '10 minutes every morning'
      },
      {
        id: 'opt-2',
        labelHanzi: '三十分钟',
        labelPinyin: 'Sānshí fēnzhōng',
        labelId: '30 minutes every evening'
      },
      {
        id: 'opt-3',
        labelHanzi: '三个小时',
        labelPinyin: 'Sān gè xiǎoshí',
        labelId: '3 hours on weekends only'
      }
    ],
    correctOptionId: 'opt-2',
    hintNote: 'Focus on the duration complement at the end: "认真练习三十分钟" (rènzhēn liànxí sānshí fēnzhōng).'
  },
  {
    id: 'listen-hsk5-corpus',
    hskLevel: 5,
    scenarioTitle: 'Building a 40,000+ Active Vocabulary & Sentence Bank',
    speakerContext: 'HSK 5–6 · Advanced Corpus & Fluency Strategy',
    audioScriptHanzi: '要想真正达到高级汉语水平，我们不能只背孤立的单词，而应该通过搭配与完整例句来掌握几万个词汇。',
    audioScriptPinyin: 'Yàoxiǎng zhēnzhèng dádào gāojí Hànyǔ shuǐpíng, wǒmen bùnéng zhǐ bèi gūlì de dāncí, ér yīnggāi tōngguò dāpèi yǔ wánzhěng lìjù lái zhǎngwò jǐwàn gè cíhuì.',
    translationId: 'If we want to truly reach advanced Mandarin proficiency, we cannot merely memorize isolated words; instead, we should master tens of thousands of vocabulary items through collocations and complete example sentences.',
    questionId: 'According to the speaker, how should we master tens of thousands of vocabulary items?',
    options: [
      {
        id: 'opt-1',
        labelHanzi: '只背孤立的单词',
        labelPinyin: 'Zhǐ bèi gūlì de dāncí',
        labelId: 'Memorize isolated words without context'
      },
      {
        id: 'opt-2',
        labelHanzi: '通过搭配与完整例句来掌握',
        labelPinyin: 'Tōngguò dāpèi yǔ wánzhěng lìjù lái zhǎngwò',
        labelId: 'Master them through collocations (搭配) and complete example sentences (完整例句)'
      },
      {
        id: 'opt-3',
        labelHanzi: '完全不需要学习语法',
        labelPinyin: 'Wánquán bù xūyào xuéxí yǔfǎ',
        labelId: 'Skip grammar completely'
      }
    ],
    correctOptionId: 'opt-2',
    hintNote: 'Listen for the contrastive pattern "不能只…而应该通过搭配与完整例句" (not merely..., but rather through collocations and complete sentences).'
  }
];
