import { HskLevel, HSK_ROADMAP_STAGES, StrokePath } from '../data/mandarinData';

export type SkillCategory = 'speaking' | 'writing' | 'listening' | 'reading';

export interface StudySessionLog {
  id: string;
  date: string; // YYYY-MM-DD
  skill: SkillCategory;
  hskLevel: HskLevel;
  durationMinutes: number;
  topicTitle: string;
  accuracyPercent: number;
  charactersPracticed: number;
}

export interface DailySchedulePlan {
  currentHskLevel: HskLevel;
  targetHskLevel: HskLevel;
  dailyMinutesGoal: number;
  studyDaysPerWeek: number;
  allocationPercent: {
    speaking: number;
    writing: number;
    listening: number;
    reading: number;
  };
}

export interface StudyProjectionResult {
  remainingWordsToMaster: number;
  remainingCharactersToMaster: number;
  totalHoursRequired: number;
  weeklyStudyHours: number;
  estimatedWeeksToTarget: number;
  estimatedCompletionDate: string;
  dailyBreakdownMinutes: {
    speaking: number;
    writing: number;
    listening: number;
    reading: number;
  };
}

export interface SkillMasteryMetrics {
  speakingScore: number;
  writingScore: number;
  listeningScore: number;
  readingScore: number;
  overallReadiness: number;
  totalMinutesLogged: number;
  totalCharactersWritten: number;
  activeStreakDays: number;
}

/**
 * Evaluates user stroke accuracy on a 0-100 normalized Tianzige canvas
 * against a target StrokePath.
 */
export function evaluateStrokeTrajectory(
  userPoints: [number, number][],
  targetStroke: StrokePath
): { passed: boolean; accuracyScore: number; feedbackId: string } {
  if (!userPoints || userPoints.length < 2) {
    return {
      passed: false,
      accuracyScore: 0,
      feedbackId: 'Draw along the guided trajectory from the red start point to the target ring.'
    };
  }

  const targetPoints = targetStroke.points;
  const targetStart = targetPoints[0];
  const targetEnd = targetPoints[targetPoints.length - 1];

  const userStart = userPoints[0];
  const userEnd = userPoints[userPoints.length - 1];

  const startDist = Math.hypot(userStart[0] - targetStart[0], userStart[1] - targetStart[1]);
  const endDist = Math.hypot(userEnd[0] - targetEnd[0], userEnd[1] - targetEnd[1]);

  // Check if user drew backwards (started near end and ended near start)
  const reverseStartDist = Math.hypot(userStart[0] - targetEnd[0], userStart[1] - targetEnd[1]);
  const reverseEndDist = Math.hypot(userEnd[0] - targetStart[0], userEnd[1] - targetStart[1]);

  if (reverseStartDist + reverseEndDist < startDist + endDist && reverseStartDist < 22) {
    return {
      passed: false,
      accuracyScore: 30,
      feedbackId: `Reversed stroke direction! ${targetStroke.rule}`
    };
  }

  // Midpoint proximity check
  const targetMid = targetPoints[Math.floor(targetPoints.length / 2)];
  const userMid = userPoints[Math.floor(userPoints.length / 2)];
  const midDist = Math.hypot(userMid[0] - targetMid[0], userMid[1] - targetMid[1]);

  const weightedError = startDist * 0.4 + endDist * 0.4 + midDist * 0.2;
  const rawScore = Math.max(0, Math.min(100, Math.round(100 - weightedError * 1.45)));

  const passed = rawScore >= 60 && startDist <= 28 && endDist <= 30;

  if (passed) {
    return {
      passed: true,
      accuracyScore: Math.max(78, rawScore),
      feedbackId: `Excellent brushwork! ${targetStroke.name} executed with correct stroke order and direction.`
    };
  }

  return {
    passed: false,
    accuracyScore: rawScore,
    feedbackId: `Off-target start/end points. Follow the numbered red dot: ${targetStroke.rule}`
  };
}

