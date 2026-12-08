import React, { useState, useEffect, useId } from 'react';
import {
  PenTool,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  FastForward,
  Repeat,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { getCharacterWritingGuide } from '../data/mandarinData';
import { HANZI_OUTLINE_SVG_TRANSFORM } from '../data/hanziStrokeEngine';
import { alignSentenceCharactersWithPinyin } from '../data/hanziPinyinDictionary';
import { speakMandarin } from '../utils/speechUtils';

interface SentenceWritingIllustratorProps {
  sentenceHanzi: string;
  sentencePinyin?: string;
  sentenceEnglish?: string;
  titleLabel?: string;
  autoPlayInitial?: boolean;
  autoAdvanceInitial?: boolean;
  compactMode?: boolean;
  focusedChar?: string;
  onActiveCharChange?: (char: string, index: number) => void;
}

export const SentenceWritingIllustrator: React.FC<SentenceWritingIllustratorProps> = ({
  sentenceHanzi,
  sentencePinyin,
  sentenceEnglish,
  titleLabel = 'Live Synchronized Writing Animation & Stroke Order (同步汉字书写动画与笔顺图解)',
  autoPlayInitial = true,
  autoAdvanceInitial = true,
  compactMode = false,
  focusedChar,
  onActiveCharChange
}) => {
  const uniqueClipId = useId().replace(/:/g, '');

  // Align every character in the example with its exact Latin Pinyin syllable & meaning
  const alignedTokens = alignSentenceCharactersWithPinyin(sentenceHanzi, sentencePinyin);
  const hanziChars = alignedTokens.map((t) => t.char);

  const [selectedCharIndex, setSelectedCharIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(autoPlayInitial);
  const [autoAdvanceSentence, setAutoAdvanceSentence] = useState<boolean>(
    autoAdvanceInitial && !(focusedChar && !autoAdvanceInitial)
  );
  const [animStrokeIndex, setAnimStrokeIndex] = useState<number>(0);
  const [strokeProgress, setStrokeProgress] = useState<number>(0);
  const [showCompactSteps, setShowCompactSteps] = useState<boolean>(false);

  // Synchronize when sentenceHanzi, autoPlayInitial, or autoAdvanceInitial changes
  useEffect(() => {
    let startIdx = 0;
    if (focusedChar) {
      const foundIdx = hanziChars.indexOf(focusedChar);
      if (foundIdx >= 0) startIdx = foundIdx;
    }
    setSelectedCharIndex(startIdx);
    setAnimStrokeIndex(0);
    setStrokeProgress(0);
    setAutoAdvanceSentence(autoAdvanceInitial);
    setIsPlaying(autoPlayInitial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sentenceHanzi, autoPlayInitial, autoAdvanceInitial]);

  // Synchronize when parent explicitly changes focusedChar
  useEffect(() => {
    if (!focusedChar) return;
    const foundIdx = hanziChars.indexOf(focusedChar);
    if (foundIdx >= 0) {
      if (foundIdx !== selectedCharIndex) {
        setSelectedCharIndex(foundIdx);
        setAnimStrokeIndex(0);
        setStrokeProgress(0);
      }
      if (!autoAdvanceInitial) {
        setAutoAdvanceSentence(false);
      }
      setIsPlaying(autoPlayInitial);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusedChar]);

  const safeCharIndex = Math.min(selectedCharIndex, Math.max(0, alignedTokens.length - 1));
  const activeToken = alignedTokens[safeCharIndex] || {
    char: '我',
    index: 0,
    pinyin: 'wǒ',
    tone: 3 as const,
    meaning: 'I / me'
  };
  const activeChar = activeToken.char;
  const charGuide = getCharacterWritingGuide(activeChar, {
    charPinyin: activeToken.pinyin
  });
  const totalStrokes = Math.max(1, charGuide.strokes.length);
  const hasAuthenticVectorOutlines = charGuide.strokes.every((s) => Boolean(s.outlinePath));

  // Smooth continuous 35ms calligraphy brush sweep engine (~350ms per stroke)
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setStrokeProgress((prev) => {
        if (prev < 100) {
          return Math.min(100, prev + 10);
        }
        return 100;
      });
    }, 35);

    return () => clearInterval(interval);
  }, [isPlaying]);

  useEffect(() => {
    if (!isPlaying || strokeProgress < 100) return;

    const timer = setTimeout(() => {
      if (animStrokeIndex + 1 < totalStrokes) {
        setAnimStrokeIndex((prev) => prev + 1);
        setStrokeProgress(0);
      } else if (autoAdvanceSentence && alignedTokens.length > 1) {
        const nextIdx = (safeCharIndex + 1) % alignedTokens.length;
        setSelectedCharIndex(nextIdx);
        setAnimStrokeIndex(0);
        setStrokeProgress(0);
        if (onActiveCharChange && alignedTokens[nextIdx]) {
          onActiveCharChange(alignedTokens[nextIdx].char, nextIdx);
        }
      } else {
        setAnimStrokeIndex(0);
        setStrokeProgress(0);
      }
    }, 220);

    return () => clearTimeout(timer);
  }, [
    isPlaying,
    strokeProgress,
    animStrokeIndex,
    totalStrokes,
    autoAdvanceSentence,
    alignedTokens,
    safeCharIndex,
    onActiveCharChange
  ]);

  if (alignedTokens.length === 0) return null;

  const activeStrokeObj =
    charGuide.strokes[Math.min(animStrokeIndex, totalStrokes - 1)] || charGuide.strokes[0];

  const getBrushTipPoint = (): [number, number] => {
    if (!activeStrokeObj || activeStrokeObj.points.length === 0) return [50, 50];
    const pts = activeStrokeObj.points;
    if (pts.length === 1) return pts[0];
    const scaled = (Math.min(100, Math.max(0, strokeProgress)) / 100) * (pts.length - 1);
    const lowerIdx = Math.floor(scaled);
    const upperIdx = Math.min(pts.length - 1, lowerIdx + 1);
    const frac = scaled - lowerIdx;
    const x = pts[lowerIdx][0] + (pts[upperIdx][0] - pts[lowerIdx][0]) * frac;
    const y = pts[lowerIdx][1] + (pts[upperIdx][1] - pts[lowerIdx][1]) * frac;
    return [Number(x.toFixed(1)), Number(y.toFixed(1))];
  };

  const [brushX, brushY] = getBrushTipPoint();
  const activeDashLength = (activeStrokeObj?.medianLength || 90) + 18;
  const activeDashOffset = activeDashLength * (1 - strokeProgress / 100);

  const handleSelectChar = (idx: number) => {
    setSelectedCharIndex(idx);
    setAnimStrokeIndex(0);
    setStrokeProgress(0);
    setIsPlaying(true);
    if (onActiveCharChange && alignedTokens[idx]) {
      onActiveCharChange(alignedTokens[idx].char, idx);
    }
  };

  const handleReplayChar = () => {
    setAnimStrokeIndex(0);
    setStrokeProgress(0);
    setIsPlaying(true);
  };

  const handleAnimateFullSequence = () => {
    setSelectedCharIndex(0);
    setAnimStrokeIndex(0);
    setStrokeProgress(0);
    setAutoAdvanceSentence(true);
    setIsPlaying(true);
    if (onActiveCharChange && alignedTokens[0]) {
      onActiveCharChange(alignedTokens[0].char, 0);
    }
  };

  const showDecompositionSteps = !compactMode || showCompactSteps;
  const canvasBoxWidthClass = compactMode ? 'w-44' : 'w-48';
  const canvasBoxSizeClass = compactMode ? 'w-44 h-44' : 'w-48 h-48';
  const arrowMarkerId = `guide-arrow-${uniqueClipId}`;
  const miniArrowMarkerId = `mini-arrow-${uniqueClipId}`;

  return (
    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
      {/* Top Header: Title & Sentence Audio Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 min-w-0">
          <PenTool className="w-3.5 h-3.5 text-red-700 shrink-0" />
          <span className="leading-snug">{titleLabel}</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => speakMandarin(sentenceHanzi, 0.84)}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-white bg-red-700 hover:bg-red-800 rounded-md transition-colors whitespace-nowrap"
          >
            <Volume2 className="w-3 h-3 shrink-0" />
            <span>Listen (0.85x)</span>
          </button>
          <button
            type="button"
            onClick={() => speakMandarin(sentenceHanzi, 0.62)}
            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap"
          >
            <Volume2 className="w-3 h-3 text-red-700 shrink-0" />
            <span>Slow (0.6x)</span>
          </button>
        </div>
      </div>

      {/* Unified Copybook Strip (Merged Ruby Pinyin + Hanzi + Stroke Count in One Clean Bar) */}
      <div className="p-2.5 rounded-lg bg-white border border-slate-200 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span className="text-slate-600">
            Copybook Sequence ({safeCharIndex + 1}/{alignedTokens.length}) — Click any square to focus &amp; hear:
          </span>

          {alignedTokens.length > 1 ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleAnimateFullSequence}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold transition-colors whitespace-nowrap ${
                  autoAdvanceSentence && isPlaying
                    ? 'bg-red-700 text-white'
                    : 'bg-slate-200 text-slate-800 hover:bg-slate-300'
                }`}
              >
                <FastForward className="w-3 h-3 shrink-0" />
                <span>
                  {autoAdvanceSentence && isPlaying
                    ? `Syncing All (${safeCharIndex + 1}/${alignedTokens.length})`
                    : 'Animate Entire Example'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setAutoAdvanceSentence((prev) => !prev)}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold border transition-colors whitespace-nowrap ${
                  !autoAdvanceSentence
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                <Repeat className="w-3 h-3 shrink-0" />
                <span>{autoAdvanceSentence ? 'Lock Current Char' : `Locked: ${activeChar}`}</span>
              </button>
            </div>
          ) : (
            <span className="font-mono-num text-[10px] text-emerald-700 font-semibold">
              Looping Single Character ({activeChar} · {activeToken.pinyin})
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {alignedTokens.map((tok, idx) => {
            const isSelected = idx === safeCharIndex;
            const isPast = idx < safeCharIndex;
            const tokGuide = getCharacterWritingGuide(tok.char, { charPinyin: tok.pinyin });
            return (
              <button
                key={`copybook-${tok.char}-${idx}`}
                type="button"
                onClick={() => {
                  handleSelectChar(idx);
                  speakMandarin(tok.char, 0.78);
                }}
                aria-label={`Inspect stroke order for character ${tok.char} (${tok.pinyin})`}
                className={`relative w-[54px] h-[62px] rounded-lg border flex flex-col items-center justify-between py-1 px-1 transition-all select-none ${
                  isSelected
                    ? 'bg-red-700 text-white border-red-700 ring-2 ring-red-400/45 shadow-xs'
                    : isPast
                    ? 'bg-[#FFFDF9] text-slate-900 border-emerald-500/80 hover:border-red-600'
                    : 'bg-[#FFFDF9] text-slate-900 border-red-300/85 hover:border-red-600'
                }`}
              >
                {!isSelected && (
                  <svg
                    viewBox="0 0 40 40"
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full pointer-events-none opacity-35"
                  >
                    <line x1="0" y1="20" x2="40" y2="20" stroke="#FCA5A5" strokeWidth="0.7" strokeDasharray="2,2" />
                    <line x1="20" y1="0" x2="20" y2="40" stroke="#FCA5A5" strokeWidth="0.7" strokeDasharray="2,2" />
                  </svg>
                )}
                <span
                  className={`relative z-10 text-[10px] font-mono-num font-bold leading-none truncate max-w-full ${
                    isSelected ? 'text-amber-200' : 'text-red-700'
                  }`}
                >
                  {tok.pinyin}
                </span>
                <span className="relative z-10 text-lg font-bold font-hanzi leading-none">
                  {tok.char}
                </span>
                <span
                  className={`relative z-10 text-[9px] font-mono-num leading-none ${
                    isSelected ? 'text-red-100' : 'text-slate-600'
                  }`}
                >
                  #{idx + 1}·{tokGuide.strokeCount}画
                </span>
              </button>
            );
          })}
        </div>

        {(sentencePinyin || sentenceEnglish) && (
          <div className="pt-1.5 border-t border-slate-200/80 flex flex-col gap-0.5 text-xs">
            {sentencePinyin && (
              <div className="font-mono-num text-red-700 font-medium leading-snug">
                {sentencePinyin}
              </div>
            )}
            {sentenceEnglish && (
              <div className="text-slate-700 leading-snug">{sentenceEnglish}</div>
            )}
          </div>
        )}
      </div>

      {/* Primary Live Writing Stage: Flush-Framed Mǐzìgé Canvas + Active Stroke Inspector */}
      <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-3.5">
        <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
          {/* Left: Mǐzìgé Canvas with Flush Header Bar (zero floating overlap inside grid) */}
          <div className="shrink-0 flex flex-col items-center space-y-1.5">
            <div className={`${canvasBoxWidthClass} rounded-xl border-2 border-red-800/85 overflow-hidden bg-[#FFFDF9]`}>
              {/* Flush Telemetry Bar Above Canvas */}
              <div className="px-2.5 py-1 bg-slate-900 text-white flex items-center justify-between text-[11px] font-mono-num">
                <span className="font-bold text-amber-300 truncate">
                  {activeChar} · {activeToken.pinyin} (T{activeToken.tone})
                </span>
                <span className="px-1.5 py-0.5 rounded bg-red-700 text-white text-[10px] font-bold shrink-0">
                  {Math.min(animStrokeIndex + 1, totalStrokes)}/{totalStrokes}
                </span>
              </div>

              {/* Clean Square Mǐzìgé Canvas */}
              <div className={canvasBoxSizeClass}>
                <svg viewBox="0 0 100 100" className="w-full h-full block">
                  <defs>
                    {hasAuthenticVectorOutlines && activeStrokeObj?.outlinePath && (
                      <clipPath id={`active-stroke-clip-${uniqueClipId}-${animStrokeIndex}`}>
                        <path
                          d={activeStrokeObj.outlinePath}
                          transform={HANZI_OUTLINE_SVG_TRANSFORM}
                        />
                      </clipPath>
                    )}
                    <marker
                      id={arrowMarkerId}
                      viewBox="0 0 10 10"
                      refX="7"
                      refY="5"
                      markerWidth="3.8"
                      markerHeight="3.8"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#7F1D1D" />
                    </marker>
                  </defs>

                  {/* Rice-paper background + Mǐzìgé Frame, Crosshairs, Diagonals & Cardinal Ticks */}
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
                  <line x1="0" y1="50" x2="100" y2="50" stroke="#FCA5A5" strokeWidth="0.8" strokeDasharray="3,2.5" />
                  <line x1="50" y1="0" x2="50" y2="100" stroke="#FCA5A5" strokeWidth="0.8" strokeDasharray="3,2.5" />
                  <line x1="0" y1="0" x2="100" y2="100" stroke="#FECACA" strokeWidth="0.5" strokeDasharray="2,3" />
                  <line x1="100" y1="0" x2="0" y2="100" stroke="#FECACA" strokeWidth="0.5" strokeDasharray="2,3" />
                  <line x1="50" y1="0" x2="50" y2="4" stroke="#F87171" strokeWidth="0.9" />
                  <line x1="50" y1="96" x2="50" y2="100" stroke="#F87171" strokeWidth="0.9" />
                  <line x1="0" y1="50" x2="4" y2="50" stroke="#F87171" strokeWidth="0.9" />
                  <line x1="96" y1="50" x2="100" y2="50" stroke="#F87171" strokeWidth="0.9" />

                  {hasAuthenticVectorOutlines ? (
                    <>
                      {/* Layer 1: Upcoming/Full Silhouette (Guide Grey) */}
                      <g transform={HANZI_OUTLINE_SVG_TRANSFORM}>
                        {charGuide.strokes.map((st) => (
                          <path
                            key={`sil-${st.id}`}
                            d={st.outlinePath}
                            fill="#E2E8F0"
                            stroke="#CBD5E1"
                            strokeWidth="6"
                          />
                        ))}
                      </g>

                      {/* Layer 2: Completed Strokes (Deep Sumi Ink) */}
                      <g transform={HANZI_OUTLINE_SVG_TRANSFORM}>
                        {charGuide.strokes.slice(0, animStrokeIndex).map((st) => (
                          <path
                            key={`ink-${st.id}`}
                            d={st.outlinePath}
                            fill="#0F172A"
                          />
                        ))}
                      </g>

                      {/* Layer 3: Active Stroke Sweep + Directional Median Arrow */}
                      {activeStrokeObj && (
                        <>
                          <g transform={HANZI_OUTLINE_SVG_TRANSFORM}>
                            <path d={activeStrokeObj.outlinePath} fill="#FEE2E2" />
                          </g>

                          <g clipPath={`url(#active-stroke-clip-${uniqueClipId}-${animStrokeIndex})`}>
                            <path
                              d={activeStrokeObj.svgPath}
                              fill="none"
                              stroke="#DC2626"
                              strokeWidth="24"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeDasharray={activeDashLength}
                              strokeDashoffset={activeDashOffset}
                            />
                          </g>

                          <path
                            d={activeStrokeObj.svgPath}
                            fill="none"
                            stroke="#7F1D1D"
                            strokeOpacity="0.72"
                            strokeWidth="1.15"
                            strokeDasharray="2.2,1.8"
                            strokeLinecap="round"
                            markerEnd={`url(#${arrowMarkerId})`}
                          />
                        </>
                      )}
                    </>
                  ) : (
                    <text
                      x="50"
                      y="76"
                      textAnchor="middle"
                      fontSize="68"
                      fontWeight="bold"
                      fill="#1E293B"
                      className="font-hanzi select-none"
                    >
                      {activeChar}
                    </text>
                  )}

                  {/* Start Point Number Badge & Moving Brush Nib */}
                  {activeStrokeObj && activeStrokeObj.points.length > 0 && (
                    <g>
                      <circle
                        cx={activeStrokeObj.points[0][0]}
                        cy={activeStrokeObj.points[0][1]}
                        r="4.2"
                        fill="#991B1B"
                        stroke="#FFFFFF"
                        strokeWidth="0.9"
                      />
                      <text
                        x={activeStrokeObj.points[0][0]}
                        y={activeStrokeObj.points[0][1] + 1.5}
                        textAnchor="middle"
                        fontSize="4.2"
                        fontWeight="bold"
                        fill="#FFFFFF"
                      >
                        {animStrokeIndex + 1}
                      </text>
                      {isPlaying && (
                        <circle
                          cx={brushX}
                          cy={brushY}
                          r="3.8"
                          fill="#EF4444"
                          stroke="#FEF08A"
                          strokeWidth="1.4"
                        />
                      )}
                    </g>
                  )}
                </svg>
              </div>
            </div>

            {/* Explicit Non-Hue-Only State Legend */}
            <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[10px] text-slate-600 font-medium">
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-xs bg-slate-900 dark:bg-slate-200 inline-block" />
                <span>Done</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-red-600 inline-block" />
                <span>Active (#{animStrokeIndex + 1})</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-xs bg-slate-300 border border-slate-400 inline-block" />
                <span>Next</span>
              </span>
            </div>
          </div>

          {/* Right: Active Character Info, Stroke Instruction & Controls */}
          <div className="flex-1 min-w-0 space-y-2.5 w-full">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="font-hanzi text-2xl font-bold text-red-700 leading-none">
                {activeChar}
              </span>
              <span className="px-2 py-0.5 rounded bg-red-50 border border-red-200 text-red-800 font-mono-num text-xs font-bold">
                {activeToken.pinyin} · Tone {activeToken.tone}
              </span>
              <span className="font-mono-num text-xs text-slate-600">
                {activeToken.meaning} · {totalStrokes} strokes
              </span>
            </div>

            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
              <div className="text-xs font-bold text-slate-900">
                Stroke {Math.min(animStrokeIndex + 1, totalStrokes)}/{totalStrokes}:{' '}
                <span className="text-red-700">{activeStrokeObj?.name}</span>
              </div>
              <p className="text-[11px] text-slate-700 leading-relaxed">
                {activeStrokeObj?.rule}
              </p>
            </div>

            <p className="text-[11px] text-slate-600 leading-relaxed">
              <strong>Calligraphy Guide:</strong> {charGuide.mnemonicId}
            </p>

            {/* Playback & Character Audio Toolbar */}
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <button
                type="button"
                onClick={() => setIsPlaying((prev) => !prev)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-white bg-red-700 hover:bg-red-800 rounded-md transition-colors whitespace-nowrap"
              >
                {isPlaying ? <Pause className="w-3 h-3 shrink-0" /> : <Play className="w-3 h-3 shrink-0" />}
                <span>{isPlaying ? 'Pause' : 'Play'}</span>
              </button>

              <button
                type="button"
                onClick={handleReplayChar}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3 h-3 shrink-0" />
                <span>Replay Char</span>
              </button>

              <button
                type="button"
                onClick={() => speakMandarin(activeChar, 0.78)}
                aria-label={`Pronounce character ${activeChar}`}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap"
              >
                <Volume2 className="w-3 h-3 text-red-700 shrink-0" />
                <span>
                  Hear &ldquo;{activeChar}&rdquo; ({activeToken.pinyin})
                </span>
              </button>

              {compactMode && (
                <button
                  type="button"
                  onClick={() => setShowCompactSteps((prev) => !prev)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap"
                >
                  {showCompactSteps ? (
                    <ChevronUp className="w-3 h-3 shrink-0" />
                  ) : (
                    <ChevronDown className="w-3 h-3 shrink-0" />
                  )}
                  <span>
                    {showCompactSteps
                      ? 'Hide Stroke Steps'
                      : `Stroke Steps (${totalStrokes})`}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Complete Step-by-Step Illustrated Stroke Sequence Cards */}
        {showDecompositionSteps && (
          <div className="space-y-2 pt-3 border-t border-slate-200/80">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
              <span className="font-semibold text-slate-800">
                Stroke-by-Stroke Decomposition for &ldquo;{activeChar}&rdquo; ({activeToken.pinyin}) — {totalStrokes} Strokes (笔画分解图):
              </span>
              <span className="font-mono-num text-[10px] text-slate-500">
                Click any card to inspect stroke direction
              </span>
            </div>

            <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2">
              {charGuide.strokes.map((st, sIdx) => {
                const isCurrentAnim = sIdx === animStrokeIndex;
                const isCompletedStep = sIdx < animStrokeIndex;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      setAnimStrokeIndex(sIdx);
                      setStrokeProgress(100);
                      setIsPlaying(false);
                    }}
                    className={`p-2 rounded-lg border text-left flex items-center gap-2.5 transition-colors ${
                      isCurrentAnim
                        ? 'border-red-600 bg-red-50/70 ring-1 ring-red-400/50'
                        : isCompletedStep
                        ? 'border-emerald-300/80 bg-emerald-50/30 hover:bg-white'
                        : 'border-slate-200 bg-slate-50 hover:bg-white'
                    }`}
                  >
                    <div className="relative w-12 h-12 shrink-0 rounded-md bg-[#FFFDF9] border border-red-300/90 overflow-hidden flex items-center justify-center">
                      <svg viewBox="0 0 100 100" className="w-full h-full">
                        <defs>
                          <marker
                            id={`${miniArrowMarkerId}-${sIdx}`}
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

                        {hasAuthenticVectorOutlines ? (
                          <>
                            <g transform={HANZI_OUTLINE_SVG_TRANSFORM}>
                              {charGuide.strokes.map((allSt) => (
                                <path
                                  key={`step-sil-${allSt.id}`}
                                  d={allSt.outlinePath}
                                  fill="#E2E8F0"
                                />
                              ))}
                              {charGuide.strokes.slice(0, sIdx).map((prevSt) => (
                                <path
                                  key={`step-prev-${prevSt.id}`}
                                  d={prevSt.outlinePath}
                                  fill="#1E293B"
                                />
                              ))}
                              <path d={st.outlinePath} fill="#DC2626" />
                            </g>
                            <path
                              d={st.svgPath}
                              fill="none"
                              stroke="#FEF08A"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              markerEnd={`url(#${miniArrowMarkerId}-${sIdx})`}
                            />
                            {st.points.length > 0 && (
                              <circle
                                cx={st.points[0][0]}
                                cy={st.points[0][1]}
                                r="3.8"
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
                            {activeChar}
                          </text>
                        )}
                      </svg>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] font-mono-num font-bold text-red-700">
                        Step {String(sIdx + 1).padStart(2, '0')}/{totalStrokes}
                      </div>
                      <div className="text-xs font-semibold text-slate-900 truncate" title={st.name}>
                        {st.name.split('—')[0].split('(')[0].trim()}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">
                        {isCurrentAnim ? 'Active Brush' : isCompletedStep ? 'Done ✓' : 'Upcoming'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
