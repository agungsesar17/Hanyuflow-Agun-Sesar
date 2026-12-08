import React, { useState, useRef, useEffect, useId } from 'react';
import {
  Volume2,
  Play,
  RotateCcw,
  CheckCircle2,
  Eye,
  EyeOff,
  Sparkles,
  PenTool,
  Search,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  ArrowRight
} from 'lucide-react';
import {
  HANZI_STROKE_CHARACTERS,
  HanziCharacterData,
  HskLevel,
  getCharacterWritingGuide
} from '../data/mandarinData';
import { HANZI_OUTLINE_SVG_TRANSFORM } from '../data/hanziStrokeEngine';
import {
  ALL_CORPUS_HANZI_DIRECTORY,
  CORPUS_CATEGORIES,
  TOTAL_CORPUS_CAPACITY,
  queryMassiveMandarinCorpus,
  MassiveCorpusEntry
} from '../data/massiveCorpusEngine';
import {
  getCharacterPinyinInfo,
  alignSentenceCharactersWithPinyin
} from '../data/hanziPinyinDictionary';
import { evaluateStrokeTrajectory } from '../utils/learningEngine';
import { speakMandarin, playTonePitchContour } from '../utils/speechUtils';
import { SentenceWritingIllustrator } from './SentenceWritingIllustrator';
import { PictographEvolutionDiagram } from './PictographEvolutionDiagram';

interface HanziWritingStudioProps {
  masteredCharacters: string[];
  onMasterCharacter: (char: string, accuracyScore: number) => void;
  onToggleCharacterMastery?: (char: string) => void;
}

interface ActiveSyncedExampleContext {
  wordHanzi: string;
  wordPinyin: string;
  wordMeaning: string;
  sentenceHanzi: string;
  sentencePinyin: string;
  sentenceMeaning: string;
}