/**
 * Normalize Pinyin or Hanzi pronunciation input for Speaking accuracy grading.
 */
export function normalizeMandarinSpeechText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[，。！？、,.!?]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function evaluateSpeakingAttempt(
  targetHanzi: string,
  targetPinyin: string,
  userTranscript: string
): { score: number; passed: boolean; feedbackId: string } {
  const cleanTranscript = userTranscript.trim();
  if (!cleanTranscript) {
    return {
      score: 0,
      passed: false,
      feedbackId: 'No speech or Pinyin input detected. Please speak into the mic or type the Pinyin/Hanzi.'
    };
  }

  // Direct Hanzi match
  const cleanTargetHanzi = targetHanzi.replace(/[，。！？、,.!?\s]/g, '');
  const cleanUserHanzi = cleanTranscript.replace(/[，。！？、,.!?\s]/g, '');

  if (cleanUserHanzi === cleanTargetHanzi) {
    return {
      score: 98,
      passed: true,
      feedbackId: 'Outstanding pronunciation & tone accuracy! Every Hanzi syllable was articulated clearly.'
    };
  }

  // Normalized Pinyin comparison
  const normTarget = normalizeMandarinSpeechText(targetPinyin);
  const normUser = normalizeMandarinSpeechText(cleanTranscript);

  if (normUser === normTarget || normUser.replace(/\s+/g, '') === normTarget.replace(/\s+/g, '')) {
    return {
      score: 94,
      passed: true,
      feedbackId: 'Accurate Pinyin articulation! Keep maintaining crisp pitch contours across Tones 1–4.'
    };
  }

  // Partial overlap calculation
  const targetTokens = normTarget.split(' ').filter(Boolean);
  const userTokens = normUser.split(' ').filter(Boolean);

  let matched = 0;
  for (const token of targetTokens) {
    if (userTokens.includes(token) || cleanUserHanzi.includes(token)) {
      matched++;
    }
  }

  // Also check character overlap if user transcript has Hanzi
  let hanziMatched = 0;
  for (const ch of cleanTargetHanzi) {
    if (cleanUserHanzi.includes(ch)) {
      hanziMatched++;
    }
  }

  const tokenRatio = targetTokens.length > 0 ? matched / targetTokens.length : 0;
  const hanziRatio = cleanTargetHanzi.length > 0 ? hanziMatched / cleanTargetHanzi.length : 0;
  const bestRatio = Math.max(tokenRatio, hanziRatio);
  const computedScore = Math.round(bestRatio * 90);

  if (computedScore >= 65) {
    return {
      score: computedScore,
      passed: true,
      feedbackId: 'Most syllables matched well. Pay close attention to the final syllable pitch contour.'
    };
  }

  return {
    score: Math.max(25, computedScore),
    passed: false,
    feedbackId: `Pronunciation did not match "${targetPinyin}". Listen to the native audio model and repeat.`
  };
}

/**
 * Calculates personalized study schedule timeline and HSK progression projection.
 */
