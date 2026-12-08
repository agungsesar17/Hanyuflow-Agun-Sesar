/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  PenTool,
  Volume2,
  Calendar,
  Compass,
  Database,
  Sun,
  Moon
} from 'lucide-react';
import {
  HANZI_STROKE_CHARACTERS,
  HSK_ROADMAP_STAGES,
  HskRoadmapStage,
  HskLevel
} from './data/mandarinData';
import {
  TOTAL_CORPUS_CAPACITY,
  MassiveCorpusEntry
} from './data/massiveCorpusEngine';
import {
  DailySchedulePlan,
  StudySessionLog,
  SkillCategory,
  computePersonalMasteryMetrics,
  calculateStudyTimelineProjection
} from './utils/learningEngine';
import { HanziWritingStudio } from './components/HanziWritingStudio';
import { FourSkillsTrainer } from './components/FourSkillsTrainer';
import { StudyPlannerAndRoadmap } from './components/StudyPlannerAndRoadmap';
import { MassiveCorpusExplorer } from './components/MassiveCorpusExplorer';
import { speakMandarin } from './utils/speechUtils';

type ActiveWorkspaceTab = 'overview' | 'corpus' | 'writing' | 'skills' | 'planner';

const INITIAL_SESSION_LOGS: StudySessionLog[] = [
  {
    id: 'seed-1',
    date: '2026-12-05',
    skill: 'writing',
    hskLevel: 1,
    durationMinutes: 30,
    topicTitle: '8 Fundamental Calligraphy Strokes & Archetypes 一, 二, 三, 十, 工, 我',
    accuracyPercent: 94,
    charactersPracticed: 12
  },
  {
    id: 'seed-2',
    date: '2026-12-06',
    skill: 'speaking',
    hskLevel: 1,
    durationMinutes: 25,
    topicTitle: 'Four-Tone Pitch Contours & Third-Tone Sandhi (你好)',
    accuracyPercent: 91,
    charactersPracticed: 10
  },
  {
    id: 'seed-3',
    date: '2026-12-07',
    skill: 'reading',
    hskLevel: 2,
    durationMinutes: 35,
    topicTitle: 'Work & Professions Vocabulary & Prepositional 在 Syntax',
    accuracyPercent: 93,
    charactersPracticed: 22
  },
  {
    id: 'seed-4',
    date: '2026-12-07',
    skill: 'listening',
    hskLevel: 2,
    durationMinutes: 25,
    topicTitle: 'High-Speed Rail Business Trip Dialogue & Library Audio',
    accuracyPercent: 90,
    charactersPracticed: 16
  }
];

const INITIAL_SCHEDULE_PLAN: DailySchedulePlan = {
  currentHskLevel: 1,
  targetHskLevel: 4,
  dailyMinutesGoal: 60,
  studyDaysPerWeek: 6,
  allocationPercent: {
    writing: 30,
    speaking: 25,
    listening: 25,
    reading: 20
  }
};