export const HanziWritingStudio: React.FC<HanziWritingStudioProps> = ({
  masteredCharacters,
  onMasterCharacter,
  onToggleCharacterMastery
}) => {
  const canvasClipId = useId().replace(/:/g, '');
  const [selectedChar, setSelectedChar] = useState<HanziCharacterData>(HANZI_STROKE_CHARACTERS[0]);
  const [customCharQuery, setCustomCharQuery] = useState<string>('');

  // Synchronized Word & Example Sentence Context shared between Left Tianzige Queue & Right Live Writing Animator
  const [activeSyncedExample, setActiveSyncedExample] = useState<ActiveSyncedExampleContext>({
    wordHanzi: '一起',
    wordPinyin: 'yìqǐ',
    wordMeaning: 'together / in unison',
    sentenceHanzi: '我们一起去公司上班。',
    sentencePinyin: 'Wǒmen yìqǐ qù gōngsī shàngbān.',
    sentenceMeaning: 'We go to work at the company together.'
  });

  const [rightAnimMode, setRightAnimMode] = useState<'sentence' | 'word'>('sentence');

  // Multi-Character Word / Sentence Writing Queue for practicing complete words & sentences on the Tianzige canvas
  const [writingQueueChars, setWritingQueueChars] = useState<string[]>(['一', '起']);
  const [writingQueuePinyinHint, setWritingQueuePinyinHint] = useState<string>('yìqǐ');
  const [writingQueueIndex, setWritingQueueIndex] = useState<number>(0);

  // Extended Character Directory Browsing State (447+ unique characters from 310 roots)
  const [charDeckMode, setCharDeckMode] = useState<'archetypes' | 'all_hsk_chars'>('archetypes');
  const [charHskFilter, setCharHskFilter] = useState<HskLevel | 'all'>('all');
  const [charDirPage, setCharDirPage] = useState<number>(1);
  const charDirPageSize = 36;

  // Massive Vocabulary Writing Bank State inside Hanzi Writing Studio (61,800+ vocabulary & sentence items)
  const [vocabScopeMode, setVocabScopeMode] = useState<'matching_char' | 'all_corpus'>('all_corpus');
  const [vocabHskFilter, setVocabHskFilter] = useState<HskLevel | 'all'>('all');
  const [vocabCategoryFilter, setVocabCategoryFilter] = useState<string>('all');
  const [vocabSearchQuery, setVocabSearchQuery] = useState<string>('');
  const [vocabPage, setVocabPage] = useState<number>(1);
  const [vocabPageSize, setVocabPageSize] = useState<number>(12);
  const [expandedAnimEntryId, setExpandedAnimEntryId] = useState<string | null>(null);

  // Tianzige Canvas Drawing State
  const [currentStrokeIndex, setCurrentStrokeIndex] = useState<number>(0);
  const [completedUserStrokes, setCompletedUserStrokes] = useState<[number, number][][]>([]);
  const [activeDrawingPoints, setActiveDrawingPoints] = useState<[number, number][]>([]);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [showGuideOutline, setShowGuideOutline] = useState<boolean>(true);
  const [isAnimatingDemo, setIsAnimatingDemo] = useState<boolean>(false);
  const [animatedStrokeStep, setAnimatedStrokeStep] = useState<number>(0);
  const [demoStrokeProgress, setDemoStrokeProgress] = useState<number>(0);
  const [feedbackMessage, setFeedbackMessage] = useState<string>(
    'Trace the red numbered stroke across the Tianzige (田字格) grid, or click "Execute Guided Stroke" to practice step-by-step.'
  );
  const [feedbackStatus, setFeedbackStatus] = useState<'neutral' | 'success' | 'warning'>('neutral');
  const [strokeScores, setStrokeScores] = useState<number[]>([]);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  const svgCanvasRef = useRef<SVGSVGElement | null>(null);
  const canvasSectionRef = useRef<HTMLDivElement | null>(null);

  const lookupDirectoryMeta = (ch: string) => {
    const found = ALL_CORPUS_HANZI_DIRECTORY.find((item) => item.char === ch);
    const pInfo = getCharacterPinyinInfo(ch);
    return {
      charPinyin: found?.charPinyin || pInfo.pinyin,
      sampleWord: found?.sampleWord || pInfo.sampleWord,
      samplePinyin: found?.samplePinyin || pInfo.sampleWordPinyin,
      sampleEnglish: found?.sampleEnglish || pInfo.sampleWordEnglish,
      hskLevel: found?.hskLevel || pInfo.hskLevel
    };
  };

  const handleSelectCharacter = (charData: HanziCharacterData) => {
    setSelectedChar(charData);
    setCurrentStrokeIndex(0);
    setCompletedUserStrokes([]);
    setActiveDrawingPoints([]);
    setStrokeScores([]);
    setIsAnimatingDemo(false);
    setFeedbackStatus('neutral');
    setFeedbackMessage(
      `Stroke 1/${charData.strokeCount} for "${charData.char}" (${charData.pinyin}): ${charData.strokes[0].name} — ${charData.strokes[0].rule}`
    );
  };

  const handleLoadSynchronizedExampleToCanvas = (
    context: ActiveSyncedExampleContext,
    queueTargetText: string,
    queueTargetPinyin: string,
    preferChar?: string,
    scrollToCanvas = false
  ) => {
    const chars = Array.from(queueTargetText).filter((c) => /[\u4e00-\u9fff]/.test(c));
    if (chars.length === 0) return;

    setActiveSyncedExample(context);
    setWritingQueueChars(chars);
    setWritingQueuePinyinHint(queueTargetPinyin);

    const targetIndex = preferChar && chars.includes(preferChar) ? chars.indexOf(preferChar) : 0;
    setWritingQueueIndex(targetIndex);

    const targetCh = chars[targetIndex];
    const alignedQueue = alignSentenceCharactersWithPinyin(chars.join(''), queueTargetPinyin);
    const alignedSyl = alignedQueue[targetIndex]?.pinyin;
    const meta = lookupDirectoryMeta(targetCh);
    const guide = getCharacterWritingGuide(targetCh, {
      ...meta,
      charPinyin: alignedSyl || meta.charPinyin,
      sampleWord: context.wordHanzi,
      samplePinyin: context.wordPinyin,
      sampleEnglish: context.wordMeaning
    });
    handleSelectCharacter(guide);

    if (scrollToCanvas && canvasSectionRef.current) {
      canvasSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Align current writing queue characters with Latin Pinyin syllables
  const alignedQueueTokens = alignSentenceCharactersWithPinyin(
    writingQueueChars.join(''),
    writingQueuePinyinHint
  );

  const handleSelectQueueCharIndex = (idx: number) => {
    if (idx < 0 || idx >= writingQueueChars.length) return;
    setWritingQueueIndex(idx);
    const targetCh = writingQueueChars[idx];
    const tokenPinyin = alignedQueueTokens[idx]?.pinyin;
    const meta = lookupDirectoryMeta(targetCh);
    const guide = getCharacterWritingGuide(targetCh, {
      ...meta,
      charPinyin: tokenPinyin || meta.charPinyin,
      sampleWord: activeSyncedExample.wordHanzi,
      samplePinyin: activeSyncedExample.wordPinyin,
      sampleEnglish: activeSyncedExample.wordMeaning
    });
    handleSelectCharacter(guide);
  };

  const handleLoadCustomChar = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customCharQuery.trim();
    if (!trimmed) return;
    const hanziChars = Array.from(trimmed).filter((c) => /[\u4e00-\u9fff]/.test(c));
    if (hanziChars.length > 0) {
      const joinedHanzi = hanziChars.join('');
      const aligned = alignSentenceCharactersWithPinyin(joinedHanzi);
      const joinedPinyin = aligned.map((t) => t.pinyin).join(' ');
      const joinedMeaning = aligned.map((t) => t.meaning.split('(')[0].trim()).join(' / ');

      handleLoadSynchronizedExampleToCanvas(
        {
          wordHanzi: joinedHanzi,
          wordPinyin: joinedPinyin,
          wordMeaning: joinedMeaning,
          sentenceHanzi: `我每天都认真练习书写「${joinedHanzi}」并朗读标准发音。`,
          sentencePinyin: `Wǒ měitiān dōu rènzhēn liànxí shūxiě "${joinedPinyin}" bìng lǎngdú biāozhǔn fāyīn.`,
          sentenceMeaning: `Every day I conscientiously practice writing "${joinedHanzi}" (${joinedPinyin}) and reading it aloud with standard pronunciation.`
        },
        joinedHanzi,
        joinedPinyin
      );
      setCustomCharQuery('');
    }
  };

  const handleAnimateStrokeOrder = () => {
    setIsAnimatingDemo(true);
    setAnimatedStrokeStep(0);
    setDemoStrokeProgress(0);
  };

  useEffect(() => {
    if (!isAnimatingDemo) return;
    const progressTimer = setInterval(() => {
      setDemoStrokeProgress((prev) => (prev < 100 ? Math.min(100, prev + 20) : 100));
    }, 65);
    return () => clearInterval(progressTimer);
  }, [isAnimatingDemo]);

  useEffect(() => {
    if (!isAnimatingDemo || demoStrokeProgress < 100) return;
    if (animatedStrokeStep + 1 < selectedChar.strokes.length) {
      const timer = setTimeout(() => {
        setAnimatedStrokeStep((prev) => prev + 1);
        setDemoStrokeProgress(0);
      }, 220);
      return () => clearTimeout(timer);
    } else {
      const endTimer = setTimeout(() => {
        setIsAnimatingDemo(false);
        setDemoStrokeProgress(0);
      }, 750);
      return () => clearTimeout(endTimer);
    }
  }, [isAnimatingDemo, demoStrokeProgress, animatedStrokeStep, selectedChar]);

  const getNormalizedCoords = (clientX: number, clientY: number): [number, number] | null => {
    if (!svgCanvasRef.current) return null;
    const rect = svgCanvasRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    return [Number(x.toFixed(1)), Number(y.toFixed(1))];
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (currentStrokeIndex >= selectedChar.strokes.length) return;
    const pt = getNormalizedCoords(e.clientX, e.clientY);
    if (!pt) return;
    setIsDrawing(true);
    setActiveDrawingPoints([pt]);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isDrawing) return;
    const pt = getNormalizedCoords(e.clientX, e.clientY);
    if (!pt) return;
    setActiveDrawingPoints((prev) => [...prev, pt]);
  };

  const finalizeStrokeAttempt = (pointsToEvaluate: [number, number][]) => {
    const targetStroke = selectedChar.strokes[currentStrokeIndex];
    if (!targetStroke) return;

    const evalResult = evaluateStrokeTrajectory(pointsToEvaluate, targetStroke);

    if (evalResult.passed) {
      const nextCompleted = [...completedUserStrokes, pointsToEvaluate];
      const nextScores = [...strokeScores, evalResult.accuracyScore];
      setCompletedUserStrokes(nextCompleted);
      setStrokeScores(nextScores);

      const nextIndex = currentStrokeIndex + 1;
      setCurrentStrokeIndex(nextIndex);
      setFeedbackStatus('success');

      if (nextIndex >= selectedChar.strokes.length) {
        const avgAccuracy = Math.round(
          nextScores.reduce((a, b) => a + b, 0) / nextScores.length
        );
        setFeedbackMessage(
          `Character Complete! "${selectedChar.char}" (Pinyin: ${selectedChar.pinyin} — ${selectedChar.meaningId}) written with ${avgAccuracy}% stroke precision.`
        );
        onMasterCharacter(selectedChar.char, avgAccuracy);
      } else {
        const upcoming = selectedChar.strokes[nextIndex];
        setFeedbackMessage(
          `Accurate (${evalResult.accuracyScore}%)! Next Stroke ${nextIndex + 1}/${selectedChar.strokeCount}: ${upcoming.name} — ${upcoming.rule}`
        );
      }
    } else {
      setFeedbackStatus('warning');
      setFeedbackMessage(evalResult.feedbackId);
    }
  };

  const handlePointerUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const pts = activeDrawingPoints;
    setActiveDrawingPoints([]);
    if (pts.length >= 2) {
      finalizeStrokeAttempt(pts);
    }
  };

  const handleGuidedPracticeStroke = () => {
    if (currentStrokeIndex >= selectedChar.strokes.length) {
      handleResetCanvas();
      return;
    }
    const targetStroke = selectedChar.strokes[currentStrokeIndex];
    finalizeStrokeAttempt(targetStroke.points);
  };

  const handleResetCanvas = () => {
    setCurrentStrokeIndex(0);
    setCompletedUserStrokes([]);
    setActiveDrawingPoints([]);
    setStrokeScores([]);
    setFeedbackStatus('neutral');
    setFeedbackMessage(
      `Canvas reset for "${selectedChar.char}" (${selectedChar.pinyin}). Start from Stroke 1/${selectedChar.strokeCount}: ${selectedChar.strokes[0].name}`
    );
  };

  const pointsToPolyline = (pts: [number, number][]) =>
    pts.map((p) => `${p[0]},${p[1]}`).join(' ');

  const currentTargetStroke = selectedChar.strokes[currentStrokeIndex];
  const isCharacterComplete = currentStrokeIndex >= selectedChar.strokes.length;
  const hasAuthenticOutlines = selectedChar.strokes.every((s) => Boolean(s.outlinePath));

  // Filtered Character Directory for "All HSK Characters" mode
  const filteredCharDirectory = ALL_CORPUS_HANZI_DIRECTORY.filter(
    (item) => charHskFilter === 'all' || item.hskLevel === charHskFilter
  );
  const totalCharDirPages = Math.max(1, Math.ceil(filteredCharDirectory.length / charDirPageSize));
  const safeCharDirPage = Math.min(charDirPage, totalCharDirPages);
  const pagedCharDirectory = filteredCharDirectory.slice(
    (safeCharDirPage - 1) * charDirPageSize,
    safeCharDirPage * charDirPageSize
  );

  // Query Massive Writing Vocabulary Bank (61,800+ entries)
  const effectiveSearchQuery =
    vocabScopeMode === 'matching_char'
      ? vocabSearchQuery.trim()
        ? `${selectedChar.char} ${vocabSearchQuery.trim()}`
        : selectedChar.char
      : vocabSearchQuery;

  const writingVocabQueryResult = queryMassiveMandarinCorpus({
    hskLevel: vocabHskFilter,
    category: vocabCategoryFilter,
    searchQuery: effectiveSearchQuery,
    page: vocabPage,
    pageSize: vocabPageSize
  });

  const curatedRelatedVocabList = selectedChar.relatedWords || [
    {
      hanzi: selectedChar.exampleWord.hanzi,
      pinyin: selectedChar.exampleWord.pinyin,
      meaning: selectedChar.exampleWord.meaning,
      sentenceHanzi: `我们在日常生活中经常使用「${selectedChar.exampleWord.hanzi}」这个词。`,
      sentencePinyin: `Wǒmen zài rìcháng shēnghuó zhōng jīngcháng shǐyòng "${selectedChar.exampleWord.pinyin}" zhè gè cí.`,
      sentenceMeaning: `We frequently use the word "${selectedChar.exampleWord.meaning}" in daily life.`
    }
  ];

  const demoActiveStroke =
    selectedChar.strokes[Math.min(animatedStrokeStep, Math.max(0, selectedChar.strokes.length - 1))];
  const demoDashLen = (demoActiveStroke?.medianLength || 90) + 18;
  const demoDashOffset = demoDashLen * (1 - demoStrokeProgress / 100);

  const singleCharInfo = getCharacterPinyinInfo(selectedChar.char);
  const displayCharPinyin = selectedChar.pinyin || singleCharInfo.pinyin;

  return (
    <section aria-labelledby="writing-studio-heading" className="space-y-6">
      {/* Header & Character / Word Selector Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
              <span>Calligraphy, Latin Pinyin & Vocabulary Writing Studio</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num font-semibold text-red-700">
                {ALL_CORPUS_HANZI_DIRECTORY.length}+ Characters with Pinyin & {TOTAL_CORPUS_CAPACITY.toLocaleString()}+ Writing Vocabulary Items
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">
                {masteredCharacters.length} Characters Mastered
              </span>
            </div>
            <h2 id="writing-studio-heading" className="text-2xl font-bold text-slate-900 font-display">
              Hanzi Writing Studio with Latin Pinyin & {TOTAL_CORPUS_CAPACITY.toLocaleString()}+ Synchronized Examples (汉字拼音笔顺与海量词汇书写库)
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <form onSubmit={handleLoadCustomChar} className="flex items-center gap-1.5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  aria-label="Practice any Hanzi character or multi-character word"
                  value={customCharQuery}
                  onChange={(e) => setCustomCharQuery(e.target.value)}
                  placeholder="Type any word/Hanzi (e.g. 工程师, 学习, 循序渐进)..."
                  className="pl-8 pr-2.5 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg w-60"
                />
              </div>
              <button
                type="submit"
                className="px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap"
              >
                Practice Writing
              </button>
            </form>

            <button
              type="button"
              onClick={() =>
                speakMandarin(
                  `${selectedChar.char}，${selectedChar.exampleWord.hanzi}`,
                  0.8,
                  () => setIsSpeaking(true),
                  () => setIsSpeaking(false)
                )
              }
              className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Volume2 className={`w-4 h-4 text-red-700 ${isSpeaking ? 'animate-bounce' : ''}`} />
              <span>Play Audio ({displayCharPinyin})</span>
            </button>

            <button
              type="button"
              onClick={() => playTonePitchContour(selectedChar.tone)}
              className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>Tone {selectedChar.tone} Pitch</span>
            </button>
          </div>
        </div>

        {/* Character Deck Mode Switcher: 25 Core Stroke Archetypes vs. 447+ HSK 1–6 Corpus Characters (All with Latin Pinyin) */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setCharDeckMode('archetypes')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                  charDeckMode === 'archetypes'
                    ? 'bg-red-700 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                25 Core Stroke Archetypes with Pinyin (基础笔顺与拼音代表字)
              </button>
              <button
                type="button"
                onClick={() => setCharDeckMode('all_hsk_chars')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                  charDeckMode === 'all_hsk_chars'
                    ? 'bg-red-700 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                All {ALL_CORPUS_HANZI_DIRECTORY.length} HSK 1–6 Characters with Pinyin (全库汉字与拉丁拼音检索)
              </button>
            </div>

            {onToggleCharacterMastery && (
              <button
                type="button"
                onClick={() => onToggleCharacterMastery(selectedChar.char)}
                className="text-xs font-semibold text-red-700 hover:underline"
              >
                {masteredCharacters.includes(selectedChar.char)
                  ? `Unmark "${selectedChar.char}" (${displayCharPinyin}) — Reset Status`
                  : `Mark "${selectedChar.char}" (${displayCharPinyin}) as Mastered ✓`}
              </button>
            )}
          </div>

          {charDeckMode === 'archetypes' ? (
            <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-13 gap-2">
              {HANZI_STROKE_CHARACTERS.map((item) => {
                const isSelected = item.char === selectedChar.char;
                const isMastered = masteredCharacters.includes(item.char);
                const firstRel = item.relatedWords?.[0];
                return (
                  <button
                    key={item.char}
                    type="button"
                    onClick={() => {
                      handleLoadSynchronizedExampleToCanvas(
                        {
                          wordHanzi: firstRel?.hanzi || item.exampleWord.hanzi,
                          wordPinyin: firstRel?.pinyin || item.exampleWord.pinyin,
                          wordMeaning: firstRel?.meaning || item.exampleWord.meaning,
                          sentenceHanzi:
                            firstRel?.sentenceHanzi ||
                            `我们在日常生活中经常使用「${item.exampleWord.hanzi}」这个词。`,
                          sentencePinyin:
                            firstRel?.sentencePinyin ||
                            `Wǒmen zài rìcháng shēnghuó zhōng jīngcháng shǐyòng "${item.exampleWord.pinyin}" zhè gè cí.`,
                          sentenceMeaning:
                            firstRel?.sentenceMeaning ||
                            `We frequently use the word "${item.exampleWord.meaning}" in daily life.`
                        },
                        firstRel?.hanzi || item.exampleWord.hanzi,
                        firstRel?.pinyin || item.exampleWord.pinyin,
                        item.char
                      );
                      handleSelectCharacter(item);
                    }}
                    aria-label={`Select character ${item.char} (${item.pinyin} - ${item.meaningId})`}
                    className={`relative flex flex-col items-center justify-center p-2 rounded-lg border transition-all ${
                      isSelected
                        ? 'bg-red-700 text-white border-red-700 shadow-sm'
                        : isMastered
                        ? 'bg-emerald-50/70 text-slate-900 border-emerald-300 hover:border-emerald-500'
                        : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-white hover:border-slate-300'
                    }`}
                  >
                    {isMastered && !isSelected && (
                      <span className="absolute top-0.5 right-1 text-[10px] font-bold text-emerald-700" aria-hidden="true">
                        ✓
                      </span>
                    )}
                    <span
                      className={`text-[11px] font-mono-num font-bold leading-none mb-1 ${
                        isSelected ? 'text-amber-200' : 'text-red-700'
                      }`}
                    >
                      {item.pinyin}
                    </span>
                    <span className="text-2xl font-hanzi font-bold leading-none mb-1">{item.char}</span>
                    <span
                      className={`text-[9px] truncate max-w-full leading-none ${
                        isSelected ? 'text-red-100' : 'text-slate-500'
                      }`}
                    >
                      {item.meaningId.split('/')[0].trim()}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-semibold text-slate-600 mr-1">Filter Character by HSK:</span>
                  {(['all', 1, 2, 3, 4, 5, 6] as const).map((lvl) => (
                    <button
                      key={String(lvl)}
                      type="button"
                      onClick={() => {
                        setCharHskFilter(lvl);
                        setCharDirPage(1);
                      }}
                      className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                        charHskFilter === lvl
                          ? 'bg-slate-900 text-white'
                          : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {lvl === 'all' ? `All (${ALL_CORPUS_HANZI_DIRECTORY.length})` : `HSK ${lvl}`}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5 text-xs font-mono-num">
                  <button
                    type="button"
                    disabled={safeCharDirPage <= 1}
                    onClick={() => setCharDirPage((p) => Math.max(1, p - 1))}
                    className="p-1 bg-white border border-slate-300 rounded disabled:opacity-40"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <span>
                    Page {safeCharDirPage} / {totalCharDirPages} ({filteredCharDirectory.length} Hanzi)
                  </span>
                  <button
                    type="button"
                    disabled={safeCharDirPage >= totalCharDirPages}
                    onClick={() => setCharDirPage((p) => Math.min(totalCharDirPages, p + 1))}
                    className="p-1 bg-white border border-slate-300 rounded disabled:opacity-40"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* 447+ HSK Character Cards — Every card displays Latin Pinyin on top, Hanzi in center, and Sample Word + Pinyin below */}
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-9 lg:grid-cols-12 gap-2">
                {pagedCharDirectory.map((dirItem) => {
                  const isSelected = dirItem.char === selectedChar.char;
                  const isMastered = masteredCharacters.includes(dirItem.char);
                  const charInfo = getCharacterPinyinInfo(dirItem.char);
                  const exactCharPinyin = dirItem.charPinyin || charInfo.pinyin;

                  return (
                    <button
                      key={dirItem.char}
                      type="button"
                      onClick={() => {
                        const guide = getCharacterWritingGuide(dirItem.char, {
                          charPinyin: exactCharPinyin,
                          sampleWord: dirItem.sampleWord,
                          samplePinyin: dirItem.samplePinyin,
                          sampleEnglish: dirItem.sampleEnglish,
                          hskLevel: dirItem.hskLevel
                        });
                        handleLoadSynchronizedExampleToCanvas(
                          {
                            wordHanzi: dirItem.sampleWord,
                            wordPinyin: dirItem.samplePinyin,
                            wordMeaning: dirItem.sampleEnglish,
                            sentenceHanzi: `我们在日常学习与工作中经常使用「${dirItem.sampleWord}」这个词。`,
                            sentencePinyin: `Wǒmen zài rìcháng xuéxí yǔ gōngzuò zhōng jīngcháng shǐyòng "${dirItem.samplePinyin}" zhè gè cí.`,
                            sentenceMeaning: `We frequently use the word "${dirItem.sampleEnglish}" (${dirItem.samplePinyin}) in daily study and work.`
                          },
                          dirItem.sampleWord,
                          dirItem.samplePinyin,
                          dirItem.char
                        );
                        handleSelectCharacter(guide);
                      }}
                      title={`${dirItem.char} (${exactCharPinyin}) — as in ${dirItem.sampleWord} (${dirItem.samplePinyin}): ${dirItem.sampleEnglish}`}
                      className={`relative flex flex-col items-center justify-center p-2 rounded-lg border transition-all ${
                        isSelected
                          ? 'bg-red-700 text-white border-red-700 shadow-xs'
                          : isMastered
                          ? 'bg-emerald-50/70 text-slate-900 border-emerald-300'
                          : 'bg-white text-slate-900 border-slate-200 hover:border-red-400'
                      }`}
                    >
                      <span
                        className={`text-[11px] font-mono-num font-bold leading-none mb-0.5 ${
                          isSelected ? 'text-amber-200' : 'text-red-700'
                        }`}
                      >
                        {exactCharPinyin}
                      </span>
                      <span className="text-xl font-bold font-hanzi leading-tight">{dirItem.char}</span>
                      <span
                        className={`text-[9px] font-mono-num mt-0.5 truncate max-w-full ${
                          isSelected ? 'text-red-100' : 'text-slate-500'
                        }`}
                      >
                        {dirItem.sampleWord} ({dirItem.samplePinyin})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Two-Zone Sandbox Layout: Tianzige Practice Canvas (Left 7 cols) + Synchronized Live Animation & Etymology (Right 5 cols) */}
      <div ref={canvasSectionRef} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Zone (7 cols): Interactive Tianzige Writing Canvas, Multi-Char Word Queue with Latin Pinyin & Stroke Strip */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            {/* Active Multi-Character Word / Sentence Writing Queue Banner with Full Latin Pinyin */}
            {alignedQueueTokens.length > 0 && (
              <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                      <PenTool className="w-3.5 h-3.5 text-red-700" />
                      <span>
                        Active Writing Practice Queue: <strong className="font-hanzi text-sm">{activeSyncedExample.wordHanzi}</strong>
                      </span>
                      <span className="px-2 py-0.5 rounded bg-red-700 text-white font-mono-num text-xs">
                        Pinyin: {activeSyncedExample.wordPinyin}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-700 mt-0.5">
                      English Meaning: <strong>{activeSyncedExample.wordMeaning}</strong> · Synchronized Example:{' '}
                      <span className="font-hanzi">{activeSyncedExample.sentenceHanzi}</span> (
                      <span className="font-mono-num text-red-700">{activeSyncedExample.sentencePinyin}</span>)
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => speakMandarin(writingQueueChars.join(''), 0.82)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-white bg-red-700 hover:bg-red-800 rounded-md"
                    >
                      <Volume2 className="w-3 h-3" />
                      <span>Pronounce Queue ({writingQueuePinyinHint})</span>
                    </button>
                    {alignedQueueTokens.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          handleSelectQueueCharIndex((writingQueueIndex + 1) % alignedQueueTokens.length)
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-slate-900 bg-white border border-amber-300 hover:bg-amber-100 rounded-md"
                      >
                        <span>Next Character</span>
                        <ArrowRight className="w-3 h-3 text-red-700" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[11px] text-slate-600 block">
                    Click any character below (with Latin Pinyin) to practice writing it on the Tianzige grid:
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {alignedQueueTokens.map((qTok, qIdx) => {
                      const isQActive = qIdx === writingQueueIndex && selectedChar.char === qTok.char;
                      return (
                        <button
                          key={`${qTok.char}-${qIdx}`}
                          type="button"
                          onClick={() => handleSelectQueueCharIndex(qIdx)}
                          className={`px-2.5 py-1.5 rounded-lg border flex flex-col items-center justify-center transition-all ${
                            isQActive
                              ? 'bg-red-700 text-white border-red-700 shadow-xs ring-2 ring-red-400/40'
                              : 'bg-[#FFFDF9] text-slate-900 border-red-300 hover:border-red-600'
                          }`}
                        >
                          <span
                            className={`text-[10px] font-mono-num font-bold leading-none mb-0.5 ${
                              isQActive ? 'text-amber-200' : 'text-red-700'
                            }`}
                          >
                            {qTok.pinyin}
                          </span>
                          <span className="text-base font-bold font-hanzi leading-tight">{qTok.char}</span>
                          <span
                            className={`text-[9px] font-mono-num mt-0.5 leading-none ${
                              isQActive ? 'text-red-100' : 'text-slate-500'
                            }`}
                          >
                            {qIdx + 1}/{alignedQueueTokens.length}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Prominent Active Character + Latin Pinyin Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-xs font-medium text-slate-500">
                  Interactive Tianzige Practice Grid with Latin Pinyin (田字格汉字与拼音练习本)
                </span>
                <div className="flex flex-wrap items-baseline gap-2 mt-0.5">
                  <h3 className="text-lg font-bold text-slate-900">
                    Write Character:{' '}
                    <span className="font-hanzi text-2xl text-red-700">{selectedChar.char}</span>
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-md bg-red-50 border border-red-200 text-red-800 font-mono-num text-sm font-bold">
                    Latin / Pinyin: {displayCharPinyin} (Tone {selectedChar.tone})
                  </span>
                  <span className="text-xs font-medium text-slate-600">
                    — {selectedChar.meaningId}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleAnimateStrokeOrder}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Play className="w-3.5 h-3.5 text-red-700" />
                  <span>Animate Strokes</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowGuideOutline((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  {showGuideOutline ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Hide Guide</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>Show Guide</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleResetCanvas}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {/* Main Tianzige SVG Canvas + Controls */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-7 flex flex-col items-center">
                {/* Flush Framed Mǐzìgé Canvas & Telemetry Header (no floating inner corner badge overlapping strokes) */}
                <div className="w-[304px] rounded-xl border-2 border-red-800/80 overflow-hidden bg-[#FFFDF9] select-none touch-none">
                  <div className="px-3 py-1.5 bg-slate-900 text-white flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="font-hanzi text-lg font-bold text-amber-300 leading-none">
                        {selectedChar.char}
                      </span>
                      <span className="font-mono-num font-bold text-xs text-white truncate">
                        {displayCharPinyin} (T{selectedChar.tone})
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-200 font-mono-num text-[10px] font-semibold">
                        {Math.min(currentStrokeIndex + 1, selectedChar.strokeCount)}/{selectedChar.strokeCount}
                      </span>
                      <button
                        type="button"
                        onClick={() => speakMandarin(selectedChar.char, 0.78)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-700 hover:bg-red-600 text-[11px] font-semibold whitespace-nowrap"
                      >
                        <Volume2 className="w-3 h-3" />
                        <span>Listen</span>
                      </button>
                    </div>
                  </div>

                  <div className="w-[304px] h-[304px] bg-[#FFFDF9]">
                    <svg
                      ref={svgCanvasRef}
                      data-testid="tianzige-canvas"
                      viewBox="0 0 100 100"
                      onPointerDown={handlePointerDown}
                      onPointerMove={handlePointerMove}
                      onPointerUp={handlePointerUp}
                      onPointerLeave={handlePointerUp}
                      className="w-full h-full cursor-crosshair block"
                    >
                      <defs>
                        {hasAuthenticOutlines && demoActiveStroke?.outlinePath && (
                          <clipPath id={`canvas-demo-clip-${canvasClipId}-${animatedStrokeStep}`}>
                            <path
                              d={demoActiveStroke.outlinePath}
                              transform={HANZI_OUTLINE_SVG_TRANSFORM}
                            />
                          </clipPath>
                        )}
                        <marker
                          id={`canvas-guide-arrow-${canvasClipId}`}
                          viewBox="0 0 10 10"
                          refX="7"
                          refY="5"
                          markerWidth="3.6"
                          markerHeight="3.6"
                          orient="auto-start-reverse"
                        >
                          <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#991B1B" />
                        </marker>
                      </defs>

                      {/* Rice-paper canvas base + Mǐzìgé Frame, Crosshairs & Cardinal Ticks */}
                      <rect x="0" y="0" width="100" height="100" fill="#FFFDF9" />
                      <rect
                        x="5"
                        y="5"
                        width="90"
                        height="90"
                        fill="none"
                        stroke="#FECACA"
                        strokeWidth="0.6"
                      />
                      <line
                        x1="0"
                        y1="50"
                        x2="100"
                        y2="50"
                        stroke="#FCA5A5"
                        strokeWidth="0.65"
                        strokeDasharray="2.5,2"
                      />
                      <line
                        x1="50"
                        y1="0"
                        x2="50"
                        y2="100"
                        stroke="#FCA5A5"
                        strokeWidth="0.65"
                        strokeDasharray="2.5,2"
                      />
                      <line
                        x1="0"
                        y1="0"
                        x2="100"
                        y2="100"
                        stroke="#FECACA"
                        strokeWidth="0.45"
                        strokeDasharray="1.8,2.6"
                      />
                      <line
                        x1="100"
                        y1="0"
                        x2="0"
                        y2="100"
                        stroke="#FECACA"
                        strokeWidth="0.45"
                        strokeDasharray="1.8,2.6"
                      />
                      <line x1="50" y1="0" x2="50" y2="3.5" stroke="#F87171" strokeWidth="0.9" />
                      <line x1="50" y1="96.5" x2="50" y2="100" stroke="#F87171" strokeWidth="0.9" />
                      <line x1="0" y1="50" x2="3.5" y2="50" stroke="#F87171" strokeWidth="0.9" />
                      <line x1="96.5" y1="50" x2="100" y2="50" stroke="#F87171" strokeWidth="0.9" />

                    {hasAuthenticOutlines ? (
                      <>
                        {/* Authentic Kaiti Vector Watermark Silhouette */}
                        {showGuideOutline && (
                          <g transform={HANZI_OUTLINE_SVG_TRANSFORM}>
                            {selectedChar.strokes.map((st, idx) => (
                              <path
                                key={`outline-guide-${st.id}`}
                                d={st.outlinePath}
                                fill={
                                  !isAnimatingDemo && idx === currentStrokeIndex
                                    ? '#FEE2E2'
                                    : '#E2E8F0'
                                }
                                stroke={
                                  !isAnimatingDemo && idx === currentStrokeIndex
                                    ? '#FCA5A5'
                                    : '#CBD5E1'
                                }
                                strokeWidth="6"
                              />
                            ))}
                          </g>
                        )}

                        {/* Completed Strokes Filled in Deep Sumi Ink (when Guided Practice or Demo runs) */}
                        {isAnimatingDemo ? (
                          <>
                            <g transform={HANZI_OUTLINE_SVG_TRANSFORM}>
                              {selectedChar.strokes.slice(0, animatedStrokeStep).map((st) => (
                                <path
                                  key={`demo-done-${st.id}`}
                                  d={st.outlinePath}
                                  fill="#0F172A"
                                />
                              ))}
                            </g>
                            {demoActiveStroke && (
                              <g clipPath={`url(#canvas-demo-clip-${canvasClipId}-${animatedStrokeStep})`}>
                                <path
                                  d={demoActiveStroke.svgPath}
                                  fill="none"
                                  stroke="#DC2626"
                                  strokeWidth="24"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeDasharray={demoDashLen}
                                  strokeDashoffset={demoDashOffset}
                                />
                              </g>
                            )}
                          </>
                        ) : (
                          completedUserStrokes.length > 0 && (
                            <g transform={HANZI_OUTLINE_SVG_TRANSFORM}>
                              {selectedChar.strokes.slice(0, currentStrokeIndex).map((st) => (
                                <path
                                  key={`practiced-ink-${st.id}`}
                                  d={st.outlinePath}
                                  fill="#0F172A"
                                  fillOpacity="0.88"
                                />
                              ))}
                            </g>
                          )
                        )}

                        {/* Active Target Median Guide Line with Directional Arrowhead */}
                        {showGuideOutline && !isCharacterComplete && !isAnimatingDemo && currentTargetStroke && (
                          <path
                            d={currentTargetStroke.svgPath}
                            fill="none"
                            stroke="#B91C1C"
                            strokeOpacity="0.7"
                            strokeWidth="1.4"
                            strokeDasharray="2.2,1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            markerEnd={`url(#canvas-guide-arrow-${canvasClipId})`}
                          />
                        )}
                      </>
                    ) : (
                      <>
                        {showGuideOutline && (
                          <text
                            x="50"
                            y="75"
                            textAnchor="middle"
                            fontSize="72"
                            fontWeight="bold"
                            fill="#E2E8F0"
                            className="font-hanzi select-none"
                          >
                            {selectedChar.char}
                          </text>
                        )}
                      </>
                    )}

                    {/* Current Target Stroke Start/End Indicator */}
                    {!isCharacterComplete && !isAnimatingDemo && currentTargetStroke && (
                      <g>
                        <circle
                          cx={currentTargetStroke.points[0][0]}
                          cy={currentTargetStroke.points[0][1]}
                          r="3.2"
                          fill="#DC2626"
                          stroke="#FFFFFF"
                          strokeWidth="0.9"
                        />
                        <text
                          x={Math.min(92, Math.max(6, currentTargetStroke.points[0][0] - 2))}
                          y={Math.max(9, currentTargetStroke.points[0][1] - 4.5)}
                          fontSize="5.2"
                          fontWeight="bold"
                          fill="#991B1B"
                        >
                          {currentStrokeIndex + 1}
                        </text>
                        <circle
                          cx={
                            currentTargetStroke.points[
                              currentTargetStroke.points.length - 1
                            ][0]
                          }
                          cy={
                            currentTargetStroke.points[
                              currentTargetStroke.points.length - 1
                            ][1]
                          }
                          r="2.4"
                          fill="none"
                          stroke="#B91C1C"
                          strokeWidth="1.1"
                          strokeDasharray="1.5,1"
                        />
                      </g>
                    )}

                    {/* Freehand User Brush Strokes */}
                    {!isAnimatingDemo &&
                      completedUserStrokes.map((pts, idx) => (
                        <polyline
                          key={idx}
                          points={pointsToPolyline(pts)}
                          fill="none"
                          stroke="#0F172A"
                          strokeOpacity={hasAuthenticOutlines ? '0.35' : '1'}
                          strokeWidth="4.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      ))}

                    {/* Active Drawing Brush Stroke */}
                    {activeDrawingPoints.length > 1 && (
                      <polyline
                        points={pointsToPolyline(activeDrawingPoints)}
                        fill="none"
                        stroke="#B91C1C"
                        strokeWidth="6.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    )}
                    </svg>
                  </div>
                </div>
                <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-slate-600 font-medium">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-xs bg-slate-900 dark:bg-slate-200 inline-block" />
                    <span>Done: Ink</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-600 inline-block" />
                    <span>Active: Dashed Guide + #{Math.min(currentStrokeIndex + 1, selectedChar.strokeCount)}</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-xs bg-slate-300 border border-slate-400 inline-block" />
                    <span>Next: Grey Guide</span>
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1 text-center">
                  Drag from red dot <span className="font-mono-num font-semibold">({Math.min(currentStrokeIndex + 1, selectedChar.strokeCount)})</span> following the directional arrow for <strong>{selectedChar.char} ({displayCharPinyin})</strong>.
                </p>
              </div>

              {/* Right side of canvas: Active Stroke Inspector & 1-Click Guided Practice */}
              <div className="md:col-span-5 space-y-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Stroke Progress ({selectedChar.char} · {displayCharPinyin})</span>
                    <span className="font-mono-num font-semibold text-slate-900">
                      {Math.min(currentStrokeIndex, selectedChar.strokeCount)} / {selectedChar.strokeCount} Strokes
                    </span>
                  </div>

                  <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-red-700 transition-all duration-200"
                      style={{
                        width: `${(Math.min(currentStrokeIndex, selectedChar.strokeCount) / selectedChar.strokeCount) * 100}%`
                      }}
                    />
                  </div>

                  {!isCharacterComplete && currentTargetStroke ? (
                    <div className="pt-2 space-y-1">
                      <p className="text-xs font-semibold text-red-700">
                        Active Stroke #{currentStrokeIndex + 1}: {currentTargetStroke.name}
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {currentTargetStroke.rule}
                      </p>
                    </div>
                  ) : (
                    <div className="pt-2 space-y-2">
                      <div className="flex items-center gap-2 text-emerald-700 text-xs font-semibold">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>
                          All strokes for {selectedChar.char} ({displayCharPinyin}) completed!
                        </span>
                      </div>
                      {alignedQueueTokens.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            handleSelectQueueCharIndex((writingQueueIndex + 1) % alignedQueueTokens.length)
                          }
                          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg"
                        >
                          <span>
                            Write Next Character ({alignedQueueTokens[(writingQueueIndex + 1) % alignedQueueTokens.length].char}{' '}
                            {alignedQueueTokens[(writingQueueIndex + 1) % alignedQueueTokens.length].pinyin})
                          </span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleGuidedPracticeStroke}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg transition-colors shadow-xs whitespace-nowrap"
                >
                  <PenTool className="w-4 h-4" />
                  <span>
                    {isCharacterComplete
                      ? `Practice "${selectedChar.char}" (${displayCharPinyin}) Again`
                      : `Execute Guided Stroke #${currentStrokeIndex + 1}`}
                  </span>
                </button>

                <div
                  role="status"
                  className={`p-3.5 rounded-lg border text-xs leading-relaxed ${
                    feedbackStatus === 'success'
                      ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
                      : feedbackStatus === 'warning'
                      ? 'bg-amber-50/90 border-amber-200 text-amber-900'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  {feedbackMessage}
                </div>
              </div>
            </div>
          </div>

          {/* Step-by-Step Visual Stroke Order Illustration Strip (Interactive Clickable Cards) */}
          <div className="pt-5 border-t border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="text-xs font-semibold text-slate-800">
                Illustrated Step-by-Step Stroke Order for &ldquo;{selectedChar.char}&rdquo; ({displayCharPinyin}) (笔画分解图):
              </span>
              <span className="text-xs text-slate-500 font-mono-num">
                Click any Step 01–{String(selectedChar.strokeCount).padStart(2, '0')} to jump canvas focus · Total {selectedChar.strokeCount} strokes
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2.5">
              {selectedChar.strokes.map((stroke, stepIdx) => {
                const isDone = stepIdx < currentStrokeIndex;
                const isCurrent = stepIdx === currentStrokeIndex;
                return (
                  <button
                    key={stroke.id}
                    type="button"
                    onClick={() => {
                      setIsAnimatingDemo(false);
                      setCurrentStrokeIndex(stepIdx);
                      setCompletedUserStrokes(
                        selectedChar.strokes.slice(0, stepIdx).map((s) => s.points)
                      );
                      setStrokeScores(Array(stepIdx).fill(100));
                      setFeedbackStatus('neutral');
                      setFeedbackMessage(
                        `Inspecting Step ${stepIdx + 1}/${selectedChar.strokeCount}: ${stroke.name} — ${stroke.rule}`
                      );
                    }}
                    className={`p-2.5 rounded-lg border text-left flex items-center gap-2.5 transition-colors ${
                      isCurrent
                        ? 'bg-red-50/70 border-red-500 ring-1 ring-red-400/40'
                        : isDone
                        ? 'bg-emerald-50/40 border-emerald-300/80 hover:bg-white'
                        : 'bg-slate-50 border-slate-200 hover:bg-white hover:border-red-300'
                    }`}
                  >
                    <div className="w-12 h-12 shrink-0 bg-[#FFFDF9] border border-red-300/90 rounded-md overflow-hidden">
                      <svg viewBox="0 0 100 100" className="w-full h-full">
                        <defs>
                          <marker
                            id={`studio-step-arrow-${canvasClipId}-${stepIdx}`}
                            viewBox="0 0 10 10"
                            refX="7"
                            refY="5"
                            markerWidth="3.2"
                            markerHeight="3.2"
                            orient="auto-start-reverse"
                          >
                            <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#7F1D1D" />
                          </marker>
                        </defs>
                        <rect x="0" y="0" width="100" height="100" fill="#FFFDF9" />
                        <line x1="0" y1="50" x2="100" y2="50" stroke="#FECACA" strokeWidth="0.9" strokeDasharray="2,2" />
                        <line x1="50" y1="0" x2="50" y2="100" stroke="#FECACA" strokeWidth="0.9" strokeDasharray="2,2" />
                        <line x1="0" y1="0" x2="100" y2="100" stroke="#FEE2E2" strokeWidth="0.5" strokeDasharray="2,3" />
                        <line x1="100" y1="0" x2="0" y2="100" stroke="#FEE2E2" strokeWidth="0.5" strokeDasharray="2,3" />
                        {hasAuthenticOutlines ? (
                          <>
                            <g transform={HANZI_OUTLINE_SVG_TRANSFORM}>
                              {selectedChar.strokes.map((allS) => (
                                <path
                                  key={`dc-sil-${allS.id}`}
                                  d={allS.outlinePath}
                                  fill="#E2E8F0"
                                />
                              ))}
                              {selectedChar.strokes.slice(0, stepIdx).map((prevS) => (
                                <path
                                  key={`dc-prev-${prevS.id}`}
                                  d={prevS.outlinePath}
                                  fill="#1E293B"
                                />
                              ))}
                              <path d={stroke.outlinePath} fill="#DC2626" />
                            </g>
                            <path
                              d={stroke.svgPath}
                              fill="none"
                              stroke="#FEF08A"
                              strokeWidth="1.7"
                              strokeLinecap="round"
                              markerEnd={`url(#studio-step-arrow-${canvasClipId}-${stepIdx})`}
                            />
                            {stroke.points.length > 0 && (
                              <circle
                                cx={stroke.points[0][0]}
                                cy={stroke.points[0][1]}
                                r="3.6"
                                fill="#991B1B"
                                stroke="#FFFFFF"
                                strokeWidth="1"
                              />
                            )}
                          </>
                        ) : (
                          <text
                            x="50"
                            y="74"
                            textAnchor="middle"
                            fontSize="66"
                            fontWeight="bold"
                            fill="#0F172A"
                            className="font-hanzi select-none"
                          >
                            {selectedChar.char}
                          </text>
                        )}
                      </svg>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] font-mono-num font-bold text-red-700">
                        Step {String(stepIdx + 1).padStart(2, '0')}
                      </div>
                      <div className="text-xs font-semibold text-slate-900 truncate" title={stroke.name}>
                        {stroke.name.split('—')[0].split('(')[0].trim()}
                      </div>
                      <div className="text-[10px] text-slate-600 truncate">
                        {isDone ? 'Completed ✓' : isCurrent ? 'Active Stroke' : 'Pending'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Curated High-Frequency Collocations for Active Character */}
          <div className="pt-5 border-t border-slate-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-900">
                Core Collocations & Sentences with &ldquo;{selectedChar.char}&rdquo; ({displayCharPinyin}) (核心搭配与例句):
              </span>
              <span className="text-xs text-slate-500 font-mono-num">
                Click &ldquo;Write & Sync Animation&rdquo; to synchronize canvas & animator
              </span>
            </div>

            <div className="space-y-2.5">
              {curatedRelatedVocabList.map((rw, idx) => {
                const isCurrentlySynced =
                  activeSyncedExample.wordHanzi === rw.hanzi &&
                  activeSyncedExample.sentenceHanzi === rw.sentenceHanzi;
                return (
                  <div
                    key={idx}
                    className={`p-3.5 rounded-xl border space-y-1.5 transition-colors ${
                      isCurrentlySynced
                        ? 'bg-red-50/50 border-red-300'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-base font-bold font-hanzi text-slate-900">{rw.hanzi}</span>
                        <span className="text-xs font-mono-num text-red-700 font-semibold">({rw.pinyin})</span>
                        <span className="text-xs text-slate-700 font-medium">— {rw.meaning}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            handleLoadSynchronizedExampleToCanvas(
                              {
                                wordHanzi: rw.hanzi,
                                wordPinyin: rw.pinyin,
                                wordMeaning: rw.meaning,
                                sentenceHanzi: rw.sentenceHanzi,
                                sentencePinyin: rw.sentencePinyin,
                                sentenceMeaning: rw.sentenceMeaning
                              },
                              rw.hanzi,
                              rw.pinyin,
                              selectedChar.char,
                              false
                            )
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-white bg-red-700 hover:bg-red-800 rounded-md"
                        >
                          <PenTool className="w-3 h-3" />
                          <span>Write & Sync Animation</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => speakMandarin(`${rw.hanzi}。${rw.sentenceHanzi}`, 0.82)}
                          aria-label={`Play audio for ${rw.hanzi}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-slate-700 bg-white border border-slate-200 hover:border-red-300 rounded-md"
                        >
                          <Volume2 className="w-3.5 h-3.5 text-red-700" />
                          <span>Listen</span>
                        </button>
                      </div>
                    </div>
                    <div className="text-sm font-hanzi font-medium text-slate-900">{rw.sentenceHanzi}</div>
                    <div className="text-xs font-mono-num text-red-700">{rw.sentencePinyin}</div>
                    <div className="text-xs text-slate-600">{rw.sentenceMeaning}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Zone (5 cols): Character Etymology, Radical Breakdown & 100% Synchronized Live Writing Animation */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div>
              <span className="text-xs font-medium text-slate-500">
                Philology, Radical Anatomy & Synchronized Writing Animator (字源解析与同步书写动画)
              </span>
              <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                Etymology & Synchronized Animation for &ldquo;{selectedChar.char}&rdquo; ({displayCharPinyin})
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <span className="text-xs text-slate-500 block">Character & Latin Pinyin</span>
                <span className="text-base font-bold text-slate-900 font-hanzi mr-1.5">
                  {selectedChar.char}
                </span>
                <span className="text-sm font-bold text-red-700 font-mono-num">
                  ({displayCharPinyin} · Tone {selectedChar.tone})
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Primary Radical (部首)</span>
                <span className="text-sm font-semibold text-slate-900 font-hanzi">
                  {selectedChar.radical} — {selectedChar.radicalMeaning}
                </span>
              </div>
              <div className="col-span-2 pt-2 border-t border-slate-200/80">
                <span className="text-xs text-slate-500 block">Synchronized Active Vocabulary Example</span>
                <div className="flex items-center justify-between mt-1">
                  <div>
                    <span className="text-base font-bold font-hanzi text-slate-900 mr-2">
                      {activeSyncedExample.wordHanzi}
                    </span>
                    <span className="text-xs font-mono-num font-bold text-red-700 mr-2">
                      ({activeSyncedExample.wordPinyin})
                    </span>
                    <span className="text-xs text-slate-700">
                      = {activeSyncedExample.wordMeaning}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakMandarin(activeSyncedExample.wordHanzi)}
                    aria-label={`Listen to example word ${activeSyncedExample.wordHanzi}`}
                    className="p-1.5 text-slate-600 hover:text-red-700 bg-white border border-slate-200 rounded-md"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Synchronized Live Writing Animation (Aligned Directly Beside Left Tianzige Canvas) */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-900">
                  Synchronized Live Writing Animation (同步示例书写动画):
                </span>
                <div className="inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setRightAnimMode('word')}
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors ${
                      rightAnimMode === 'word'
                        ? 'bg-red-700 text-white'
                        : 'text-slate-700 hover:text-slate-900'
                    }`}
                  >
                    Word ({activeSyncedExample.wordHanzi})
                  </button>
                  <button
                    type="button"
                    onClick={() => setRightAnimMode('sentence')}
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors ${
                      rightAnimMode === 'sentence'
                        ? 'bg-red-700 text-white'
                        : 'text-slate-700 hover:text-slate-900'
                    }`}
                  >
                    Full Example Sentence
                  </button>
                </div>
              </div>

              <SentenceWritingIllustrator
                sentenceHanzi={
                  rightAnimMode === 'word'
                    ? activeSyncedExample.wordHanzi
                    : activeSyncedExample.sentenceHanzi
                }
                sentencePinyin={
                  rightAnimMode === 'word'
                    ? activeSyncedExample.wordPinyin
                    : activeSyncedExample.sentencePinyin
                }
                sentenceEnglish={
                  rightAnimMode === 'word'
                    ? activeSyncedExample.wordMeaning
                    : activeSyncedExample.sentenceMeaning
                }
                focusedChar={selectedChar.char}
                titleLabel={
                  rightAnimMode === 'word'
                    ? `Synchronized Word Animation: "${activeSyncedExample.wordHanzi}" (${activeSyncedExample.wordPinyin})`
                    : `Synchronized Sentence Animation: "${activeSyncedExample.wordHanzi}" (${activeSyncedExample.wordPinyin})`
                }
                autoPlayInitial={true}
                autoAdvanceInitial={false}
                compactMode={true}
              />
            </div>

            <div className="space-y-3 text-xs leading-relaxed text-slate-700">
              <div className="p-3.5 rounded-lg bg-amber-50/60 border border-amber-200/80">
                <div className="font-semibold text-amber-950 mb-1 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                  <span>Visual Memory Anchor (Mnemonic):</span>
                </div>
                <p className="text-amber-900">{selectedChar.mnemonicId}</p>
              </div>

              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                <div className="font-semibold text-slate-900 mb-1">
                  Historical Script Evolution (Oracle Bone 甲骨文 → Regular Script 楷书):
                </div>
                <p>{selectedChar.etymologyNote}</p>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200">
            <PictographEvolutionDiagram
              activeChar={selectedChar.char}
              onSelectPictograph={(charData) => {
                const firstRel = charData.relatedWords?.[0];
                handleLoadSynchronizedExampleToCanvas(
                  {
                    wordHanzi: firstRel?.hanzi || charData.exampleWord.hanzi,
                    wordPinyin: firstRel?.pinyin || charData.exampleWord.pinyin,
                    wordMeaning: firstRel?.meaning || charData.exampleWord.meaning,
                    sentenceHanzi:
                      firstRel?.sentenceHanzi ||
                      `我们在日常生活中经常使用「${charData.exampleWord.hanzi}」这个词。`,
                    sentencePinyin:
                      firstRel?.sentencePinyin ||
                      `Wǒmen zài rìcháng shēnghuó zhōng jīngcháng shǐyòng "${charData.exampleWord.pinyin}" zhè gè cí.`,
                    sentenceMeaning:
                      firstRel?.sentenceMeaning ||
                      `We frequently use the word "${charData.exampleWord.meaning}" in daily life.`
                  },
                  firstRel?.hanzi || charData.exampleWord.hanzi,
                  firstRel?.pinyin || charData.exampleWord.pinyin,
                  charData.char
                );
                handleSelectCharacter(charData);
              }}
            />
          </div>
        </div>
      </div>

      {/* MASSIVE HANZI WRITING VOCABULARY & SENTENCE PRACTICE BANK (61,800+ ITEMS WITH CHARACTER-LEVEL PINYIN) */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
              <BookOpen className="w-3.5 h-3.5 text-red-700" />
              <span>Expanded Hanzi Writing Vocabulary & Example Sentence Bank (with Character Pinyin)</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num font-bold text-red-700">
                {TOTAL_CORPUS_CAPACITY.toLocaleString()} Total Vocabulary & Sentence Writing Items
              </span>
            </div>
            <h3 className="text-xl font-bold text-slate-900 font-display">
              Thousands of Vocabulary Words & Sentences with Latin Pinyin for Hanzi Writing Practice (海量带拼音汉字书写词汇与例句题库)
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Every character chip below includes its Latin Pinyin reading. Click <strong>&ldquo;Practice Writing Word&rdquo;</strong> or <strong>&ldquo;Write Sentence&rdquo;</strong> on any card to synchronize both the Tianzige canvas and the Live Writing Animator above!
            </p>
          </div>

          {/* Search & Scope Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setVocabScopeMode('all_corpus');
                setVocabPage(1);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                vocabScopeMode === 'all_corpus'
                  ? 'bg-red-700 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              All {TOTAL_CORPUS_CAPACITY.toLocaleString()} Writing Vocab (全部书写词库)
            </button>

            <button
              type="button"
              onClick={() => {
                setVocabScopeMode('matching_char');
                setVocabPage(1);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                vocabScopeMode === 'matching_char'
                  ? 'bg-red-700 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Words Containing &ldquo;{selectedChar.char}&rdquo; ({displayCharPinyin})
            </button>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                aria-label="Search thousands of writing vocabulary words"
                value={vocabSearchQuery}
                onChange={(e) => {
                  setVocabSearchQuery(e.target.value);
                  setVocabPage(1);
                }}
                placeholder="Search Hanzi, Pinyin, or English..."
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg"
              />
            </div>
          </div>
        </div>

        {/* HSK Level & Domain Filters for Writing Vocabulary Bank */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-600 mr-1">HSK Level:</span>
            {(['all', 1, 2, 3, 4, 5, 6] as const).map((lvl) => (
              <button
                key={String(lvl)}
                type="button"
                onClick={() => {
                  setVocabHskFilter(lvl);
                  setVocabPage(1);
                }}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                  vocabHskFilter === lvl
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {lvl === 'all' ? 'All HSK Levels' : `HSK ${lvl}`}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="writing-vocab-category" className="text-xs font-semibold text-slate-600">
              Domain Category:
            </label>
            <select
              id="writing-vocab-category"
              value={vocabCategoryFilter}
              onChange={(e) => {
                setVocabCategoryFilter(e.target.value);
                setVocabPage(1);
              }}
              className="px-2.5 py-1.5 text-xs font-medium bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
            >
              <option value="all">All Domains ({CORPUS_CATEGORIES.length} Categories)</option>
              {CORPUS_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <label htmlFor="writing-vocab-pagesize" className="text-xs font-semibold text-slate-600 ml-1">
              Cards / Page:
            </label>
            <select
              id="writing-vocab-pagesize"
              value={vocabPageSize}
              onChange={(e) => {
                setVocabPageSize(Number(e.target.value));
                setVocabPage(1);
              }}
              className="px-2.5 py-1.5 text-xs font-mono-num bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
            >
              <option value={12}>12 cards</option>
              <option value={24}>24 cards</option>
              <option value={48}>48 cards</option>
            </select>
          </div>
        </div>

        {/* Pagination Bar */}
        <div className="px-4 py-2.5 rounded-lg bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="font-mono-num text-slate-600">
            Showing <strong className="text-slate-900">{writingVocabQueryResult.entries.length}</strong> of{' '}
            <strong className="text-red-700">{writingVocabQueryResult.totalMatching.toLocaleString()}</strong> matching writing vocabulary & sentence examples
            (Page {writingVocabQueryResult.page.toLocaleString()} of {writingVocabQueryResult.totalPages.toLocaleString()})
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={writingVocabQueryResult.page <= 1}
              onClick={() => setVocabPage(1)}
              className="px-2.5 py-1 text-xs font-medium bg-white border border-slate-300 rounded hover:bg-slate-100 disabled:opacity-40"
            >
              First
            </button>
            <button
              type="button"
              disabled={writingVocabQueryResult.page <= 1}
              onClick={() => setVocabPage((p) => Math.max(1, p - 1))}
              className="p-1 bg-white border border-slate-300 rounded hover:bg-slate-100 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2 font-mono-num font-semibold text-slate-800">
              {writingVocabQueryResult.page.toLocaleString()} / {writingVocabQueryResult.totalPages.toLocaleString()}
            </span>
            <button
              type="button"
              disabled={writingVocabQueryResult.page >= writingVocabQueryResult.totalPages}
              onClick={() => setVocabPage((p) => Math.min(writingVocabQueryResult.totalPages, p + 1))}
              className="p-1 bg-white border border-slate-300 rounded hover:bg-slate-100 disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={writingVocabQueryResult.page >= writingVocabQueryResult.totalPages}
              onClick={() => setVocabPage(writingVocabQueryResult.totalPages)}
              className="px-2.5 py-1 text-xs font-medium bg-white border border-slate-300 rounded hover:bg-slate-100 disabled:opacity-40"
            >
              Last ({writingVocabQueryResult.totalPages.toLocaleString()})
            </button>
          </div>
        </div>

        {/* Grid of Writing Vocabulary Cards with Character-by-Character Latin Pinyin, 1-Click Canvas Practice & Synchronized Animation */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {writingVocabQueryResult.entries.map((entry: MassiveCorpusEntry) => {
            const isAnimExpanded = expandedAnimEntryId === entry.id;
            const alignedWordChars = alignSentenceCharactersWithPinyin(entry.hanzi, entry.pinyin);

            return (
              <div
                key={entry.id}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between space-y-3 hover:border-red-300 transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-mono-num text-slate-500">
                        #{entry.indexNumber.toLocaleString()} · HSK {entry.hskLevel} · {entry.category}
                      </span>
                      <div className="flex flex-wrap items-baseline gap-2 mt-0.5">
                        <span className="text-xl font-bold font-hanzi text-slate-900">
                          {entry.hanzi}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-red-50 border border-red-200 text-xs font-mono-num font-bold text-red-700">
                          {entry.pinyin}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-slate-800 mt-0.5">
                        {entry.english}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => speakMandarin(entry.hanzi, 0.82)}
                        title="Listen to Word Pronunciation"
                        className="p-1.5 text-slate-700 hover:text-red-700 bg-white border border-slate-200 rounded-md"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-red-700" />
                      </button>
                    </div>
                  </div>

                  {/* Individual Clickable Tianzige Character Chips with Latin Pinyin inside every chip */}
                  <div className="space-y-1 pt-0.5">
                    <span className="text-[10px] font-semibold text-slate-500 block">
                      Characters & Latin Pinyin ({alignedWordChars.length} Hanzi — click any character to write):
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {alignedWordChars.map((tok, cIdx) => (
                        <button
                          key={`${entry.id}-ch-${cIdx}`}
                          type="button"
                          onClick={() => {
                            handleLoadSynchronizedExampleToCanvas(
                              {
                                wordHanzi: entry.hanzi,
                                wordPinyin: entry.pinyin,
                                wordMeaning: entry.english,
                                sentenceHanzi: entry.sentenceHanzi,
                                sentencePinyin: entry.sentencePinyin,
                                sentenceMeaning: entry.sentenceEnglish
                              },
                              entry.hanzi,
                              entry.pinyin,
                              tok.char,
                              true
                            );
                          }}
                          title={`Practice writing "${tok.char}" (${tok.pinyin} — ${tok.meaning}) on Tianzige canvas`}
                          className="px-2 py-1 rounded-md bg-[#FFFDF9] border border-red-300 hover:border-red-700 flex flex-col items-center justify-center shadow-2xs"
                        >
                          <span className="text-[10px] font-mono-num font-bold text-red-700 leading-none mb-0.5">
                            {tok.pinyin}
                          </span>
                          <span className="text-sm font-bold font-hanzi text-slate-900 leading-tight">
                            {tok.char}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Contextual Example Sentence with Pinyin & English */}
                  <div className="p-2.5 rounded-lg bg-white border border-slate-200 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold text-slate-500">
                        Example Sentence & Pinyin (完整例句与拼音):
                      </span>
                      <button
                        type="button"
                        onClick={() => speakMandarin(entry.sentenceHanzi, 0.84)}
                        className="inline-flex items-center gap-1 text-[10px] font-semibold text-red-700 hover:underline"
                      >
                        <Volume2 className="w-3 h-3" />
                        <span>Sentence Audio</span>
                      </button>
                    </div>
                    <p className="text-xs font-bold font-hanzi text-slate-900">
                      {entry.sentenceHanzi}
                    </p>
                    <p className="text-[11px] font-mono-num font-medium text-red-700">
                      {entry.sentencePinyin}
                    </p>
                    <p className="text-[11px] text-slate-600">{entry.sentenceEnglish}</p>
                  </div>
                </div>

                {/* Action Buttons: Practice Writing Word on Canvas, Practice Sentence, Animate Writing */}
                <div className="space-y-2 pt-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        handleLoadSynchronizedExampleToCanvas(
                          {
                            wordHanzi: entry.hanzi,
                            wordPinyin: entry.pinyin,
                            wordMeaning: entry.english,
                            sentenceHanzi: entry.sentenceHanzi,
                            sentencePinyin: entry.sentencePinyin,
                            sentenceMeaning: entry.sentenceEnglish
                          },
                          entry.hanzi,
                          entry.pinyin,
                          undefined,
                          true
                        )
                      }
                      className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <PenTool className="w-3 h-3" />
                      <span>Practice Writing Word</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleLoadSynchronizedExampleToCanvas(
                          {
                            wordHanzi: entry.hanzi,
                            wordPinyin: entry.pinyin,
                            wordMeaning: entry.english,
                            sentenceHanzi: entry.sentenceHanzi,
                            sentencePinyin: entry.sentencePinyin,
                            sentenceMeaning: entry.sentenceEnglish
                          },
                          entry.sentenceHanzi,
                          entry.sentencePinyin,
                          undefined,
                          true
                        )
                      }
                      className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <span>Write Sentence</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedAnimEntryId((prev) => (prev === entry.id ? null : entry.id))
                      }
                      className={`inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                        isAnimExpanded
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      <Play className="w-3 h-3 text-red-700" />
                      <span>{isAnimExpanded ? 'Hide Anim' : 'Animate'}</span>
                    </button>
                  </div>

                  {isAnimExpanded && (
                    <div className="pt-2">
                      <SentenceWritingIllustrator
                        sentenceHanzi={entry.sentenceHanzi}
                        sentencePinyin={entry.sentencePinyin}
                        sentenceEnglish={`${entry.hanzi} (${entry.pinyin}: ${entry.english}) — ${entry.sentenceEnglish}`}
                        titleLabel={`Synchronized Writing Animation: "${entry.hanzi}" (${entry.pinyin})`}
                        autoPlayInitial={true}
                        compactMode={true}
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
