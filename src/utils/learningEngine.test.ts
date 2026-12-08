import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateStrokeTrajectory,
  evaluateSpeakingAttempt,
  calculateStudyTimelineProjection,
  computePersonalMasteryMetrics,
  DailySchedulePlan,
  StudySessionLog
} from './learningEngine';
import {
  HANZI_STROKE_CHARACTERS,
  getCharacterWritingGuide
} from '../data/mandarinData';
import {
  TOTAL_CORPUS_CAPACITY,
  CORPUS_CATEGORIES,
  ALL_CORPUS_HANZI_DIRECTORY,
  queryMassiveMandarinCorpus,
  buildCorpusEntryByIndex
} from '../data/massiveCorpusEngine';
import {
  getCharacterPinyinInfo,
  alignSentenceCharactersWithPinyin,
  splitPinyinIntoSyllables
} from '../data/hanziPinyinDictionary';

test('evaluateStrokeTrajectory validates correct left-to-right Heng stroke and rejects reversed stroke', () => {
  const charYi = HANZI_STROKE_CHARACTERS.find((c) => c.char === '一')!;
  const hengStroke = charYi.strokes[0];

  const goodAttempt = evaluateStrokeTrajectory(
    [
      [16, 50],
      [48, 51],
      [84, 50]
    ],
    hengStroke
  );
  assert.equal(goodAttempt.passed, true);
  assert.ok(goodAttempt.accuracyScore >= 80);

  const reversedAttempt = evaluateStrokeTrajectory(
    [
      [84, 50],
      [50, 50],
      [16, 50]
    ],
    hengStroke
  );
  assert.equal(reversedAttempt.passed, false);
  assert.ok(reversedAttempt.feedbackId.includes('Reversed'));
});

test('evaluateSpeakingAttempt grades exact Hanzi and normalized Pinyin accurately', () => {
  const exactHanzi = evaluateSpeakingAttempt('你好', 'nǐ hǎo', '你好');
  assert.equal(exactHanzi.passed, true);
  assert.ok(exactHanzi.score >= 95);

  const pinyinNoTones = evaluateSpeakingAttempt('我每天学习汉语', 'Wǒ měitiān xuéxí Hànyǔ', 'wo meitian xuexi hanyu');
  assert.equal(pinyinNoTones.passed, true);
  assert.ok(pinyinNoTones.score >= 90);

  const wrongPhrase = evaluateSpeakingAttempt('谢谢', 'xièxie', 'zaijian');
  assert.equal(wrongPhrase.passed, false);
});

test('massiveCorpusEngine provides 41,000+ entries with Work & Professions domain, pronoun examples, and mastery status filtering', () => {
  assert.ok(TOTAL_CORPUS_CAPACITY >= 40000);
  assert.ok(CORPUS_CATEGORIES.includes('Work & Professions'));

  const firstEntry = buildCorpusEntryByIndex(0);
  assert.equal(firstEntry.indexNumber, 1);
  assert.ok(firstEntry.hanzi.length > 0);
  assert.ok(firstEntry.sentenceHanzi.includes('我'));
  assert.equal(firstEntry.sentenceHanzi.includes('阿贡'), false);
  assert.equal(firstEntry.sentenceEnglish.includes('Agun'), false);

  const workQuery = queryMassiveMandarinCorpus({
    hskLevel: 'all',
    category: 'Work & Professions',
    searchQuery: '',
    page: 1,
    pageSize: 20
  });
  assert.ok(workQuery.totalMatching >= 3000);
  assert.equal(workQuery.entries[0].category, 'Work & Professions');

  const masteredOnlyQuery = queryMassiveMandarinCorpus({
    hskLevel: 'all',
    category: 'all',
    searchQuery: '',
    page: 1,
    pageSize: 20,
    masteryFilter: 'mastered',
    masteredIds: ['corpus-1', 'corpus-2']
  });
  assert.equal(masteredOnlyQuery.totalMatching, 2);
});

test('getCharacterWritingGuide returns stroke guides for both curated and arbitrary sentence characters', () => {
  assert.ok(HANZI_STROKE_CHARACTERS.length >= 23);
  const gongGuide = getCharacterWritingGuide('工');
  assert.equal(gongGuide.strokeCount, 3);
  assert.ok(gongGuide.relatedWords && gongGuide.relatedWords.length >= 2);

  const arbitraryGuide = getCharacterWritingGuide('面');
  assert.equal(arbitraryGuide.char, '面');
  assert.ok(arbitraryGuide.strokes.length >= 4);
});

