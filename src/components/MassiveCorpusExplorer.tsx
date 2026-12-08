import React, { useState } from 'react';
import {
  Search,
  Volume2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  CheckCircle2,
  PenTool,
  Sparkles
} from 'lucide-react';
import {
  queryMassiveMandarinCorpus,
  CORPUS_CATEGORIES,
  TOTAL_CORPUS_CAPACITY,
  MassiveCorpusEntry
} from '../data/massiveCorpusEngine';
import { HskLevel, ACADEMIC_REFERENCES } from '../data/mandarinData';
import { speakMandarin } from '../utils/speechUtils';
import { SkillCategory } from '../utils/learningEngine';
import { SentenceWritingIllustrator } from './SentenceWritingIllustrator';

interface MassiveCorpusExplorerProps {
  bookmarkedCorpusIds: string[];
  onToggleBookmark: (entryId: string, entry: MassiveCorpusEntry) => void;
  onResetMasteredCorpus?: () => void;
  onLogCorpusPractice: (
    skill: SkillCategory,
    hskLevel: HskLevel,
    durationMinutes: number,
    topicTitle: string,
    accuracyPercent: number,
    charactersPracticed: number
  ) => void;
}

interface ContextualExampleVariation {
  id: string;
  badge: string;
  title: string;
  hanzi: string;
  pinyin: string;
  english: string;
  note: string;
}

function buildRightPanelExampleVariations(entry: MassiveCorpusEntry): ContextualExampleVariation[] {
  return [
    {
      id: `${entry.id}-ex-1`,
      badge: 'Example 1 · Primary Context (核心例句)',
      title: `Standard Contextual Sentence for "${entry.hanzi}"`,
      hanzi: entry.sentenceHanzi,
      pinyin: entry.sentencePinyin,
      english: entry.sentenceEnglish,
      note: entry.grammarReference
    },
    {
      id: `${entry.id}-ex-2`,
      badge: 'Example 2 · Workplace & Daily Dialogue (职场与日常会话)',
      title: `Practical Spoken & Workplace Usage of "${entry.hanzi}"`,
      hanzi: `我们在工作和学习中经常讨论「${entry.hanzi}」，你也一起来练习吧。`,
      pinyin: `Wǒmen zài gōngzuò hé xuéxí zhōng jīngcháng tǎolùn "${entry.pinyin}", nǐ yě yìqǐ lái liànxí ba.`,
      english: `We frequently discuss "${entry.english}" in our work and studies; come practice together with us.`,
      note: '在…中 (zài...zhōng — in the process of) + 经常 (jīngcháng — frequently) + 吧 (suggestion particle)'
    },
    {
      id: `${entry.id}-ex-3`,
      badge: 'Example 3 · HSK Writing & Fluency Application (HSK 写作与表达)',
      title: `Writing & Fluency Sentence with "${entry.hanzi}"`,
      hanzi: `只要你每天坚持书写和朗读，就能完全掌握「${entry.hanzi}」的用法。`,
      pinyin: `Zhǐyào nǐ měitiān jiānchí shūxiě hé lǎngdú, jiù néng wánquán zhǎngwò "${entry.pinyin}" de yòngfǎ.`,
      english: `As long as you persist in writing and reading aloud every day, you can completely master the usage of "${entry.english}".`,
      note: '只要…就… (zhǐyào...jiù... — as long as... then...) conditional sentence frame'
    }
  ];
}