const DEFAULT_MASTERED_VOCAB = [
  'hsk1-nihao',
  'hsk1-xiexie',
  'hsk1-xuexi',
  'corpus-1',
  'corpus-2',
  'corpus-3'
];

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveWorkspaceTab>('overview');

  // Default theme mode is Dark ('dark'), with toggle to Light ('light')
  const [themeMode, setThemeMode] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem('agun_mandarin_theme');
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', themeMode === 'dark');
    try {
      localStorage.setItem('agun_mandarin_theme', themeMode);
    } catch {
      // ignore storage errors
    }
  }, [themeMode]);

  const [masteredCharacters, setMasteredCharacters] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('agun_mandarin_mastered_chars');
      return saved ? JSON.parse(saved) : ['一', '二', '三', '十', '人'];
    } catch {
      return ['一', '二', '三', '十', '人'];
    }
  });

  const [masteredVocabIds, setMasteredVocabIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('agun_mandarin_mastered_vocab');
      return saved ? JSON.parse(saved) : DEFAULT_MASTERED_VOCAB;
    } catch {
      return DEFAULT_MASTERED_VOCAB;
    }
  });

  const [sessionLogs, setSessionLogs] = useState<StudySessionLog[]>(() => {
    try {
      const saved = localStorage.getItem('agun_mandarin_session_logs');
      return saved ? JSON.parse(saved) : INITIAL_SESSION_LOGS;
    } catch {
      return INITIAL_SESSION_LOGS;
    }
  });

  const [schedulePlan, setSchedulePlan] = useState<DailySchedulePlan>(() => {
    try {
      const saved = localStorage.getItem('agun_mandarin_schedule_plan');
      return saved ? JSON.parse(saved) : INITIAL_SCHEDULE_PLAN;
    } catch {
      return INITIAL_SCHEDULE_PLAN;
    }
  });

  const [roadmapStages, setRoadmapStages] = useState<HskRoadmapStage[]>(() => {
    try {
      const saved = localStorage.getItem('agun_mandarin_roadmap_stages');
      return saved ? JSON.parse(saved) : HSK_ROADMAP_STAGES;
    } catch {
      return HSK_ROADMAP_STAGES;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('agun_mandarin_mastered_chars', JSON.stringify(masteredCharacters));
    } catch {
      // ignore storage errors
    }
  }, [masteredCharacters]);

  useEffect(() => {
    try {
      localStorage.setItem('agun_mandarin_mastered_vocab', JSON.stringify(masteredVocabIds));
    } catch {
      // ignore storage errors
    }
  }, [masteredVocabIds]);

  useEffect(() => {
    try {
      localStorage.setItem('agun_mandarin_session_logs', JSON.stringify(sessionLogs));
    } catch {
      // ignore storage errors
    }
  }, [sessionLogs]);

  useEffect(() => {
    try {
      localStorage.setItem('agun_mandarin_schedule_plan', JSON.stringify(schedulePlan));
    } catch {
      // ignore storage errors
    }
  }, [schedulePlan]);

  useEffect(() => {
    try {
      localStorage.setItem('agun_mandarin_roadmap_stages', JSON.stringify(roadmapStages));
    } catch {
      // ignore storage errors
    }
  }, [roadmapStages]);

  const handleMasterCharacter = (char: string, accuracyScore: number) => {
    if (!masteredCharacters.includes(char)) {
      setMasteredCharacters((prev) => [...prev, char]);
    }
    const todayStr = new Date().toISOString().slice(0, 10);
    setSessionLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        date: todayStr,
        skill: 'writing',
        hskLevel: 1,
        durationMinutes: 15,
        topicTitle: `Completed Tianzige Stroke Drill for "${char}"`,
        accuracyPercent: accuracyScore,
        charactersPracticed: 1
      },
      ...prev
    ]);
  };

  const handleToggleCharacterMastery = (char: string) => {
    setMasteredCharacters((prev) =>
      prev.includes(char) ? prev.filter((c) => c !== char) : [...prev, char]
    );
  };

  const handleMasterVocab = (vocabId: string) => {
    if (!masteredVocabIds.includes(vocabId)) {
      setMasteredVocabIds((prev) => [...prev, vocabId]);
    }
  };

  // True toggle: mark as mastered OR unmark/reset back to unlearned
  const handleToggleCorpusBookmark = (entryId: string, _entry: MassiveCorpusEntry) => {
    setMasteredVocabIds((prev) =>
      prev.includes(entryId) ? prev.filter((id) => id !== entryId) : [...prev, entryId]
    );
  };

  const handleResetMasteredCorpus = () => {
    setMasteredVocabIds([]);
  };

  const handleRecordPracticeSession = (
    skill: SkillCategory,
    hskLevel: HskLevel,
    durationMinutes: number,
    topicTitle: string,
    accuracyPercent: number,
    charactersPracticed: number
  ) => {
    const todayStr = new Date().toISOString().slice(0, 10);
    setSessionLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        date: todayStr,
        skill,
        hskLevel,
        durationMinutes,
        topicTitle,
        accuracyPercent,
        charactersPracticed
      },
      ...prev
    ]);
  };

  const handleAddManualLog = (newLog: Omit<StudySessionLog, 'id'>) => {
    setSessionLogs((prev) => [
      {
        ...newLog,
        id: `log-${Date.now()}`
      },
      ...prev
    ]);
  };

  const handleUpdateSessionLog = (updatedLog: StudySessionLog) => {
    setSessionLogs((prev) =>
      prev.map((log) => (log.id === updatedLog.id ? updatedLog : log))
    );
  };

  const handleDeleteSessionLog = (logId: string) => {
    setSessionLogs((prev) => prev.filter((log) => log.id !== logId));
  };

  const handleAddRoadmapStage = (newStage: HskRoadmapStage) => {
    setRoadmapStages((prev) => [...prev, newStage]);
  };

  const handleUpdateRoadmapStage = (stageId: string, updated: HskRoadmapStage) => {
    setRoadmapStages((prev) =>
      prev.map((st) =>
        (st.id || `stage-hsk-${st.level}`) === stageId ? updated : st
      )
    );
  };

  const handleDeleteRoadmapStage = (stageId: string) => {
    setRoadmapStages((prev) =>
      prev.filter((st) => (st.id || `stage-hsk-${st.level}`) !== stageId)
    );
  };

  const handleResetRoadmapStages = () => {
    setRoadmapStages(HSK_ROADMAP_STAGES);
  };

  const metrics = computePersonalMasteryMetrics(
    sessionLogs,
    masteredCharacters,
    masteredVocabIds
  );

  const projection = calculateStudyTimelineProjection(
    schedulePlan,
    masteredVocabIds.length * 10,
    masteredCharacters.length * 12
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      {/* Top Bar Contract: strictly 1-row, 3-zone header (Brand wordmark | 5 single-line nav links | Theme Mode Toggle + CTA) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-6 py-3.5 flex items-center justify-between gap-6">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setActiveTab('overview');
          }}
          className="text-lg font-bold tracking-tight text-slate-900 font-display whitespace-nowrap shrink-0"
        >
          Agun Sesar 汉语院
        </a>

        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
              activeTab === 'overview'
                ? 'border-red-700 text-slate-900 font-semibold'
                : 'border-transparent'
            }`}
          >
            Dashboard
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('corpus')}
            className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
              activeTab === 'corpus'
                ? 'border-red-700 text-slate-900 font-semibold'
                : 'border-transparent'
            }`}
          >
            {Math.round(TOTAL_CORPUS_CAPACITY / 1000)}k Vocab & Sentences
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('writing')}
            className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
              activeTab === 'writing'
                ? 'border-red-700 text-slate-900 font-semibold'
                : 'border-transparent'
            }`}
          >
            Hanzi Writing
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('skills')}
            className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
              activeTab === 'skills'
                ? 'border-red-700 text-slate-900 font-semibold'
                : 'border-transparent'
            }`}
          >
            4-Skill Lab
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('planner')}
            className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
              activeTab === 'planner'
                ? 'border-red-700 text-slate-900 font-semibold'
                : 'border-transparent'
            }`}
          >
            HSK Roadmap
          </button>
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setThemeMode((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            aria-label={themeMode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg transition-colors whitespace-nowrap"
          >
            {themeMode === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span>Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-slate-700" />
                <span>Dark Mode</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('corpus')}
            className="px-4 py-2 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Open {TOTAL_CORPUS_CAPACITY.toLocaleString()}+ Corpus
          </button>
        </div>
      </header>

      {/* Mobile Navigation Switcher */}
      <div className="md:hidden bg-white border-b border-slate-200 px-4 py-2 flex items-center gap-1.5 overflow-x-auto">
        {[
          { id: 'overview' as const, label: 'Dashboard' },
          { id: 'corpus' as const, label: `${Math.round(TOTAL_CORPUS_CAPACITY / 1000)}k Corpus` },
          { id: 'writing' as const, label: 'Hanzi Studio' },
          { id: 'skills' as const, label: '4-Skill Lab' },
          { id: 'planner' as const, label: 'HSK Roadmap' }
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 ${
              activeTab === t.id
                ? 'bg-red-700 text-white'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Main Content Container */}
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-8 space-y-10">
        {activeTab === 'overview' && (
          <>
            {/* Hero Section: 2-Column Split with items-stretch (Only the initial Hero displays Agun Sesar's name) */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span>Private Mandarin Mastery Suite for Agun Sesar</span>
                    <span aria-hidden="true">·</span>
                    <span>HSK 1 to HSK 6 (C2)</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num text-red-700 font-semibold">
                      {TOTAL_CORPUS_CAPACITY.toLocaleString()}+ Vocabulary & Sentences
                    </span>
                  </div>

                  <h1
                    className="text-3xl sm:text-4xl font-bold text-slate-900 font-display tracking-tight leading-tight"
                    style={{ textWrap: 'balance' }}
                  >
                    Agun Sesar’s Personal Mandarin Academy: {TOTAL_CORPUS_CAPACITY.toLocaleString()}+ HSK Corpus, Sentence Writing & Progress Command
                  </h1>

                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                    Built exclusively for <strong>Agun Sesar</strong> to master Mandarin Chinese step by step (循序渐进) from foundational HSK 1 Pinyin tones and stroke calligraphy up to HSK 6 classical idioms—complete with a {TOTAL_CORPUS_CAPACITY.toLocaleString()}-entry bilingual English-Mandarin vocabulary & sentence bank, Work & Professions domain, sentence writing stroke illustrations, and customizable HSK roadmap.
                  </p>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('corpus')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <Database className="w-4 h-4" />
                    <span>Explore {TOTAL_CORPUS_CAPACITY.toLocaleString()}+ Vocab & Sentence Bank</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('writing')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <PenTool className="w-4 h-4 text-red-700" />
                    <span>Tianzige Stroke Studio (田字格)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      speakMandarin(
                        '欢迎来到个人汉语学院！学而时习之，不亦说乎。让我们今天继续坚持练习汉语！',
                        0.82
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-red-700" />
                    <span>Play Welcome Audio (zh-CN)</span>
                  </button>
                </div>
              </div>

              {/* Hero Media Column */}
              <div className="lg:col-span-5 relative rounded-xl overflow-hidden border border-slate-200 bg-slate-900 min-h-[280px]">
                <img
                  src="/src/assets/images/hero_mandarin_calligraphy_desk_1796651203970.jpg"
                  alt="Mandarin calligraphy study desk featuring a Tianzige practice grid, ink brush, and HSK flashcards"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-6 text-white">
                  <div className="text-xs text-amber-200 font-mono-num mb-1">
                    Classical Study Motto · Analects of Confucius (论语)
                  </div>
                  <p className="text-xl font-hanzi font-bold tracking-wide">
                    &ldquo;学而时习之，不亦说乎&rdquo;
                  </p>
                  <p className="text-xs text-slate-200 mt-1">
                    &ldquo;To learn and at due times practice what one has learned—is that not a true delight?&rdquo;
                  </p>
                </div>
              </div>
            </section>

            {/* Full-Width 4-Column Personal KPI Strip Below Hero Split */}
            <section aria-label="Personal Mandarin Telemetry" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                  <span>Active & Target HSK</span>
                  <Compass className="w-4 h-4 text-red-700" />
                </div>
                <div className="text-2xl font-bold text-slate-900 font-mono-num whitespace-nowrap">
                  HSK {schedulePlan.currentHskLevel} → HSK {schedulePlan.targetHskLevel}
                </div>
                <div className="text-xs text-slate-600 mt-1.5 flex items-center justify-between">
                  <span>Overall Readiness: {metrics.overallReadiness}%</span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('planner')}
                    className="text-red-700 font-semibold hover:underline"
                  >
                    Configure →
                  </button>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                  <span>English-Mandarin Corpus</span>
                  <Database className="w-4 h-4 text-red-700" />
                </div>
                <div className="text-2xl font-bold text-slate-900 font-mono-num whitespace-nowrap">
                  {TOTAL_CORPUS_CAPACITY.toLocaleString()} Entries
                </div>
                <div className="text-xs text-slate-600 mt-1.5 flex items-center justify-between">
                  <span>{masteredVocabIds.length} Mastered</span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('corpus')}
                    className="text-red-700 font-semibold hover:underline"
                  >
                    Drill Bank →
                  </button>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                  <span>Hanzi Stroke Archetypes</span>
                  <PenTool className="w-4 h-4 text-red-700" />
                </div>
                <div className="text-2xl font-bold text-slate-900 font-mono-num whitespace-nowrap">
                  {masteredCharacters.length} / {HANZI_STROKE_CHARACTERS.length} Hanzi
                </div>
                <div className="text-xs text-slate-600 mt-1.5 flex items-center justify-between">
                  <span>Stroke precision: {metrics.writingScore}%</span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('writing')}
                    className="text-red-700 font-semibold hover:underline"
                  >
                    Write Now →
                  </button>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                  <span>Study Volume & Target Date</span>
                  <Calendar className="w-4 h-4 text-red-700" />
                </div>
                <div className="text-2xl font-bold text-slate-900 font-mono-num whitespace-nowrap">
                  {projection.estimatedCompletionDate}
                </div>
                <div className="text-xs text-slate-600 mt-1.5 font-mono-num">
                  {metrics.totalMinutesLogged}m logged · {projection.estimatedWeeksToTarget} wks to HSK {schedulePlan.targetHskLevel}
                </div>
              </div>
            </section>

            {/* Embed the 41,000+ Vocabulary & Sentence Corpus Explorer right on the Dashboard */}
            <MassiveCorpusExplorer
              bookmarkedCorpusIds={masteredVocabIds}
              onToggleBookmark={handleToggleCorpusBookmark}
              onResetMasteredCorpus={handleResetMasteredCorpus}
              onLogCorpusPractice={handleRecordPracticeSession}
            />

            {/* Embed the Interactive Hanzi Writing Studio */}
            <HanziWritingStudio
              masteredCharacters={masteredCharacters}
              onMasterCharacter={handleMasterCharacter}
              onToggleCharacterMastery={handleToggleCharacterMastery}
            />

            {/* Embed the Study Planner & Customizable HSK 1-6 Roadmap */}
            <StudyPlannerAndRoadmap
              schedulePlan={schedulePlan}
              onUpdateSchedulePlan={setSchedulePlan}
              sessionLogs={sessionLogs}
              onAddSessionLog={handleAddManualLog}
              onUpdateSessionLog={handleUpdateSessionLog}
              onDeleteSessionLog={handleDeleteSessionLog}
              roadmapStages={roadmapStages}
              onAddRoadmapStage={handleAddRoadmapStage}
              onUpdateRoadmapStage={handleUpdateRoadmapStage}
              onDeleteRoadmapStage={handleDeleteRoadmapStage}
              onResetRoadmapStages={handleResetRoadmapStages}
              masteredCharacters={masteredCharacters}
              masteredVocabIds={masteredVocabIds}
              onJumpToView={(v) => setActiveTab(v)}
            />
          </>
        )}

        {activeTab === 'corpus' && (
          <MassiveCorpusExplorer
            bookmarkedCorpusIds={masteredVocabIds}
            onToggleBookmark={handleToggleCorpusBookmark}
            onResetMasteredCorpus={handleResetMasteredCorpus}
            onLogCorpusPractice={handleRecordPracticeSession}
          />
        )}

        {activeTab === 'writing' && (
          <HanziWritingStudio
            masteredCharacters={masteredCharacters}
            onMasterCharacter={handleMasterCharacter}
            onToggleCharacterMastery={handleToggleCharacterMastery}
          />
        )}

        {activeTab === 'skills' && (
          <FourSkillsTrainer
            masteredVocabIds={masteredVocabIds}
            onRecordPracticeSession={handleRecordPracticeSession}
            onMasterVocab={handleMasterVocab}
          />
        )}

        {activeTab === 'planner' && (
          <StudyPlannerAndRoadmap
            schedulePlan={schedulePlan}
            onUpdateSchedulePlan={setSchedulePlan}
            sessionLogs={sessionLogs}
            onAddSessionLog={handleAddManualLog}
            onUpdateSessionLog={handleUpdateSessionLog}
            onDeleteSessionLog={handleDeleteSessionLog}
            roadmapStages={roadmapStages}
            onAddRoadmapStage={handleAddRoadmapStage}
            onUpdateRoadmapStage={handleUpdateRoadmapStage}
            onDeleteRoadmapStage={handleDeleteRoadmapStage}
            onResetRoadmapStages={handleResetRoadmapStages}
            masteredCharacters={masteredCharacters}
            masteredVocabIds={masteredVocabIds}
            onJumpToView={(v) => setActiveTab(v)}
          />
        )}
      </main>

      {/* Clean Editorial Footer */}
      <footer className="bg-white border-t border-slate-200 px-6 py-5 mt-12">
        <div className="max-w-[1280px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            <strong className="text-slate-800 font-display">Agun Sesar 汉语院</strong> — Personal English-Mandarin Mastery System (HSK 1–6 · {TOTAL_CORPUS_CAPACITY.toLocaleString()}+ Corpus)
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('corpus')}
              className="hover:text-slate-900 transition-colors"
            >
              {TOTAL_CORPUS_CAPACITY.toLocaleString()}+ Vocab & Sentence Bank
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setActiveTab('writing')}
              className="hover:text-slate-900 transition-colors"
            >
              Tianzige Calligraphy Studio
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setActiveTab('skills')}
              className="hover:text-slate-900 transition-colors"
            >
              4-Skill Audio Lab
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setActiveTab('planner')}
              className="hover:text-slate-900 transition-colors"
            >
              HSK 1–6 Roadmap
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