test('calculateStudyTimelineProjection computes daily breakdown and completion date', () => {
  const plan: DailySchedulePlan = {
    currentHskLevel: 1,
    targetHskLevel: 3,
    dailyMinutesGoal: 60,
    studyDaysPerWeek: 6,
    allocationPercent: {
      speaking: 25,
      writing: 30,
      listening: 25,
      reading: 20
    }
  };

  const projection = calculateStudyTimelineProjection(plan, 45, 50, '2026-12-07');
  assert.equal(projection.remainingWordsToMaster, 600 - 45);
  assert.equal(projection.weeklyStudyHours, 6);
  assert.equal(
    projection.dailyBreakdownMinutes.speaking +
      projection.dailyBreakdownMinutes.writing +
      projection.dailyBreakdownMinutes.listening +
      projection.dailyBreakdownMinutes.reading,
    60
  );
  assert.ok(projection.estimatedWeeksToTarget > 0);
});

test('computePersonalMasteryMetrics aggregates 4-skill scores and total study volume', () => {
  const sampleLogs: StudySessionLog[] = [
    {
      id: '1',
      date: '2026-12-05',
      skill: 'writing',
      hskLevel: 1,
      durationMinutes: 25,
      topicTitle: 'Stroke Drill',
      accuracyPercent: 92,
      charactersPracticed: 12
    },
    {
      id: '2',
      date: '2026-12-06',
      skill: 'speaking',
      hskLevel: 1,
      durationMinutes: 20,
      topicTitle: 'Tone Contours',
      accuracyPercent: 88,
      charactersPracticed: 8
    },
    {
      id: '3',
      date: '2026-12-07',
      skill: 'listening',
      hskLevel: 1,
      durationMinutes: 30,
      topicTitle: 'Teahouse Dialogue',
      accuracyPercent: 95,
      charactersPracticed: 10
    }
  ];

  const metrics = computePersonalMasteryMetrics(sampleLogs, ['一', '二', '三', '人'], ['hsk1-nihao']);
  assert.equal(metrics.totalMinutesLogged, 75);
  assert.equal(metrics.activeStreakDays, 3);
  assert.ok(metrics.overallReadiness >= 75);
});

test('hanziPinyinDictionary provides single-character Latin Pinyin for all corpus characters and aligns sentence characters', () => {
  assert.ok(ALL_CORPUS_HANZI_DIRECTORY.length >= 440);
  for (const item of ALL_CORPUS_HANZI_DIRECTORY) {
    assert.ok(item.charPinyin && item.charPinyin.length > 0, `Missing charPinyin for ${item.char}`);
    const info = getCharacterPinyinInfo(item.char);
    assert.equal(info.char, item.char);
    assert.ok(info.pinyin.length > 0);
  }

  const syllables = splitPinyinIntoSyllables('xiànzài wǒmen gōngzuò');
  assert.deepEqual(syllables, ['xiàn', 'zài', 'wǒ', 'men', 'gōng', 'zuò']);

  const aligned = alignSentenceCharactersWithPinyin(
    '我每天都认真练习“你好”这个词。',
    'Wǒ měitiān dōu rènzhēn liànxí "nǐ hǎo" zhège cí.'
  );
  assert.ok(aligned.length >= 10);
  assert.equal(aligned[0].char, '我');
  assert.equal(aligned[0].pinyin.toLowerCase(), 'wǒ');
});

test('getCharacterWritingGuide uses authentic MakeMeAHanzi Kaiti vector strokes with exact stroke counts', () => {
  const woGuide = getCharacterWritingGuide('我');
  assert.equal(woGuide.strokeCount, 7);
  assert.ok(woGuide.strokes.every((s) => Boolean(s.outlinePath) && s.points.length >= 2));

  const xueGuide = getCharacterWritingGuide('学');
  assert.equal(xueGuide.strokeCount, 8);
  assert.ok(xueGuide.strokes.every((s) => Boolean(s.outlinePath)));

  const beiGuide = getCharacterWritingGuide('备');
  assert.equal(beiGuide.strokeCount, 8);
  assert.ok(beiGuide.strokes.every((s) => Boolean(s.outlinePath)));
});

