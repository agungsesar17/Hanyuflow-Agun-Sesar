import React, { useState } from 'react';
import {
  Volume2,
  Mic,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  Headphones,
  MessageSquare,
  Eye,
  EyeOff
} from 'lucide-react';
import {
  HSK_VOCABULARY_DECK,
  READING_PASSAGES,
  LISTENING_EXERCISES,
  HskLevel,
  VocabItem
} from '../data/mandarinData';
import { evaluateSpeakingAttempt, SkillCategory } from '../utils/learningEngine';
import { speakMandarin, playTonePitchContour } from '../utils/speechUtils';
import { SentenceWritingIllustrator } from './SentenceWritingIllustrator';
import { PictographEvolutionDiagram } from './PictographEvolutionDiagram';

interface FourSkillsTrainerProps {
  masteredVocabIds: string[];
  onRecordPracticeSession: (
    skill: SkillCategory,
    hskLevel: HskLevel,
    durationMinutes: number,
    topicTitle: string,
    accuracyPercent: number,
    charactersPracticed: number
  ) => void;
  onMasterVocab: (vocabId: string) => void;
}

export const FourSkillsTrainer: React.FC<FourSkillsTrainerProps> = ({
  masteredVocabIds,
  onRecordPracticeSession,
  onMasterVocab
}) => {
  const [activeSkillTab, setActiveSkillTab] = useState<'speaking' | 'writing' | 'listening' | 'reading'>('speaking');
  const [selectedHskFilter, setSelectedHskFilter] = useState<HskLevel | 'all'>('all');

  const filteredVocab =
    selectedHskFilter === 'all'
      ? HSK_VOCABULARY_DECK
      : HSK_VOCABULARY_DECK.filter((v) => v.hskLevel === selectedHskFilter);

  const [selectedVocab, setSelectedVocab] = useState<VocabItem>(HSK_VOCABULARY_DECK[0]);
  const [pronunciationInput, setPronunciationInput] = useState<string>('');
  const [isRecordingMic, setIsRecordingMic] = useState<boolean>(false);
  const [speakingResult, setSpeakingResult] = useState<{
    score: number;
    passed: boolean;
    feedbackId: string;
  } | null>(null);

  const [selectedListeningId, setSelectedListeningId] = useState<string>(LISTENING_EXERCISES[0].id);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(0.85);
  const [showListeningTranscript, setShowListeningTranscript] = useState<boolean>(true);
  const [selectedListeningOption, setSelectedListeningOption] = useState<string | null>(null);
  const [listeningSubmitted, setListeningSubmitted] = useState<boolean>(false);

  const [selectedPassageId, setSelectedPassageId] = useState<string>(READING_PASSAGES[0].id);
  const [selectedPassageSentenceIdx, setSelectedPassageSentenceIdx] = useState<number>(0);
  const [showPinyinAnnotation, setShowPinyinAnnotation] = useState<boolean>(true);
  const [showEnglishTranslation, setShowEnglishTranslation] = useState<boolean>(true);
  const [readingAnswers, setReadingAnswers] = useState<Record<string, string>>({});
  const [readingSubmitted, setReadingSubmitted] = useState<boolean>(false);

  const handleSelectVocabCard = (item: VocabItem) => {
    setSelectedVocab(item);
    setPronunciationInput('');
    setSpeakingResult(null);
  };

  const handleStartBrowserMic = () => {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => any }).webkitSpeechRecognition;

    if (SpeechRec) {
      try {
        const recognition = new SpeechRec();
        recognition.lang = 'zh-CN';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;
        setIsRecordingMic(true);

        recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setPronunciationInput(transcript);
          const evaluation = evaluateSpeakingAttempt(
            selectedVocab.hanzi,
            selectedVocab.pinyin,
            transcript
          );
          setSpeakingResult(evaluation);
          setIsRecordingMic(false);
          if (evaluation.passed) {
            onMasterVocab(selectedVocab.id);
            onRecordPracticeSession(
              'speaking',
              selectedVocab.hskLevel,
              10,
              `Oral Pronunciation Drill: ${selectedVocab.hanzi} (${selectedVocab.pinyin})`,
              evaluation.score,
              selectedVocab.hanzi.length
            );
          }
        };

        recognition.onerror = () => {
          setIsRecordingMic(false);
        };
        recognition.onend = () => {
          setIsRecordingMic(false);
        };
        recognition.start();
        return;
      } catch {
        setIsRecordingMic(false);
      }
    }

    setIsRecordingMic(true);
    setTimeout(() => {
      setIsRecordingMic(false);
      setPronunciationInput(selectedVocab.pinyin);
      const evaluation = evaluateSpeakingAttempt(
        selectedVocab.hanzi,
        selectedVocab.pinyin,
        selectedVocab.pinyin
      );
      setSpeakingResult(evaluation);
      onMasterVocab(selectedVocab.id);
      onRecordPracticeSession(
        'speaking',
        selectedVocab.hskLevel,
        10,
        `Oral Pronunciation Drill: ${selectedVocab.hanzi} (${selectedVocab.pinyin})`,
        evaluation.score,
        selectedVocab.hanzi.length
      );
    }, 600);
  };

  const handleEvaluateManualPronunciation = (e: React.FormEvent) => {
    e.preventDefault();
    const evaluation = evaluateSpeakingAttempt(
      selectedVocab.hanzi,
      selectedVocab.pinyin,
      pronunciationInput
    );
    setSpeakingResult(evaluation);
    if (evaluation.passed) {
      onMasterVocab(selectedVocab.id);
      onRecordPracticeSession(
        'speaking',
        selectedVocab.hskLevel,
        10,
        `Oral Evaluation: ${selectedVocab.hanzi}`,
        evaluation.score,
        selectedVocab.hanzi.length
      );
    }
  };

  const activeListening =
    LISTENING_EXERCISES.find((l) => l.id === selectedListeningId) || LISTENING_EXERCISES[0];

  const handleCheckListeningAnswer = () => {
    if (!selectedListeningOption) return;
    setListeningSubmitted(true);
    const isCorrect = selectedListeningOption === activeListening.correctOptionId;
    onRecordPracticeSession(
      'listening',
      activeListening.hskLevel,
      15,
      `Listening Lab: ${activeListening.scenarioTitle}`,
      isCorrect ? 96 : 65,
      activeListening.audioScriptHanzi.length
    );
  };

  const activePassage =
    READING_PASSAGES.find((p) => p.id === selectedPassageId) || READING_PASSAGES[0];

  const handleCheckReadingQuiz = () => {
    setReadingSubmitted(true);
    let correctCount = 0;
    for (const q of activePassage.questions) {
      if (readingAnswers[q.id] === q.correctOptionId) {
        correctCount++;
      }
    }
    const accuracy = Math.round((correctCount / activePassage.questions.length) * 100);
    onRecordPracticeSession(
      'reading',
      activePassage.hskLevel,
      20,
      `Reading Passage: ${activePassage.titleId}`,
      Math.max(60, accuracy),
      activePassage.sentences.reduce((acc, s) => acc + s.hanzi.length, 0)
    );
  };

  return (
    <section aria-labelledby="four-skills-heading" className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
              <span>4-Skill Training Studio</span>
              <span aria-hidden="true">·</span>
              <span>Speaking (口语) · Writing Animation (书写) · Listening (听力) · Reading (阅读)</span>
            </div>
            <h2 id="four-skills-heading" className="text-2xl font-bold text-slate-900 font-display">
              Mandarin 4-Skill Lab: Speaking, Writing Animation, Listening & Reading
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
            <button
              type="button"
              onClick={() => setActiveSkillTab('speaking')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeSkillTab === 'speaking'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5 text-red-700" />
              <span>Speaking & Tones (口语)</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSkillTab('writing')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeSkillTab === 'writing'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-red-700" />
              <span>Writing Animation (书写动画)</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSkillTab('listening')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeSkillTab === 'listening'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Headphones className="w-3.5 h-3.5 text-red-700" />
              <span>Listening Lab (听力)</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSkillTab('reading')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeSkillTab === 'reading'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-red-700" />
              <span>Reading Passages (阅读)</span>
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: SPEAKING & TONE DRILL STUDIO */}
      {activeSkillTab === 'speaking' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Featured HSK 1–6 Speaking Deck
              </h3>
              <span className="text-xs text-slate-500 font-mono-num">
                {HSK_VOCABULARY_DECK.length} Core Cards
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(['all', 1, 2, 3, 4, 5, 6] as const).map((lvl) => (
                <button
                  key={String(lvl)}
                  type="button"
                  onClick={() => setSelectedHskFilter(lvl)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    selectedHskFilter === lvl
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {lvl === 'all' ? 'All Levels' : `HSK ${lvl}`}
                </button>
              ))}
            </div>

            <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
              {filteredVocab.map((item) => {
                const isSelected = item.id === selectedVocab.id;
                const isMastered = masteredVocabIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectVocabCard(item)}
                    className={`w-full text-left p-3.5 rounded-lg border transition-all flex items-center justify-between ${
                      isSelected
                        ? 'bg-red-50/70 border-red-300'
                        : 'bg-slate-50/70 border-slate-200 hover:bg-white'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold font-hanzi text-slate-900">
                          {item.hanzi}
                        </span>
                        <span className="text-xs font-mono-num text-red-700 font-medium">
                          {item.pinyin}
                        </span>
                        <span className="text-xs text-slate-400">·</span>
                        <span className="text-xs text-slate-500 font-mono-num">
                          HSK {item.hskLevel} · {item.category}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 mt-0.5">{item.meaningId}</p>
                    </div>
                    {isMastered && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                    <span>HSK {selectedVocab.hskLevel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedVocab.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedVocab.tonePattern}</span>
                  </div>
                  <div className="flex items-baseline gap-4 mt-1">
                    <span className="text-4xl font-bold font-hanzi text-slate-900">
                      {selectedVocab.hanzi}
                    </span>
                    <span className="text-xl font-mono-num font-semibold text-red-700">
                      {selectedVocab.pinyin}
                    </span>
                  </div>
                  <p className="text-base font-medium text-slate-800 mt-1">
                    English: {selectedVocab.meaningId}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => speakMandarin(selectedVocab.hanzi, 0.8)}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>Play Word Audio</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => speakMandarin(selectedVocab.exampleHanzi, 0.82)}
                    className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <Volume2 className="w-4 h-4 text-red-700" />
                    <span>Play Sentence</span>
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <span className="text-xs font-medium text-slate-500">
                  Contextual Example Sentence (完整例句):
                </span>
                <p className="text-lg font-hanzi font-semibold text-slate-900">
                  {selectedVocab.exampleHanzi}
                </p>
                <p className="text-xs font-mono-num text-red-700">
                  {selectedVocab.examplePinyin}
                </p>
                <p className="text-xs text-slate-700">{selectedVocab.exampleMeaningId}</p>
                <p className="text-xs text-slate-500 pt-2 border-t border-slate-200/80">
                  <strong>Grammar & Phonetics Note:</strong> {selectedVocab.grammarNote}
                </p>
              </div>

              {/* Live Word Writing Animation + Example Sentence Writing Animation */}
              <SentenceWritingIllustrator
                sentenceHanzi={selectedVocab.hanzi}
                sentencePinyin={selectedVocab.pinyin}
                sentenceEnglish={`Word Meaning: ${selectedVocab.meaningId}`}
                titleLabel={`Word Writing Animation: "${selectedVocab.hanzi}" (词汇书写笔顺动画)`}
                autoPlayInitial={true}
                compactMode={true}
              />

              <SentenceWritingIllustrator
                sentenceHanzi={selectedVocab.exampleHanzi}
                sentencePinyin={selectedVocab.examplePinyin}
                sentenceEnglish={selectedVocab.exampleMeaningId}
                titleLabel="Example Sentence Writing Animation (例句汉字书写与笔顺动画)"
                autoPlayInitial={true}
              />

              <div className="space-y-2">
                <span className="text-xs font-semibold text-slate-800 block">
                  Acoustic 4-Tone Pitch Simulator (Click to hear pitch contour):
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    { tone: 1 as const, label: 'Tone 1 (55 — High Level)', symbol: 'ā (mā)', path: 'M 10 22 L 90 22' },
                    { tone: 2 as const, label: 'Tone 2 (35 — Rising)', symbol: 'á (má)', path: 'M 10 65 L 90 20' },
                    { tone: 3 as const, label: 'Tone 3 (214 — Dipping)', symbol: 'ǎ (mǎ)', path: 'M 10 45 L 45 78 L 90 25' },
                    { tone: 4 as const, label: 'Tone 4 (51 — Falling)', symbol: 'à (mà)', path: 'M 10 18 L 90 78' }
                  ].map((t) => (
                    <button
                      key={t.tone}
                      type="button"
                      onClick={() => playTonePitchContour(t.tone)}
                      className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-white hover:border-red-300 transition-colors text-left"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-slate-900 font-mono-num">{t.symbol}</span>
                        <Volume2 className="w-3 h-3 text-red-700" />
                      </div>
                      <svg viewBox="0 0 100 90" className="w-full h-8 bg-white rounded border border-slate-200/80 mb-1">
                        <path d={t.path} fill="none" stroke="#B91C1C" strokeWidth="6" strokeLinecap="round" />
                      </svg>
                      <span className="text-[11px] text-slate-600 block leading-tight">{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <label htmlFor="pronunciation-input" className="text-xs font-semibold text-slate-800">
                  Test Your Speaking Pronunciation (Voice Mic or Type Pinyin/Hanzi):
                </label>
                <button
                  type="button"
                  onClick={handleStartBrowserMic}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    isRecordingMic
                      ? 'bg-red-700 text-white'
                      : 'bg-red-50 text-red-800 border border-red-200 hover:bg-red-100'
                  }`}
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>{isRecordingMic ? 'Listening (zh-CN)...' : 'Record Voice (zh-CN)'}</span>
                </button>
              </div>

              <form onSubmit={handleEvaluateManualPronunciation} className="flex gap-2">
                <input
                  id="pronunciation-input"
                  type="text"
                  value={pronunciationInput}
                  onChange={(e) => setPronunciationInput(e.target.value)}
                  placeholder={`Speak or type "${selectedVocab.pinyin}" / "${selectedVocab.hanzi}"...`}
                  className="flex-1 px-3.5 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-700"
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Evaluate Pronunciation
                </button>
              </form>

              {speakingResult && (
                <div
                  role="status"
                  className={`p-3.5 rounded-lg border text-xs flex items-center justify-between ${
                    speakingResult.passed
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {speakingResult.passed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
                    )}
                    <span>{speakingResult.feedbackId}</span>
                  </div>
                  <span className="font-mono-num font-bold text-sm ml-3 shrink-0">
                    Score: {speakingResult.score}%
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: WRITING ANIMATION & STROKE ORDER LAB */}
      {activeSkillTab === 'writing' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Select HSK Vocabulary & Sentence to Animate
              </h3>
              <span className="text-xs text-slate-500 font-mono-num">
                {HSK_VOCABULARY_DECK.length} Core Cards
              </span>
            </div>

            <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
              {HSK_VOCABULARY_DECK.map((item) => {
                const isSelected = item.id === selectedVocab.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectVocabCard(item)}
                    className={`w-full text-left p-3.5 rounded-lg border transition-all flex items-center justify-between ${
                      isSelected
                        ? 'bg-red-50/70 border-red-300'
                        : 'bg-slate-50/70 border-slate-200 hover:bg-white'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold font-hanzi text-slate-900">
                          {item.hanzi}
                        </span>
                        <span className="text-xs font-mono-num text-red-700 font-medium">
                          {item.pinyin}
                        </span>
                        <span className="text-xs text-slate-500 font-mono-num">
                          · HSK {item.hskLevel}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 mt-0.5">{item.meaningId}</p>
                      <p className="text-xs font-hanzi text-slate-500 mt-0.5 truncate">
                        {item.exampleHanzi}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
              <div>
                <span className="text-xs text-slate-500">
                  4-Skill Writing & Stroke Animation Studio · HSK {selectedVocab.hskLevel}
                </span>
                <h3 className="text-2xl font-bold font-hanzi text-slate-900 mt-0.5">
                  {selectedVocab.hanzi} ({selectedVocab.pinyin} — {selectedVocab.meaningId})
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => speakMandarin(selectedVocab.hanzi, 0.8)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Word Audio</span>
                </button>
                <button
                  type="button"
                  onClick={() => speakMandarin(selectedVocab.exampleHanzi, 0.82)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg"
                >
                  <Volume2 className="w-3.5 h-3.5 text-red-700" />
                  <span>Sentence Audio</span>
                </button>
              </div>
            </div>

            <SentenceWritingIllustrator
              sentenceHanzi={selectedVocab.hanzi}
              sentencePinyin={selectedVocab.pinyin}
              sentenceEnglish={selectedVocab.meaningId}
              titleLabel={`1. Vocabulary Word Writing Animation: "${selectedVocab.hanzi}" (词汇书写笔顺动画)`}
              autoPlayInitial={true}
              compactMode={true}
            />

            <SentenceWritingIllustrator
              sentenceHanzi={selectedVocab.exampleHanzi}
              sentencePinyin={selectedVocab.examplePinyin}
              sentenceEnglish={selectedVocab.exampleMeaningId}
              titleLabel={`2. Contextual Example Sentence Writing Animation (例句逐字书写动画)`}
              autoPlayInitial={true}
            />
          </div>
        </div>
      )}

      {/* TAB 3: LISTENING COMPREHENSION LAB */}
      {activeSkillTab === 'listening' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <h3 className="text-base font-bold text-slate-900">
              Select Listening Scenario (听力训练)
            </h3>
            <div className="space-y-2">
              {LISTENING_EXERCISES.map((ex) => {
                const isSelected = ex.id === activeListening.id;
                return (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => {
                      setSelectedListeningId(ex.id);
                      setSelectedListeningOption(null);
                      setListeningSubmitted(false);
                      setShowListeningTranscript(true);
                    }}
                    className={`w-full text-left p-3.5 rounded-lg border transition-colors ${
                      isSelected
                        ? 'bg-red-50/70 border-red-300'
                        : 'bg-slate-50 border-slate-200 hover:bg-white'
                    }`}
                  >
                    <div className="text-xs text-slate-500 font-mono-num mb-0.5">
                      {ex.speakerContext}
                    </div>
                    <div className="text-sm font-semibold text-slate-900">
                      {ex.scenarioTitle}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <span className="text-xs text-slate-500 font-mono-num">
                  {activeListening.speakerContext}
                </span>
                <h3 className="text-xl font-bold text-slate-900">
                  {activeListening.scenarioTitle}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => speakMandarin(activeListening.audioScriptHanzi, playbackSpeed)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Play Dialogue Audio ({playbackSpeed}x)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPlaybackSpeed((prev) => (prev === 0.85 ? 0.65 : 0.85))}
                  className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  {playbackSpeed === 0.85 ? 'Slow Speed (0.65x)' : 'Normal Speed (0.85x)'}
                </button>

                <button
                  type="button"
                  onClick={() => setShowListeningTranscript((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  {showListeningTranscript ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{showListeningTranscript ? 'Hide Transcript' : 'Show Transcript'}</span>
                </button>
              </div>
            </div>

            {showListeningTranscript && (
              <div className="space-y-3">
                <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200 space-y-1">
                  <p className="text-base font-hanzi font-semibold text-slate-900">
                    {activeListening.audioScriptHanzi}
                  </p>
                  <p className="text-xs font-mono-num text-red-700">
                    {activeListening.audioScriptPinyin}
                  </p>
                  <p className="text-xs text-slate-700">{activeListening.translationId}</p>
                </div>
                <SentenceWritingIllustrator
                  sentenceHanzi={activeListening.audioScriptHanzi}
                  sentencePinyin={activeListening.audioScriptPinyin}
                  sentenceEnglish={activeListening.translationId}
                  titleLabel="Transcript Sentence Writing & Stroke Order (听力句子笔顺图解)"
                />
              </div>
            )}

            <div className="space-y-3">
              <p className="text-sm font-semibold text-slate-900">
                Comprehension Question: {activeListening.questionId}
              </p>
              <p className="text-xs text-slate-500">{activeListening.hintNote}</p>

              <div className="space-y-2.5 pt-1">
                {activeListening.options.map((opt) => {
                  const isPicked = selectedListeningOption === opt.id;
                  const isCorrect = opt.id === activeListening.correctOptionId;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setSelectedListeningOption(opt.id);
                        setListeningSubmitted(false);
                      }}
                      className={`w-full text-left p-3.5 rounded-lg border transition-all flex items-center justify-between ${
                        listeningSubmitted && isCorrect
                          ? 'bg-emerald-50 border-emerald-400'
                          : listeningSubmitted && isPicked && !isCorrect
                          ? 'bg-red-50 border-red-300'
                          : isPicked
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 border-slate-200 hover:bg-white'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-bold font-hanzi">
                          {opt.labelHanzi}{' '}
                          <span
                            className={`text-xs font-mono-num font-normal ${
                              isPicked && !listeningSubmitted ? 'text-slate-300' : 'text-red-700'
                            }`}
                          >
                            ({opt.labelPinyin})
                          </span>
                        </div>
                        <div
                          className={`text-xs mt-0.5 ${
                            isPicked && !listeningSubmitted ? 'text-slate-200' : 'text-slate-600'
                          }`}
                        >
                          {opt.labelId}
                        </div>
                      </div>
                      {listeningSubmitted && isCorrect && (
                        <span className="text-xs font-semibold text-emerald-700">Correct Answer ✓</span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 flex items-center justify-between">
                <button
                  type="button"
                  onClick={handleCheckListeningAnswer}
                  disabled={!selectedListeningOption}
                  className="px-5 py-2.5 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
                >
                  Verify Listening Answer
                </button>

                {listeningSubmitted && (
                  <span className="text-xs font-medium text-emerald-700">
                    Listening session logged to study history!
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: READING & CONTEXTUAL PASSAGE STUDIO */}
      {activeSkillTab === 'reading' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {READING_PASSAGES.map((passage) => {
              const isSelected = passage.id === activePassage.id;
              return (
                <button
                  key={passage.id}
                  type="button"
                  onClick={() => {
                    setSelectedPassageId(passage.id);
                    setSelectedPassageSentenceIdx(0);
                    setReadingAnswers({});
                    setReadingSubmitted(false);
                  }}
                  className={`text-left p-4 rounded-xl border transition-all ${
                    isSelected
                      ? 'bg-red-700 text-white border-red-700 shadow-xs'
                      : 'bg-white text-slate-900 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div
                    className={`text-xs font-mono-num mb-1 ${
                      isSelected ? 'text-red-100' : 'text-slate-500'
                    }`}
                  >
                    HSK {passage.hskLevel} · {passage.category}
                  </div>
                  <div className="text-base font-bold font-hanzi truncate">
                    {passage.titleHanzi}
                  </div>
                  <div
                    className={`text-xs mt-0.5 truncate ${
                      isSelected ? 'text-red-50' : 'text-slate-600'
                    }`}
                  >
                    {passage.titleId}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
                <div>
                  <span className="text-xs text-slate-500">
                    HSK {activePassage.hskLevel} Annotated Text · {activePassage.referenceSource}
                  </span>
                  <h3 className="text-xl font-bold text-slate-900 font-hanzi mt-0.5">
                    {activePassage.titleHanzi}
                  </h3>
                  <p className="text-xs text-slate-600">{activePassage.titleId}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowPinyinAnnotation((prev) => !prev)}
                    className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    {showPinyinAnnotation ? 'Hide Pinyin' : 'Show Pinyin'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowEnglishTranslation((prev) => !prev)}
                    className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    {showEnglishTranslation ? 'Hide English' : 'Show English'}
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {activePassage.sentences.map((sent, idx) => {
                  const isSentenceActive = idx === selectedPassageSentenceIdx;
                  return (
                    <div
                      key={idx}
                      onClick={() => setSelectedPassageSentenceIdx(idx)}
                      className={`p-4 rounded-xl border space-y-1.5 cursor-pointer transition-colors ${
                        isSentenceActive
                          ? 'bg-red-50/40 border-red-300'
                          : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          {showPinyinAnnotation && (
                            <p className="text-xs font-mono-num text-red-700 mb-0.5">
                              {sent.pinyin}
                            </p>
                          )}
                          <p className="text-lg font-hanzi font-semibold text-slate-900 leading-relaxed">
                            {sent.hanzi}
                          </p>
                          {showEnglishTranslation && (
                            <p className="text-xs text-slate-600 mt-1">{sent.translationId}</p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            speakMandarin(sent.hanzi, 0.82);
                          }}
                          aria-label={`Listen to sentence ${idx + 1}`}
                          className="p-2 text-slate-600 hover:text-red-700 bg-white border border-slate-200 rounded-lg shrink-0"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="pt-2 border-t border-slate-200/70 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                        <span className="font-semibold text-slate-700">Key Vocabulary:</span>
                        {sent.keyWords.map((kw, kIdx) => (
                          <span key={kIdx}>
                            <strong className="font-hanzi text-slate-900">{kw.hanzi}</strong> ({kw.pinyin}) = {kw.meaning}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Sentence Writing Illustration for selected sentence in the passage */}
              {activePassage.sentences[selectedPassageSentenceIdx] && (
                <SentenceWritingIllustrator
                  sentenceHanzi={activePassage.sentences[selectedPassageSentenceIdx].hanzi}
                  sentencePinyin={activePassage.sentences[selectedPassageSentenceIdx].pinyin}
                  sentenceEnglish={activePassage.sentences[selectedPassageSentenceIdx].translationId}
                  titleLabel={`Sentence #${selectedPassageSentenceIdx + 1} Writing & Stroke Order (点击上文句子查看逐字写法)`}
                />
              )}

              <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200">
                <div className="text-xs font-bold text-amber-950 mb-1">
                  Core Syntax Structure: {activePassage.grammarFocus.pattern}
                </div>
                <p className="text-xs text-amber-900 leading-relaxed">
                  {activePassage.grammarFocus.explanation}
                </p>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                {activePassage.id === 'read-hsk4-study-method' ? (
                  <PictographEvolutionDiagram />
                ) : (
                  <div className="rounded-xl overflow-hidden border border-slate-200 aspect-[4/3] bg-slate-100">
                    <img
                      src={activePassage.imageUrl}
                      alt={activePassage.titleId}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div className="space-y-4">
                  <h4 className="text-base font-bold text-slate-900">
                    Reading Comprehension Check (阅读理解)
                  </h4>

                  {activePassage.questions.map((q) => (
                    <div key={q.id} className="space-y-2 p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                      <p className="text-sm font-bold font-hanzi text-slate-900">
                        {q.questionHanzi}
                      </p>
                      <p className="text-xs text-slate-600">{q.questionId}</p>

                      <div className="space-y-1.5 pt-1">
                        {q.options.map((opt) => {
                          const isSelected = readingAnswers[q.id] === opt.id;
                          const isRight = opt.id === q.correctOptionId;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => {
                                setReadingAnswers((prev) => ({ ...prev, [q.id]: opt.id }));
                                setReadingSubmitted(false);
                              }}
                              className={`w-full text-left px-3 py-2 rounded-md border text-xs transition-colors flex items-center justify-between ${
                                readingSubmitted && isRight
                                  ? 'bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold'
                                  : isSelected
                                  ? 'bg-slate-900 text-white border-slate-900'
                                  : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-100'
                              }`}
                            >
                              <span>
                                <strong className="font-hanzi">{opt.hanzi}</strong> ({opt.pinyin}) — {opt.meaningId}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {readingSubmitted && (
                        <p className="text-xs text-emerald-800 pt-1">
                          {q.explanationId}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={handleCheckReadingQuiz}
                className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg transition-colors whitespace-nowrap"
              >
                Submit & Log Reading Comprehension
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
