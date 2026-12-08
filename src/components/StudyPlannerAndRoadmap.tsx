import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  CheckCircle2,
  Plus,
  BookMarked,
  Award,
  Pencil,
  Trash2,
  RotateCcw,
  Save,
  X
} from 'lucide-react';
import {
  HskRoadmapStage,
  HskLevel,
  HANZI_STROKE_CHARACTERS
} from '../data/mandarinData';
import { TOTAL_CORPUS_CAPACITY } from '../data/massiveCorpusEngine';
import {
  DailySchedulePlan,
  StudySessionLog,
  SkillCategory,
  calculateStudyTimelineProjection,
  computePersonalMasteryMetrics
} from '../utils/learningEngine';

interface StudyPlannerAndRoadmapProps {
  schedulePlan: DailySchedulePlan;
  onUpdateSchedulePlan: (plan: DailySchedulePlan) => void;
  sessionLogs: StudySessionLog[];
  onAddSessionLog: (log: Omit<StudySessionLog, 'id'>) => void;
  onUpdateSessionLog?: (updatedLog: StudySessionLog) => void;
  onDeleteSessionLog?: (logId: string) => void;
  roadmapStages: HskRoadmapStage[];
  onAddRoadmapStage: (newStage: HskRoadmapStage) => void;
  onUpdateRoadmapStage: (stageId: string, updated: HskRoadmapStage) => void;
  onDeleteRoadmapStage: (stageId: string) => void;
  onResetRoadmapStages: () => void;
  masteredCharacters: string[];
  masteredVocabIds: string[];
  onJumpToView: (view: 'writing' | 'skills' | 'corpus') => void;
}