export const MassiveCorpusExplorer: React.FC<MassiveCorpusExplorerProps> = ({
  bookmarkedCorpusIds,
  onToggleBookmark,
  onResetMasteredCorpus,
  onLogCorpusPractice
}) => {
  const [hskFilter, setHskFilter] = useState<HskLevel | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [masteryFilter, setMasteryFilter] = useState<'all' | 'mastered' | 'unlearned'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(20);
  const [inspectedEntry, setInspectedEntry] = useState<MassiveCorpusEntry | null>(null);
  const [expandedRowAnimationId, setExpandedRowAnimationId] = useState<string | null>(null);
  const [activeExampleTabIdx, setActiveExampleTabIdx] = useState<number>(0);
  const [drillToast, setDrillToast] = useState<string | null>(null);

  const queryResult = queryMassiveMandarinCorpus({
    hskLevel: hskFilter,
    category: categoryFilter,
    searchQuery,
    page: currentPage,
    pageSize,
    masteryFilter,
    masteredIds: bookmarkedCorpusIds
  });

  const activeEntry = inspectedEntry || queryResult.entries[0] || null;
  const exampleVariations = activeEntry ? buildRightPanelExampleVariations(activeEntry) : [];
  const selectedRightExample = exampleVariations[activeExampleTabIdx] || exampleVariations[0];

  const handleToggleMasteryEntry = (entry: MassiveCorpusEntry) => {
    const currentlyMastered = bookmarkedCorpusIds.includes(entry.id);
    onToggleBookmark(entry.id, entry);

    if (!currentlyMastered) {
      speakMandarin(`${entry.hanzi}。${entry.sentenceHanzi}`, 0.84);
      onLogCorpusPractice(
        'reading',
        entry.hskLevel,
        5,
        `Corpus Drill #${entry.indexNumber}: ${entry.hanzi} (${entry.pinyin})`,
        96,
        entry.hanzi.length + entry.sentenceHanzi.length
      );
      setDrillToast(
        `Marked Mastered ✓ — Entry #${entry.indexNumber.toLocaleString()}: "${entry.hanzi}" (${entry.pinyin}). Click again anytime to reset status.`
      );
    } else {
      setDrillToast(
        `Reset to Unlearned — Entry #${entry.indexNumber.toLocaleString()}: "${entry.hanzi}" (${entry.pinyin}) has been unmarked for re-practice.`
      );
    }
    setTimeout(() => setDrillToast(null), 4000);
  };

  const handleResetAllMastered = () => {
    if (onResetMasteredCorpus) {
      onResetMasteredCorpus();
      setDrillToast('All vocabulary & sentence mastery statuses have been reset to default.');
      setTimeout(() => setDrillToast(null), 4000);
    }
  };

  return (
    <section aria-labelledby="massive-corpus-heading" className="space-y-6">
      {/* Corpus Overview & Search Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
              <span>Bilingual Lexicon, Live Writing Animation & Contextual Sentence Corpus</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num font-semibold text-red-700">
                {TOTAL_CORPUS_CAPACITY.toLocaleString()} Complete Vocabulary & Sentence Entries
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">
                {bookmarkedCorpusIds.length.toLocaleString()} Items Marked Mastered
              </span>
            </div>
            <h2 id="massive-corpus-heading" className="text-2xl font-bold text-slate-900 font-display">
              {TOTAL_CORPUS_CAPACITY.toLocaleString()}+ HSK 1–6 Vocabulary, Sentence & Writing Animation Bank (大型汉英词句与笔顺动画库)
            </h2>
          </div>

          {/* Search Input & Reset Mastery Button */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                aria-label="Search Hanzi, Pinyin, English meanings, or sentences"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search Hanzi, Pinyin (e.g. gongzuo, xuexi), or English..."
                className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-700 focus:bg-white"
              />
            </div>

            {onResetMasteredCorpus && (
              <button
                type="button"
                onClick={handleResetAllMastered}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5 text-red-700" />
                <span>Reset All Mastered Status</span>
              </button>
            )}
          </div>
        </div>

        {/* HSK Level, Domain Category (including Work & Professions), and Mastery Status Filters */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-600 mr-1">HSK Level:</span>
            {(['all', 1, 2, 3, 4, 5, 6] as const).map((lvl) => (
              <button
                key={String(lvl)}
                type="button"
                onClick={() => {
                  setHskFilter(lvl);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  hskFilter === lvl
                    ? 'bg-red-700 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {lvl === 'all' ? `All HSK (${TOTAL_CORPUS_CAPACITY.toLocaleString()})` : `HSK ${lvl}`}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="corpus-category-select" className="text-xs font-semibold text-slate-600">
              Domain Category:
            </label>
            <select
              id="corpus-category-select"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 py-1.5 text-xs font-medium bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
            >
              <option value="all">All Semantic Domains ({CORPUS_CATEGORIES.length} Categories)</option>
              {CORPUS_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <label htmlFor="corpus-mastery-select" className="text-xs font-semibold text-slate-600 ml-1">
              Status:
            </label>
            <select
              id="corpus-mastery-select"
              value={masteryFilter}
              onChange={(e) => {
                setMasteryFilter(e.target.value as 'all' | 'mastered' | 'unlearned');
                setCurrentPage(1);
              }}
              className="px-2.5 py-1.5 text-xs font-medium bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
            >
              <option value="all">All Entries</option>
              <option value="mastered">Mastered Only ({bookmarkedCorpusIds.length})</option>
              <option value="unlearned">Unlearned / To Practice</option>
            </select>

            <label htmlFor="corpus-pagesize-select" className="text-xs font-semibold text-slate-600 ml-1">
              Rows:
            </label>
            <select
              id="corpus-pagesize-select"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="px-2.5 py-1.5 text-xs font-mono-num bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
            >
              <option value={15}>15 / page</option>
              <option value={20}>20 / page</option>
              <option value={50}>50 / page</option>
              <option value={100}>100 / page</option>
            </select>
          </div>
        </div>

        {/* Quick 1-click Domain Filter Shortcut for Work & Professions */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[11px] font-semibold text-slate-500">Quick Domain Focus:</span>
          {[
            'all',
            'Work & Professions',
            'Career & Business',
            'Education & Study',
            'Language & Script',
            'Classical Idioms (成语)'
          ].map((quickCat) => (
            <button
              key={quickCat}
              type="button"
              onClick={() => {
                setCategoryFilter(quickCat);
                setCurrentPage(1);
              }}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors ${
                categoryFilter === quickCat
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {quickCat === 'all' ? 'All Domains' : quickCat === 'Work & Professions' ? 'Work & Professions (工作与职业)' : quickCat}
            </button>
          ))}
        </div>

        {drillToast && (
          <div
            role="status"
            className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-medium flex items-center justify-between"
          >
            <span>{drillToast}</span>
          </div>
        )}
      </div>

      {/* Main Split: High-Density Corpus Table with Inline Writing Animation (Left 7 cols) + Right Side Examples & Live Writing Animation Studio (Right 5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 Cols: Paginated 40,200-Entry Table with Inline Writing Animation & Audio */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs text-slate-600 font-mono-num">
              Showing <strong className="text-slate-900">{queryResult.entries.length}</strong> of{' '}
              <strong className="text-slate-900">{queryResult.totalMatching.toLocaleString()}</strong> matching entries
              (Page {queryResult.page} of {queryResult.totalPages.toLocaleString()})
            </div>

            {/* Pagination Controls */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentPage(1)}
                disabled={queryResult.page <= 1}
                className="px-2.5 py-1 text-xs font-medium bg-white border border-slate-300 rounded hover:bg-slate-50 disabled:opacity-40"
              >
                First
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={queryResult.page <= 1}
                aria-label="Previous corpus page"
                className="p-1 bg-white border border-slate-300 rounded hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2.5 py-1 text-xs font-mono-num font-semibold text-slate-800">
                {queryResult.page.toLocaleString()} / {queryResult.totalPages.toLocaleString()}
              </span>
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(queryResult.totalPages, p + 1))}
                disabled={queryResult.page >= queryResult.totalPages}
                aria-label="Next corpus page"
                className="p-1 bg-white border border-slate-300 rounded hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage(queryResult.totalPages)}
                disabled={queryResult.page >= queryResult.totalPages}
                className="px-2.5 py-1 text-xs font-medium bg-white border border-slate-300 rounded hover:bg-slate-50 disabled:opacity-40"
              >
                Last ({queryResult.totalPages.toLocaleString()})
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-200 text-[11px] font-semibold text-slate-600">
                  <th className="py-2.5 px-3">#ID</th>
                  <th className="py-2.5 px-3">Hanzi & Pinyin (词汇)</th>
                  <th className="py-2.5 px-3">English & Domain</th>
                  <th className="py-2.5 px-3">Contextual Example Sentence (完整例句)</th>
                  <th className="py-2.5 px-3 text-right">Audio, Writing Animation & Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {queryResult.entries.map((entry) => {
                  const isMastered = bookmarkedCorpusIds.includes(entry.id);
                  const isInspected = activeEntry?.id === entry.id;
                  const isInlineAnimOpen = expandedRowAnimationId === entry.id;

                  return (
                    <React.Fragment key={entry.id}>
                      <tr
                        onClick={() => {
                          setInspectedEntry(entry);
                          setActiveExampleTabIdx(0);
                        }}
                        className={`cursor-pointer transition-colors ${
                          isInspected
                            ? 'bg-red-50/60'
                            : isMastered
                            ? 'bg-emerald-50/30 hover:bg-emerald-50/60'
                            : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="py-3 px-3 font-mono-num text-slate-500 whitespace-nowrap align-top">
                          #{entry.indexNumber.toLocaleString()}
                          <div className="text-[10px] text-red-700 font-semibold">
                            HSK {entry.hskLevel}
                          </div>
                        </td>

                        <td className="py-3 px-3 align-top">
                          <div className="text-base font-bold font-hanzi text-slate-900">
                            {entry.hanzi}
                          </div>
                          <div className="text-xs font-mono-num text-red-700 font-medium">
                            {entry.pinyin}
                          </div>
                        </td>

                        <td className="py-3 px-3 align-top max-w-[165px]">
                          <div className="font-semibold text-slate-900">{entry.english}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {entry.category} · {entry.tonePattern}
                          </div>
                        </td>

                        <td className="py-3 px-3 align-top max-w-[260px]">
                          <div className="font-hanzi text-sm font-medium text-slate-900">
                            {entry.sentenceHanzi}
                          </div>
                          <div className="text-[11px] font-mono-num text-slate-500 mt-0.5">
                            {entry.sentencePinyin}
                          </div>
                          <div className="text-[11px] text-slate-600 mt-0.5">
                            {entry.sentenceEnglish}
                          </div>
                        </td>

                        <td className="py-3 px-3 text-right align-top whitespace-nowrap">
                          <div className="flex flex-col items-end gap-1.5">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  speakMandarin(entry.hanzi, 0.82);
                                }}
                                aria-label={`Play word audio for ${entry.hanzi}`}
                                title="Listen to Word Pronunciation"
                                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-700 hover:text-red-700 bg-white border border-slate-200 rounded-md"
                              >
                                <Volume2 className="w-3 h-3 text-red-700" />
                                <span>Word</span>
                              </button>

                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  speakMandarin(entry.sentenceHanzi, 0.84);
                                }}
                                aria-label={`Play sentence audio for ${entry.hanzi}`}
                                title="Listen to Example Sentence Pronunciation"
                                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-700 hover:text-red-700 bg-white border border-slate-200 rounded-md"
                              >
                                <Volume2 className="w-3 h-3 text-red-700" />
                                <span>Sentence</span>
                              </button>
                            </div>

                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setInspectedEntry(entry);
                                  setExpandedRowAnimationId((prev) =>
                                    prev === entry.id ? null : entry.id
                                  );
                                }}
                                className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md border transition-colors ${
                                  isInlineAnimOpen
                                    ? 'bg-red-700 text-white border-red-700'
                                    : 'bg-slate-100 text-slate-800 border-slate-300 hover:bg-slate-200'
                                }`}
                              >
                                <PenTool className="w-3 h-3" />
                                <span>{isInlineAnimOpen ? 'Hide Writing' : 'Animate Writing'}</span>
                              </button>

                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleToggleMasteryEntry(entry);
                                }}
                                title={isMastered ? 'Click to unmark / reset to unlearned' : 'Click to mark as mastered'}
                                className={`px-2 py-1 text-[11px] font-semibold rounded-md transition-colors ${
                                  isMastered
                                    ? 'bg-emerald-700 hover:bg-amber-700 text-white'
                                    : 'bg-slate-900 text-white hover:bg-red-700'
                                }`}
                              >
                                {isMastered ? 'Mastered ✓ (Reset)' : 'Mark Mastered'}
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>

                      {/* Inline Row Writing Animation Drawer so EVERY row in the table has direct writing animation */}
                      {isInlineAnimOpen && (
                        <tr className="bg-slate-50/90">
                          <td colSpan={5} className="p-4 border-b border-slate-200">
                            <SentenceWritingIllustrator
                              sentenceHanzi={`${entry.hanzi} — ${entry.sentenceHanzi}`}
                              sentencePinyin={`${entry.pinyin} · ${entry.sentencePinyin}`}
                              sentenceEnglish={`${entry.english} — ${entry.sentenceEnglish}`}
                              titleLabel={`Inline 4-Skill Writing Animation for #${entry.indexNumber.toLocaleString()} "${entry.hanzi}" & Sentence (逐字书写动画与发音)`}
                              autoPlayInitial={true}
                            />
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right 5 Cols: Contextual Examples + Live Writing Animation + Complete Pronunciation Studio */}
        <div className="lg:col-span-5 space-y-6">
          {activeEntry && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              {/* Top Header: Word Identity & Complete Audio Pronunciation Buttons */}
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200">
                <div>
                  <span className="text-xs font-mono-num text-slate-500">
                    Right-Side Example & Writing Studio · Entry #{activeEntry.indexNumber.toLocaleString()} · HSK {activeEntry.hskLevel} · {activeEntry.category}
                  </span>
                  <h3 className="text-3xl font-bold font-hanzi text-slate-900 mt-1">
                    {activeEntry.hanzi}
                  </h3>
                  <p className="text-sm font-mono-num font-semibold text-red-700 mt-0.5">
                    {activeEntry.pinyin} — <span className="text-slate-800">{activeEntry.english}</span>
                  </p>
                </div>

                <div className="flex flex-col items-end gap-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => speakMandarin(activeEntry.hanzi, 0.84)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Pronounce Word</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => speakMandarin(activeEntry.hanzi, 0.6)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-red-700" />
                      <span>Slow (0.6x)</span>
                    </button>
                  </div>
                  {bookmarkedCorpusIds.includes(activeEntry.id) && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Status: Mastered</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Section 1: Live Animated Writing for the Vocabulary Word Itself */}
              <SentenceWritingIllustrator
                sentenceHanzi={activeEntry.hanzi}
                sentencePinyin={activeEntry.pinyin}
                sentenceEnglish={`Vocabulary Meaning: ${activeEntry.english} (${activeEntry.partOfSpeech} · ${activeEntry.tonePattern})`}
                titleLabel={`1. Vocabulary Word Writing Animation: "${activeEntry.hanzi}" (词汇书写笔顺动画)`}
                autoPlayInitial={true}
                compactMode={true}
              />

              {/* Section 2: Right-Side Contextual Example Sentences with Live Writing Animation & Audio */}
              <div className="space-y-3 pt-2 border-t border-slate-200">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                    <Sparkles className="w-3.5 h-3.5 text-red-700" />
                    <span>2. Contextual Examples with Writing Animation & Audio (右侧语境例句与书写动画)</span>
                  </div>
                  <span className="text-[11px] text-slate-500">
                    3 Contextual Examples for &ldquo;{activeEntry.hanzi}&rdquo;
                  </span>
                </div>

                {/* Example Selector Tabs (Example 1, Example 2, Example 3) */}
                <div className="grid grid-cols-3 gap-1.5">
                  {exampleVariations.map((ex, idx) => {
                    const isSelectedEx = idx === activeExampleTabIdx;
                    return (
                      <button
                        key={ex.id}
                        type="button"
                        onClick={() => setActiveExampleTabIdx(idx)}
                        className={`px-2.5 py-2 rounded-lg text-left border transition-all ${
                          isSelectedEx
                            ? 'bg-red-700 text-white border-red-700 shadow-xs'
                            : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <div className="text-[11px] font-bold truncate">
                          Example #{idx + 1}
                        </div>
                        <div
                          className={`text-[10px] truncate ${
                            isSelectedEx ? 'text-red-100' : 'text-slate-500'
                          }`}
                        >
                          {idx === 0 ? 'Core Sentence' : idx === 1 ? 'Work & Daily' : 'HSK Fluency'}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Right-Side Example Sentence Card + Full Audio Suite */}
                {selectedRightExample && (
                  <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-amber-950">
                        {selectedRightExample.badge}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => speakMandarin(selectedRightExample.hanzi, 0.84)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-md transition-colors"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Listen Sentence (0.85x)</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => speakMandarin(selectedRightExample.hanzi, 0.62)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-slate-800 bg-white border border-amber-300 hover:bg-amber-100/50 rounded-md transition-colors"
                        >
                          <Volume2 className="w-3.5 h-3.5 text-red-700" />
                          <span>Listen Slow (0.6x)</span>
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <p className="text-base font-hanzi font-bold text-slate-900 leading-relaxed">
                        {selectedRightExample.hanzi}
                      </p>
                      <p className="text-xs font-mono-num text-red-700 font-medium">
                        {selectedRightExample.pinyin}
                      </p>
                      <p className="text-xs text-slate-800">{selectedRightExample.english}</p>
                      <p className="text-[11px] text-slate-600 pt-1.5 border-t border-amber-200/80">
                        <strong>Grammar & Pattern:</strong> {selectedRightExample.note}
                      </p>
                    </div>

                    {/* Live Animated Writing Studio for the Selected Right-Side Example Sentence */}
                    <SentenceWritingIllustrator
                      sentenceHanzi={selectedRightExample.hanzi}
                      sentencePinyin={selectedRightExample.pinyin}
                      sentenceEnglish={selectedRightExample.english}
                      titleLabel={`Live Synchronized Writing Animation for Example #${activeExampleTabIdx + 1} (例句逐字同步书写动画与发音)`}
                      autoPlayInitial={true}
                    />
                  </div>
                )}

                {/* Quick Overview of All 3 Contextual Examples with Instant Audio & Animation Switch */}
                <div className="space-y-2 pt-1">
                  <span className="text-[11px] font-semibold text-slate-500 block">
                    All Contextual Examples for &ldquo;{activeEntry.hanzi}&rdquo; (Click any example to load its writing animation & audio):
                  </span>
                  {exampleVariations.map((ex, idx) => (
                    <div
                      key={ex.id}
                      onClick={() => setActiveExampleTabIdx(idx)}
                      className={`p-3 rounded-lg border cursor-pointer transition-colors flex items-start justify-between gap-2 ${
                        idx === activeExampleTabIdx
                          ? 'bg-red-50/50 border-red-300'
                          : 'bg-slate-50 border-slate-200 hover:bg-white'
                      }`}
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="text-[11px] font-bold text-red-700">{ex.badge}</div>
                        <div className="text-xs font-bold font-hanzi text-slate-900">{ex.hanzi}</div>
                        <div className="text-[11px] font-mono-num text-slate-500">{ex.pinyin}</div>
                        <div className="text-[11px] text-slate-700">{ex.english}</div>
                      </div>
                      <div className="flex flex-col gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            speakMandarin(ex.hanzi, 0.84);
                          }}
                          className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-semibold text-white bg-red-700 hover:bg-red-800 rounded"
                        >
                          <Volume2 className="w-3 h-3" />
                          <span>Audio</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveExampleTabIdx(idx);
                          }}
                          className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded"
                        >
                          <PenTool className="w-3 h-3 text-red-700" />
                          <span>Animate</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleToggleMasteryEntry(activeEntry)}
                  className={`flex-1 py-2.5 px-4 text-xs font-semibold rounded-lg transition-colors ${
                    bookmarkedCorpusIds.includes(activeEntry.id)
                      ? 'bg-amber-700 hover:bg-amber-800 text-white'
                      : 'bg-slate-900 hover:bg-red-700 text-white'
                  }`}
                >
                  {bookmarkedCorpusIds.includes(activeEntry.id)
                    ? 'Unmark / Reset Entry to Unlearned Status (重置为未掌握)'
                    : 'Mark Entry as Mastered ✓ & Log Practice (标记已掌握)'}
                </button>
              </div>
            </div>
          )}

          {/* Authoritative Academic References & Bibliography Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div>
              <span className="text-xs font-medium text-slate-500">
                Authoritative References & Bibliography (权威参考书目)
              </span>
              <h3 className="text-base font-bold text-slate-900 mt-0.5">
                Standard Mandarin Sources & Lexicons
              </h3>
            </div>

            <div className="space-y-3">
              {ACADEMIC_REFERENCES.map((ref) => (
                <div key={ref.id} className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                  <div className="text-xs font-bold text-slate-900">
                    {ref.titleEn}
                  </div>
                  <div className="text-xs font-hanzi font-semibold text-red-700">
                    {ref.titleZh} ({ref.pinyin})
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {ref.publisherOrStandard} · {ref.levelScope}
                  </div>
                  <p className="text-[11px] text-slate-700 pt-1">
                    <strong>Focus:</strong> {ref.keyFocus}
                  </p>
                  <p className="text-[11px] text-emerald-800">
                    <strong>Study Note:</strong> {ref.studyTipForAgun}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