export function calculateStudyTimelineProjection(
  plan: DailySchedulePlan,
  masteredWordsCount: number,
  masteredCharsCount: number,
  referenceDateStr = '2026-12-07'
): StudyProjectionResult {
  const targetStage =
    HSK_ROADMAP_STAGES.find((s) => s.level === plan.targetHskLevel) || HSK_ROADMAP_STAGES[0];
  const currentStage =
    HSK_ROADMAP_STAGES.find((s) => s.level === plan.currentHskLevel) || HSK_ROADMAP_STAGES[0];

  const remainingWordsToMaster = Math.max(0, targetStage.targetWords - masteredWordsCount);
  const remainingCharactersToMaster = Math.max(0, targetStage.targetCharacters - masteredCharsCount);

  // Hours needed between current level baseline and target level
  const baseHoursCompleted =
    plan.currentHskLevel > 1
      ? (HSK_ROADMAP_STAGES.find((s) => s.level === (plan.currentHskLevel - 1))?.estimatedHours ?? 0)
      : Math.min(currentStage.estimatedHours * 0.4, (masteredWordsCount / 150) * 45);

  const totalHoursRequired = Math.max(12, Math.round(targetStage.estimatedHours - baseHoursCompleted));

  const safeDailyMins = Math.max(15, plan.dailyMinutesGoal);
  const safeDaysPerWeek = Math.max(1, Math.min(7, plan.studyDaysPerWeek));
  const weeklyStudyHours = Number(((safeDailyMins * safeDaysPerWeek) / 60).toFixed(1));

  const estimatedWeeksToTarget = Math.max(1, Math.ceil(totalHoursRequired / Math.max(0.5, weeklyStudyHours)));

  const refDate = new Date(`${referenceDateStr}T00:00:00Z`);
  refDate.setUTCDate(refDate.getUTCDate() + estimatedWeeksToTarget * 7);
  const estimatedCompletionDate = refDate.toISOString().slice(0, 10);

  const totalWeight =
    plan.allocationPercent.speaking +
      plan.allocationPercent.writing +
      plan.allocationPercent.listening +
      plan.allocationPercent.reading || 100;

  const speakingMins = Math.round((safeDailyMins * plan.allocationPercent.speaking) / totalWeight);
  const writingMins = Math.round((safeDailyMins * plan.allocationPercent.writing) / totalWeight);
  const listeningMins = Math.round((safeDailyMins * plan.allocationPercent.listening) / totalWeight);
  const readingMins = Math.max(5, safeDailyMins - (speakingMins + writingMins + listeningMins));

  return {
    remainingWordsToMaster,
    remainingCharactersToMaster,
    totalHoursRequired,
    weeklyStudyHours,
    estimatedWeeksToTarget,
    estimatedCompletionDate,
    dailyBreakdownMinutes: {
      speaking: speakingMins,
      writing: writingMins,
      listening: listeningMins,
      reading: readingMins
    }
  };
}

/**
 * Computes personal mastery metrics across Speaking, Writing, Listening, and Reading
 * from logged study sessions and practiced items.
 */
export function computePersonalMasteryMetrics(
  logs: StudySessionLog[],
  masteredCharList: string[],
  masteredVocabList: string[]
): SkillMasteryMetrics {
  const calcSkillAvg = (skill: SkillCategory, fallback: number) => {
    const entries = logs.filter((l) => l.skill === skill);
    if (entries.length === 0) return fallback;
    const sum = entries.reduce((acc, item) => acc + item.accuracyPercent, 0);
    const volumeBonus = Math.min(12, entries.length * 2);
    return Math.min(100, Math.round(sum / entries.length + volumeBonus * 0.4));
  };

  const speakingScore = calcSkillAvg('speaking', 68);
  const writingScore = Math.min(
    100,
    Math.round(calcSkillAvg('writing', 64) + Math.min(10, masteredCharList.length * 1.2))
  );
  const listeningScore = calcSkillAvg('listening', 70);
  const readingScore = Math.min(
    100,
    Math.round(calcSkillAvg('reading', 72) + Math.min(10, masteredVocabList.length * 0.8))
  );

  const overallReadiness = Math.round(
    (speakingScore + writingScore + listeningScore + readingScore) / 4
  );

  const totalMinutesLogged = logs.reduce((acc, item) => acc + item.durationMinutes, 0);
  const loggedChars = logs.reduce((acc, item) => acc + item.charactersPracticed, 0);
  const totalCharactersWritten = Math.max(loggedChars, masteredCharList.length * 5);

  // Compute unique dates count as active streak indicator
  const uniqueDates = new Set(logs.map((l) => l.date));
  const activeStreakDays = Math.max(1, uniqueDates.size);

  return {
    speakingScore,
    writingScore,
    listeningScore,
    readingScore,
    overallReadiness,
    totalMinutesLogged,
    totalCharactersWritten,
    activeStreakDays
  };
}