export const StudyPlannerAndRoadmap: React.FC<StudyPlannerAndRoadmapProps> = ({
  schedulePlan,
  onUpdateSchedulePlan,
  sessionLogs,
  onAddSessionLog,
  onUpdateSessionLog,
  onDeleteSessionLog,
  roadmapStages,
  onAddRoadmapStage,
  onUpdateRoadmapStage,
  onDeleteRoadmapStage,
  onResetRoadmapStages,
  masteredCharacters,
  masteredVocabIds,
  onJumpToView
}) => {
  const [selectedStageId, setSelectedStageId] = useState<string>(
    roadmapStages.find((s) => s.level === schedulePlan.currentHskLevel)?.id ||
      roadmapStages[0]?.id ||
      'stage-hsk-1'
  );

  // Study Session Log Form & Edit State
  const [editingLogId, setEditingLogId] = useState<string | null>(null);
  const [logSkill, setLogSkill] = useState<SkillCategory>('writing');
  const [logHskLevel, setLogHskLevel] = useState<HskLevel>(schedulePlan.currentHskLevel);
  const [logDuration, setLogDuration] = useState<string>('30');
  const [logTopic, setLogTopic] = useState<string>('');
  const [logAccuracy, setLogAccuracy] = useState<string>('92');
  const [logCharsCount, setLogCharsCount] = useState<string>('12');
  const [formError, setFormError] = useState<string | null>(null);
  const [logSuccessNotice, setLogSuccessNotice] = useState<string | null>(null);

  // Roadmap Stage CRUD Editor State
  const [roadmapEditorMode, setRoadmapEditorMode] = useState<'closed' | 'edit' | 'add'>('closed');
  const [stageLevelInput, setStageLevelInput] = useState<HskLevel>(1);
  const [stageBadgeInput, setStageBadgeInput] = useState<string>('');
  const [stageTitleInput, setStageTitleInput] = useState<string>('');
  const [stageCefrInput, setStageCefrInput] = useState<string>('');
  const [stageWordsInput, setStageWordsInput] = useState<string>('300');
  const [stageCharsInput, setStageCharsInput] = useState<string>('300');
  const [stageHoursInput, setStageHoursInput] = useState<string>('100');
  const [stageCompetenciesText, setStageCompetenciesText] = useState<string>('');
  const [stageWritingInput, setStageWritingInput] = useState<string>('');
  const [stageSpeakingInput, setStageSpeakingInput] = useState<string>('');
  const [stageListeningInput, setStageListeningInput] = useState<string>('');
  const [stageReadingInput, setStageReadingInput] = useState<string>('');
  const [newCompetencyItem, setNewCompetencyItem] = useState<string>('');
  const [roadmapNotice, setRoadmapNotice] = useState<string | null>(null);

  const projection = calculateStudyTimelineProjection(
    schedulePlan,
    masteredVocabIds.length * 10,
    masteredCharacters.length * 12
  );

  const metrics = computePersonalMasteryMetrics(
    sessionLogs,
    masteredCharacters,
    masteredVocabIds
  );

  const inspectedStage =
    roadmapStages.find((s) => (s.id || `stage-hsk-${s.level}`) === selectedStageId) ||
    roadmapStages[0];

  const handleOpenEditStage = (stage: HskRoadmapStage) => {
    setStageLevelInput(stage.level);
    setStageBadgeInput(stage.badgeCode);
    setStageTitleInput(stage.titleId);
    setStageCefrInput(stage.cefrEquivalent);
    setStageWordsInput(String(stage.targetWords));
    setStageCharsInput(String(stage.targetCharacters));
    setStageHoursInput(String(stage.estimatedHours));
    setStageCompetenciesText(stage.coreCompetencies.join('\n'));
    setStageWritingInput(stage.writingMilestone);
    setStageSpeakingInput(stage.speakingMilestone);
    setStageListeningInput(stage.listeningMilestone);
    setStageReadingInput(stage.readingMilestone);
    setRoadmapEditorMode('edit');
  };

  const handleOpenAddStage = () => {
    const nextLevel = Math.min(6, (roadmapStages.length + 1)) as HskLevel;
    setStageLevelInput(nextLevel);
    setStageBadgeInput(`HSK ${nextLevel} Custom`);
    setStageTitleInput('Workplace & Professional Mandarin Focus');
    setStageCefrInput('CEFR B1/B2');
    setStageWordsInput('800');
    setStageCharsInput('750');
    setStageHoursInput('150');
    setStageCompetenciesText(
      'Master professional workplace vocabulary, job interviews, and office communication\nWrite structured project reports and business emails in Hanzi'
    );
    setStageWritingInput('Handwrite and type 200+ workplace and technical characters accurately');
    setStageSpeakingInput('Conduct meetings and job interviews in standard Mandarin');
    setStageListeningInput('Comprehend workplace briefings and client calls');
    setStageReadingInput('Read contracts, project schedules, and industry articles');
    setRoadmapEditorMode('add');
  };

  const handleSaveRoadmapStageForm = (e: React.FormEvent) => {
    e.preventDefault();
    const competencies = stageCompetenciesText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const payload: HskRoadmapStage = {
      id:
        roadmapEditorMode === 'edit' && inspectedStage
          ? inspectedStage.id || `stage-hsk-${inspectedStage.level}`
          : `stage-custom-${Date.now()}`,
      level: stageLevelInput,
      badgeCode: stageBadgeInput.trim() || `HSK ${stageLevelInput}`,
      titleId: stageTitleInput.trim() || 'Custom Mandarin Mastery Stage',
      cefrEquivalent: stageCefrInput.trim() || 'CEFR Custom',
      targetWords: Math.max(10, Number(stageWordsInput) || 300),
      targetCharacters: Math.max(10, Number(stageCharsInput) || 300),
      estimatedHours: Math.max(5, Number(stageHoursInput) || 60),
      coreCompetencies:
        competencies.length > 0
          ? competencies
          : ['Master core vocabulary, grammar structures, and stroke order for this stage'],
      writingMilestone: stageWritingInput.trim() || 'Complete target character writing drills',
      speakingMilestone: stageSpeakingInput.trim() || 'Achieve clear tonal pronunciation',
      listeningMilestone: stageListeningInput.trim() || 'Understand contextual dialogues at natural speed',
      readingMilestone: stageReadingInput.trim() || 'Read annotated and unannotated passages smoothly'
    };

    if (roadmapEditorMode === 'edit' && inspectedStage) {
      const targetId = inspectedStage.id || `stage-hsk-${inspectedStage.level}`;
      onUpdateRoadmapStage(targetId, payload);
      setRoadmapNotice(`Updated roadmap stage "${payload.badgeCode} — ${payload.titleId}".`);
    } else {
      onAddRoadmapStage(payload);
      setSelectedStageId(payload.id!);
      setRoadmapNotice(`Added new roadmap stage "${payload.badgeCode} — ${payload.titleId}".`);
    }

    setRoadmapEditorMode('closed');
    setTimeout(() => setRoadmapNotice(null), 4000);
  };

  const handleDeleteCurrentStage = () => {
    if (!inspectedStage) return;
    if (roadmapStages.length <= 1) {
      setRoadmapNotice('At least one roadmap stage must remain. You can edit it or reset to default.');
      setTimeout(() => setRoadmapNotice(null), 4000);
      return;
    }
    const targetId = inspectedStage.id || `stage-hsk-${inspectedStage.level}`;
    const remaining = roadmapStages.filter((s) => (s.id || `stage-hsk-${s.level}`) !== targetId);
    onDeleteRoadmapStage(targetId);
    if (remaining[0]) {
      setSelectedStageId(remaining[0].id || `stage-hsk-${remaining[0].level}`);
    }
    setRoadmapNotice(`Deleted roadmap stage "${inspectedStage.badgeCode}".`);
    setTimeout(() => setRoadmapNotice(null), 4000);
  };

  const handleQuickAddCompetency = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inspectedStage || !newCompetencyItem.trim()) return;
    const targetId = inspectedStage.id || `stage-hsk-${inspectedStage.level}`;
    const updated: HskRoadmapStage = {
      ...inspectedStage,
      id: targetId,
      coreCompetencies: [...inspectedStage.coreCompetencies, newCompetencyItem.trim()]
    };
    onUpdateRoadmapStage(targetId, updated);
    setNewCompetencyItem('');
    setRoadmapNotice(`Added new milestone item to ${inspectedStage.badgeCode}.`);
    setTimeout(() => setRoadmapNotice(null), 3500);
  };

  const handleDeleteCompetencyItem = (compIndex: number) => {
    if (!inspectedStage) return;
    const targetId = inspectedStage.id || `stage-hsk-${inspectedStage.level}`;
    const nextList = inspectedStage.coreCompetencies.filter((_, idx) => idx !== compIndex);
    onUpdateRoadmapStage(targetId, {
      ...inspectedStage,
      id: targetId,
      coreCompetencies: nextList
    });
  };

  const handleStartEditLog = (log: StudySessionLog) => {
    setEditingLogId(log.id);
    setLogSkill(log.skill);
    setLogHskLevel(log.hskLevel);
    setLogDuration(String(log.durationMinutes));
    setLogTopic(log.topicTitle);
    setLogAccuracy(String(log.accuracyPercent));
    setLogCharsCount(String(log.charactersPracticed));
    setFormError(null);
  };

  const handleCancelEditLog = () => {
    setEditingLogId(null);
    setLogTopic('');
    setFormError(null);
  };

  const handleSubmitNewLog = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTopic = logTopic.trim();
    const durationNum = Number(logDuration);
    const accuracyNum = Number(logAccuracy);
    const charsNum = Number(logCharsCount);

    if (!trimmedTopic) {
      setFormError('Please enter a study topic description before saving the session.');
      return;
    }
    if (!Number.isFinite(durationNum) || durationNum < 5 || durationNum > 360) {
      setFormError('Study duration must be between 5 and 360 minutes.');
      return;
    }

    setFormError(null);
    const todayStr = new Date().toISOString().slice(0, 10);

    if (editingLogId && onUpdateSessionLog) {
      onUpdateSessionLog({
        id: editingLogId,
        date: todayStr,
        skill: logSkill,
        hskLevel: logHskLevel,
        durationMinutes: durationNum,
        topicTitle: trimmedTopic,
        accuracyPercent: Math.max(10, Math.min(100, accuracyNum || 85)),
        charactersPracticed: Math.max(0, charsNum || 5)
      });
      setEditingLogId(null);
      setLogTopic('');
      setLogSuccessNotice(`Updated study session "${trimmedTopic}" (${durationNum} mins).`);
    } else {
      onAddSessionLog({
        date: todayStr,
        skill: logSkill,
        hskLevel: logHskLevel,
        durationMinutes: durationNum,
        topicTitle: trimmedTopic,
        accuracyPercent: Math.max(10, Math.min(100, accuracyNum || 85)),
        charactersPracticed: Math.max(0, charsNum || 5)
      });
      setLogTopic('');
      setLogSuccessNotice(
        `Session "${trimmedTopic}" (${durationNum} mins) logged to Study Journal.`
      );
    }
    setTimeout(() => setLogSuccessNotice(null), 4000);
  };

  return (
    <section aria-labelledby="planner-roadmap-heading" className="space-y-8">
      {/* Section 1: Quantitative Progress & Mastery Instrument */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
              <span>Personal Telemetry & Progress Instrument</span>
              <span aria-hidden="true">·</span>
              <span>Current Stage: HSK {schedulePlan.currentHskLevel}</span>
              <span aria-hidden="true">·</span>
              <span>Target: HSK {schedulePlan.targetHskLevel}</span>
            </div>
            <h2 id="planner-roadmap-heading" className="text-2xl font-bold text-slate-900 font-display">
              HSK 1–6 Mastery Roadmap, Time Planner & Personal Analytics (个人学习管理与规划)
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onJumpToView('corpus')}
              className="px-4 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Open {TOTAL_CORPUS_CAPACITY.toLocaleString()}+ Corpus
            </button>
            <button
              type="button"
              onClick={() => onJumpToView('writing')}
              className="px-4 py-2 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Practice Hanzi Strokes
            </button>
          </div>
        </div>

        {/* 4-Column Quantitative Measurement Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span>HSK {schedulePlan.currentHskLevel} Readiness Index</span>
              <Award className="w-4 h-4 text-red-700" />
            </div>
            <div className="text-2xl font-bold text-slate-900 font-mono-num">
              {metrics.overallReadiness}%
            </div>
            <p className="text-xs text-slate-600 mt-1">
              Weighted score across Speaking, Writing, Listening, and Reading
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span>Cumulative Study Time</span>
              <Clock className="w-4 h-4 text-red-700" />
            </div>
            <div className="text-2xl font-bold text-slate-900 font-mono-num">
              {metrics.totalMinutesLogged} Mins
            </div>
            <p className="text-xs text-slate-600 mt-1 font-mono-num">
              {(metrics.totalMinutesLogged / 60).toFixed(1)} Hours logged · {metrics.activeStreakDays} Active days
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span>Hanzi & Corpus Mastery</span>
              <BookMarked className="w-4 h-4 text-red-700" />
            </div>
            <div className="text-2xl font-bold text-slate-900 font-mono-num">
              {masteredCharacters.length}/{HANZI_STROKE_CHARACTERS.length} Archetypes
            </div>
            <p className="text-xs text-slate-600 mt-1 font-mono-num">
              {masteredVocabIds.length} Drilled · {TOTAL_CORPUS_CAPACITY.toLocaleString()} Bank Available
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
              <span>Projected HSK {schedulePlan.targetHskLevel} Completion</span>
              <Calendar className="w-4 h-4 text-red-700" />
            </div>
            <div className="text-2xl font-bold text-slate-900 font-mono-num">
              {projection.estimatedWeeksToTarget} Weeks
            </div>
            <p className="text-xs text-slate-600 mt-1 font-mono-num">
              Target Date: {projection.estimatedCompletionDate} ({projection.weeklyStudyHours} hrs/wk)
            </p>
          </div>
        </div>

        {/* 4-Skill Competency Breakdown Bars */}
        <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900">
              4-Competency Balance Profile (听说读写四维评测)
            </h3>
            <span className="text-xs text-slate-500">
              Updated automatically after every stroke drill, quiz, or study log
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                key: 'speaking',
                label: 'Speaking & Tones (口语)',
                score: metrics.speakingScore,
                desc: 'Four-tone pitch accuracy & Pinyin articulation'
              },
              {
                key: 'writing',
                label: 'Writing & Strokes (书写)',
                score: metrics.writingScore,
                desc: 'Tianzige stroke order & radical decomposition'
              },
              {
                key: 'listening',
                label: 'Listening & Dialogues (听力)',
                score: metrics.listeningScore,
                desc: 'Auditory recognition & situational speed'
              },
              {
                key: 'reading',
                label: 'Reading & Syntax (阅读)',
                score: metrics.readingScore,
                desc: 'Pure Hanzi comprehension & grammar patterns'
              }
            ].map((item) => (
              <div key={item.key} className="bg-white p-4 rounded-lg border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-900">{item.label}</span>
                  <span className="text-sm font-bold font-mono-num text-red-700">
                    {item.score}/100
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-red-700 transition-all duration-300"
                    style={{ width: `${item.score}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-500 leading-snug">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Section 2: Interactive HSK 1–6 Roadmap Explorer with Full Add / Edit / Delete / Reset CRUD */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <span className="text-xs font-medium text-slate-500">
              Customizable HSK Syllabus & Milestones (可编辑 HSK 1–6 学习路线图)
            </span>
            <h3 className="text-xl font-bold text-slate-900 font-display">
              Stage-by-Stage HSK Roadmap (Add, Edit, or Remove Stages & Milestones)
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleOpenAddStage}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Roadmap Stage</span>
            </button>

            {inspectedStage && (
              <>
                <button
                  type="button"
                  onClick={() => handleOpenEditStage(inspectedStage)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg transition-colors whitespace-nowrap"
                >
                  <Pencil className="w-3.5 h-3.5 text-red-700" />
                  <span>Edit Stage ({inspectedStage.badgeCode})</span>
                </button>

                <button
                  type="button"
                  onClick={handleDeleteCurrentStage}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors whitespace-nowrap"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Stage</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => {
                onResetRoadmapStages();
                setSelectedStageId('stage-hsk-1');
                setRoadmapNotice('Restored default HSK 1–6 international roadmap stages.');
                setTimeout(() => setRoadmapNotice(null), 4000);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Default Roadmap</span>
            </button>
          </div>
        </div>

        {roadmapNotice && (
          <div
            role="status"
            className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-medium"
          >
            {roadmapNotice}
          </div>
        )}

        {/* Stage Selector Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {roadmapStages.map((stage) => {
            const stId = stage.id || `stage-hsk-${stage.level}`;
            const isSelected = inspectedStage && (inspectedStage.id || `stage-hsk-${inspectedStage.level}`) === stId;
            const isCurrentUserStage = stage.level === schedulePlan.currentHskLevel;
            return (
              <button
                key={stId}
                type="button"
                onClick={() => {
                  setSelectedStageId(stId);
                  setRoadmapEditorMode('closed');
                }}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'bg-red-700 text-white border-red-700'
                    : isCurrentUserStage
                    ? 'bg-amber-50 text-amber-950 border-amber-300'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-white'
                }`}
              >
                {stage.badgeCode} ({stage.cefrEquivalent})
              </button>
            );
          })}
        </div>

        {/* Inline Add / Edit Roadmap Stage Form */}
        {roadmapEditorMode !== 'closed' && (
          <form
            onSubmit={handleSaveRoadmapStageForm}
            className="p-5 rounded-xl bg-slate-50 border-2 border-red-700/40 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h4 className="text-sm font-bold text-slate-900">
                {roadmapEditorMode === 'add'
                  ? 'Add New HSK Roadmap Stage / Custom Track'
                  : `Edit Roadmap Stage: ${stageBadgeInput}`}
              </h4>
              <button
                type="button"
                onClick={() => setRoadmapEditorMode('closed')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                <X className="w-4 h-4" />
                <span>Cancel</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label htmlFor="stage-badge-input" className="block text-xs font-semibold text-slate-700 mb-1">
                  Stage Badge Code
                </label>
                <input
                  id="stage-badge-input"
                  type="text"
                  value={stageBadgeInput}
                  onChange={(e) => setStageBadgeInput(e.target.value)}
                  placeholder="e.g. HSK 1 or HSK 4 Work"
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                />
              </div>

              <div>
                <label htmlFor="stage-level-input" className="block text-xs font-semibold text-slate-700 mb-1">
                  Associated HSK Level (1–6)
                </label>
                <select
                  id="stage-level-input"
                  value={stageLevelInput}
                  onChange={(e) => setStageLevelInput(Number(e.target.value) as HskLevel)}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                >
                  {[1, 2, 3, 4, 5, 6].map((l) => (
                    <option key={l} value={l}>
                      HSK Level {l}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="stage-cefr-input" className="block text-xs font-semibold text-slate-700 mb-1">
                  CEFR / Benchmark Label
                </label>
                <input
                  id="stage-cefr-input"
                  type="text"
                  value={stageCefrInput}
                  onChange={(e) => setStageCefrInput(e.target.value)}
                  placeholder="e.g. CEFR A1 / B2"
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                />
              </div>

              <div>
                <label htmlFor="stage-hours-input" className="block text-xs font-semibold text-slate-700 mb-1">
                  Estimated Hours
                </label>
                <input
                  id="stage-hours-input"
                  type="number"
                  min={5}
                  max={5000}
                  value={stageHoursInput}
                  onChange={(e) => setStageHoursInput(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs font-mono-num bg-white border border-slate-300 rounded-md"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-1">
                <label htmlFor="stage-title-input" className="block text-xs font-semibold text-slate-700 mb-1">
                  Stage Title
                </label>
                <input
                  id="stage-title-input"
                  type="text"
                  value={stageTitleInput}
                  onChange={(e) => setStageTitleInput(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                />
              </div>

              <div>
                <label htmlFor="stage-words-input" className="block text-xs font-semibold text-slate-700 mb-1">
                  Target Vocabulary Words
                </label>
                <input
                  id="stage-words-input"
                  type="number"
                  min={10}
                  max={50000}
                  value={stageWordsInput}
                  onChange={(e) => setStageWordsInput(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs font-mono-num bg-white border border-slate-300 rounded-md"
                />
              </div>

              <div>
                <label htmlFor="stage-chars-input" className="block text-xs font-semibold text-slate-700 mb-1">
                  Target Hanzi Characters
                </label>
                <input
                  id="stage-chars-input"
                  type="number"
                  min={10}
                  max={10000}
                  value={stageCharsInput}
                  onChange={(e) => setStageCharsInput(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs font-mono-num bg-white border border-slate-300 rounded-md"
                />
              </div>
            </div>

            <div>
              <label htmlFor="stage-competencies-input" className="block text-xs font-semibold text-slate-700 mb-1">
                Core Competencies (One milestone per line)
              </label>
              <textarea
                id="stage-competencies-input"
                rows={3}
                value={stageCompetenciesText}
                onChange={(e) => setStageCompetenciesText(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="stage-writing-input" className="block text-xs font-semibold text-slate-700 mb-1">
                  Writing Benchmark (书写)
                </label>
                <input
                  id="stage-writing-input"
                  type="text"
                  value={stageWritingInput}
                  onChange={(e) => setStageWritingInput(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label htmlFor="stage-speaking-input" className="block text-xs font-semibold text-slate-700 mb-1">
                  Speaking Benchmark (口语)
                </label>
                <input
                  id="stage-speaking-input"
                  type="text"
                  value={stageSpeakingInput}
                  onChange={(e) => setStageSpeakingInput(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label htmlFor="stage-listening-input" className="block text-xs font-semibold text-slate-700 mb-1">
                  Listening Benchmark (听力)
                </label>
                <input
                  id="stage-listening-input"
                  type="text"
                  value={stageListeningInput}
                  onChange={(e) => setStageListeningInput(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label htmlFor="stage-reading-input" className="block text-xs font-semibold text-slate-700 mb-1">
                  Reading Benchmark (阅读)
                </label>
                <input
                  id="stage-reading-input"
                  type="text"
                  value={stageReadingInput}
                  onChange={(e) => setStageReadingInput(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRoadmapEditorMode('closed')}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Roadmap Stage</span>
              </button>
            </div>
          </form>
        )}

        {/* Active Inspected Roadmap Stage Detail Card */}
        {inspectedStage && (
          <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-mono-num">
                  <span>{inspectedStage.badgeCode}</span>
                  <span>·</span>
                  <span>{inspectedStage.cefrEquivalent}</span>
                  <span>·</span>
                  <span>{inspectedStage.targetWords} Target Words</span>
                  <span>·</span>
                  <span>{inspectedStage.targetCharacters} Hanzi Characters</span>
                  <span>·</span>
                  <span>{inspectedStage.estimatedHours} Cumulative Study Hours</span>
                </div>
                <h4 className="text-lg font-bold text-slate-900 mt-1">
                  {inspectedStage.badgeCode}: {inspectedStage.titleId}
                </h4>
              </div>

              <button
                type="button"
                onClick={() =>
                  onUpdateSchedulePlan({
                    ...schedulePlan,
                    currentHskLevel: inspectedStage.level,
                    targetHskLevel: Math.max(
                      inspectedStage.level,
                      schedulePlan.targetHskLevel
                    ) as HskLevel
                  })
                }
                className="px-4 py-2 text-xs font-semibold text-slate-900 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap self-start"
              >
                Set as Active Stage ({inspectedStage.badgeCode})
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 space-y-3">
                <span className="text-xs font-bold text-slate-900 block">
                  Core Grammatical & Linguistic Milestones ({inspectedStage.badgeCode}):
                </span>
                <ul className="space-y-2 text-xs text-slate-700 leading-relaxed">
                  {inspectedStage.coreCompetencies.map((comp, idx) => (
                    <li
                      key={idx}
                      className="flex items-start justify-between gap-2 p-2 rounded-lg bg-white border border-slate-200"
                    >
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                        <span>{comp}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteCompetencyItem(idx)}
                        aria-label={`Remove milestone ${comp}`}
                        title="Delete this milestone item"
                        className="text-slate-400 hover:text-red-700 p-0.5 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>

                {/* Quick Add Milestone Item Form */}
                <form onSubmit={handleQuickAddCompetency} className="flex items-center gap-1.5 pt-1">
                  <input
                    type="text"
                    value={newCompetencyItem}
                    onChange={(e) => setNewCompetencyItem(e.target.value)}
                    placeholder="Add custom milestone to this stage..."
                    className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-red-700 rounded-md whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </form>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 bg-white rounded-lg border border-slate-200">
                  <div className="text-xs font-bold text-slate-900 mb-1">
                    Writing Benchmark (书写)
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {inspectedStage.writingMilestone}
                  </p>
                </div>
                <div className="p-3.5 bg-white rounded-lg border border-slate-200">
                  <div className="text-xs font-bold text-slate-900 mb-1">
                    Speaking Benchmark (口语)
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {inspectedStage.speakingMilestone}
                  </p>
                </div>
                <div className="p-3.5 bg-white rounded-lg border border-slate-200">
                  <div className="text-xs font-bold text-slate-900 mb-1">
                    Listening Benchmark (听力)
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {inspectedStage.listeningMilestone}
                  </p>
                </div>
                <div className="p-3.5 bg-white rounded-lg border border-slate-200">
                  <div className="text-xs font-bold text-slate-900 mb-1">
                    Reading Benchmark (阅读)
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {inspectedStage.readingMilestone}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Section 3: Interactive Time Planner & Study Journal CRUD */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <span className="text-xs font-medium text-slate-500">
              Study Schedule & Time Projection Engine (学习时间规划器)
            </span>
            <h3 className="text-lg font-bold text-slate-900 mt-0.5">
              Configure HSK Goal & Daily Time Allocation
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="current-hsk-select"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Current HSK Stage:
              </label>
              <select
                id="current-hsk-select"
                value={schedulePlan.currentHskLevel}
                onChange={(e) => {
                  const nextCurrent = Number(e.target.value) as HskLevel;
                  const nextTarget =
                    schedulePlan.targetHskLevel < nextCurrent
                      ? nextCurrent
                      : schedulePlan.targetHskLevel;
                  onUpdateSchedulePlan({
                    ...schedulePlan,
                    currentHskLevel: nextCurrent,
                    targetHskLevel: nextTarget
                  });
                }}
                className="w-full px-3 py-2 text-xs font-medium bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
              >
                {[1, 2, 3, 4, 5, 6].map((lvl) => (
                  <option key={lvl} value={lvl}>
                    HSK {lvl}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="target-hsk-select"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Target HSK Destination:
              </label>
              <select
                id="target-hsk-select"
                value={schedulePlan.targetHskLevel}
                onChange={(e) => {
                  const nextTarget = Number(e.target.value) as HskLevel;
                  onUpdateSchedulePlan({
                    ...schedulePlan,
                    targetHskLevel: nextTarget
                  });
                }}
                className="w-full px-3 py-2 text-xs font-medium bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
              >
                {([1, 2, 3, 4, 5, 6] as const)
                  .filter((lvl) => lvl >= schedulePlan.currentHskLevel)
                  .map((lvl) => (
                    <option key={lvl} value={lvl}>
                      Target HSK {lvl}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          <div className="space-y-4 pt-2">
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label htmlFor="daily-minutes-slider" className="font-semibold text-slate-800">
                  Daily Study Commitment:
                </label>
                <span className="font-mono-num font-bold text-red-700">
                  {schedulePlan.dailyMinutesGoal} Minutes / Day
                </span>
              </div>
              <input
                id="daily-minutes-slider"
                type="range"
                min={20}
                max={180}
                step={5}
                value={schedulePlan.dailyMinutesGoal}
                onChange={(e) =>
                  onUpdateSchedulePlan({
                    ...schedulePlan,
                    dailyMinutesGoal: Number(e.target.value)
                  })
                }
                className="w-full accent-red-700"
              />
              <div className="flex justify-between text-[11px] text-slate-400 font-mono-num mt-1">
                <span>20m (Light)</span>
                <span>60m (Standard)</span>
                <span>120m (Intensive)</span>
                <span>180m (Immersion)</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label htmlFor="weekly-days-slider" className="font-semibold text-slate-800">
                  Study Frequency per Week:
                </label>
                <span className="font-mono-num font-bold text-red-700">
                  {schedulePlan.studyDaysPerWeek} Days / Week
                </span>
              </div>
              <input
                id="weekly-days-slider"
                type="range"
                min={2}
                max={7}
                step={1}
                value={schedulePlan.studyDaysPerWeek}
                onChange={(e) =>
                  onUpdateSchedulePlan({
                    ...schedulePlan,
                    studyDaysPerWeek: Number(e.target.value)
                  })
                }
                className="w-full accent-red-700"
              />
              <div className="flex justify-between text-[11px] text-slate-400 font-mono-num mt-1">
                <span>2 Days</span>
                <span>4 Days</span>
                <span>6 Days</span>
                <span>7 Days (Daily)</span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">
                Optimal Daily Breakdown ({schedulePlan.dailyMinutesGoal} Minutes):
              </span>
              <span className="text-xs font-mono-num text-slate-600">
                Total {projection.weeklyStudyHours} Hours / Week
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                <span className="text-[11px] text-slate-500 block">1. Writing Hanzi</span>
                <span className="text-sm font-bold font-mono-num text-slate-900">
                  {projection.dailyBreakdownMinutes.writing} Mins
                </span>
              </div>
              <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                <span className="text-[11px] text-slate-500 block">2. Speaking & Tones</span>
                <span className="text-sm font-bold font-mono-num text-slate-900">
                  {projection.dailyBreakdownMinutes.speaking} Mins
                </span>
              </div>
              <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                <span className="text-[11px] text-slate-500 block">3. Listening Lab</span>
                <span className="text-sm font-bold font-mono-num text-slate-900">
                  {projection.dailyBreakdownMinutes.listening} Mins
                </span>
              </div>
              <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                <span className="text-[11px] text-slate-500 block">4. Reading & Corpus</span>
                <span className="text-sm font-bold font-mono-num text-slate-900">
                  {projection.dailyBreakdownMinutes.reading} Mins
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              To reach <strong>HSK {schedulePlan.targetHskLevel}</strong>, you require approximately{' '}
              <strong className="font-mono-num">{projection.totalHoursRequired} hours</strong> of structured study. At{' '}
              <strong className="font-mono-num">{schedulePlan.dailyMinutesGoal} mins/day</strong> ({schedulePlan.studyDaysPerWeek} days/week), projected completion is{' '}
              <strong className="font-mono-num text-red-700">{projection.estimatedCompletionDate}</strong>.
            </p>
          </div>
        </div>

        {/* Right 6 cols: Personal Study Log & Habit Tracker with Add / Edit / Delete */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-medium text-slate-500">
                  Personal Study Journal (个人学习日志 — Add, Edit, Delete)
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                  {editingLogId ? 'Edit Study Session Log' : 'Log Daily Mandarin Practice Session'}
                </h3>
              </div>
              {editingLogId && (
                <button
                  type="button"
                  onClick={handleCancelEditLog}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <form onSubmit={handleSubmitNewLog} className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="log-skill" className="block text-xs font-medium text-slate-700 mb-1">
                    Skill Focus
                  </label>
                  <select
                    id="log-skill"
                    value={logSkill}
                    onChange={(e) => setLogSkill(e.target.value as SkillCategory)}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                  >
                    <option value="writing">Writing (Hanzi Strokes)</option>
                    <option value="speaking">Speaking (Tones & Oral)</option>
                    <option value="listening">Listening (Audio Dialogues)</option>
                    <option value="reading">Reading (Passages & Corpus)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="log-level" className="block text-xs font-medium text-slate-700 mb-1">
                    HSK Stage
                  </label>
                  <select
                    id="log-level"
                    value={logHskLevel}
                    onChange={(e) => setLogHskLevel(Number(e.target.value) as HskLevel)}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                  >
                    {[1, 2, 3, 4, 5, 6].map((lvl) => (
                      <option key={lvl} value={lvl}>
                        HSK {lvl}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="log-duration" className="block text-xs font-medium text-slate-700 mb-1">
                    Duration (Mins)
                  </label>
                  <input
                    id="log-duration"
                    type="number"
                    min={5}
                    max={360}
                    value={logDuration}
                    onChange={(e) => setLogDuration(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs font-mono-num bg-white border border-slate-300 rounded-md"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label htmlFor="log-topic" className="block text-xs font-medium text-slate-700 mb-1">
                    Study Topic / Module Completed
                  </label>
                  <input
                    id="log-topic"
                    type="text"
                    value={logTopic}
                    onChange={(e) => setLogTopic(e.target.value)}
                    placeholder="e.g., Practiced Work & Professions vocabulary and Tianzige characters"
                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                  />
                </div>

                <div>
                  <label htmlFor="log-chars" className="block text-xs font-medium text-slate-700 mb-1">
                    Hanzi Practiced
                  </label>
                  <input
                    id="log-chars"
                    type="number"
                    min={0}
                    max={500}
                    value={logCharsCount}
                    onChange={(e) => setLogCharsCount(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs font-mono-num bg-white border border-slate-300 rounded-md"
                  />
                </div>
              </div>

              {formError && (
                <p role="alert" className="text-xs text-red-700 font-medium">
                  {formError}
                </p>
              )}
              {logSuccessNotice && (
                <p role="status" className="text-xs text-emerald-700 font-medium">
                  {logSuccessNotice}
                </p>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
              >
                {editingLogId ? <Save className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                <span>{editingLogId ? 'Update Study Session' : 'Add Session to Study History'}</span>
              </button>
            </form>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-800">
                  Recent Study Sessions ({sessionLogs.length} Entries):
                </span>
              </div>

              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600">
                      <th className="py-2 px-3">Date</th>
                      <th className="py-2 px-3">Topic & Competency</th>
                      <th className="py-2 px-3 text-right">Time</th>
                      <th className="py-2 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-xs">
                    {sessionLogs.slice(0, 6).map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/80">
                        <td className="py-2 px-3 font-mono-num text-slate-500 whitespace-nowrap">
                          {log.date}
                        </td>
                        <td className="py-2 px-3">
                          <div className="font-medium text-slate-900 truncate max-w-[190px]">
                            {log.topicTitle}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            HSK {log.hskLevel} · {log.skill.toUpperCase()} · {log.accuracyPercent}%
                          </div>
                        </td>
                        <td className="py-2 px-3 text-right font-mono-num text-slate-800 whitespace-nowrap">
                          {log.durationMinutes}m
                        </td>
                        <td className="py-2 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleStartEditLog(log)}
                              aria-label={`Edit log ${log.topicTitle}`}
                              className="p-1 text-slate-500 hover:text-slate-900 rounded"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            {onDeleteSessionLog && (
                              <button
                                type="button"
                                onClick={() => onDeleteSessionLog(log.id)}
                                aria-label={`Delete log ${log.topicTitle}`}
                                className="p-1 text-slate-500 hover:text-red-700 rounded"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
