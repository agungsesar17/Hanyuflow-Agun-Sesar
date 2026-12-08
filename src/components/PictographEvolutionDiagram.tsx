import React, { useState } from 'react';
import { HANZI_STROKE_CHARACTERS, HanziCharacterData } from '../data/mandarinData';
import { HANZI_OUTLINE_SVG_TRANSFORM } from '../data/hanziStrokeEngine';
import { speakMandarin } from '../utils/speechUtils';

interface PictographOriginSpec {
  char: string;
  pinyin: string;
  english: string;
  oracleDesc: string;
  // Clean SVG paths in 0..100 viewBox for authentic Oracle Bone (甲骨文) & Small Seal (小篆) shapes
  oracleBonePaths: string[];
  sealScriptPaths: string[];
}

const PICTOGRAPH_ORIGINS: PictographOriginSpec[] = [
  {
    char: '山',
    pinyin: 'shān',
    english: 'Mountain',
    oracleDesc: 'Three jagged mountain summits rising from a valley floor',
    oracleBonePaths: ['M 18 78 L 28 32 L 42 74 L 50 16 L 60 74 L 74 30 L 84 78 Z'],
    sealScriptPaths: [
      'M 50 18 L 50 76',
      'M 22 38 C 22 72 24 76 50 76 C 76 76 78 72 78 38'
    ]
  },
  {
    char: '水',
    pinyin: 'shuǐ',
    english: 'Water',
    oracleDesc: 'Central winding river current flanked by four splashing droplets',
    oracleBonePaths: [
      'M 50 14 Q 40 36 52 54 Q 60 70 48 86',
      'M 24 28 Q 30 38 22 48',
      'M 22 60 Q 30 68 24 78',
      'M 76 26 Q 68 36 78 46',
      'M 76 58 Q 68 68 74 78'
    ],
    sealScriptPaths: [
      'M 50 16 Q 45 50 50 86',
      'M 22 26 Q 36 42 20 76',
      'M 78 26 Q 64 42 80 76'
    ]
  },
  {
    char: '日',
    pinyin: 'rì',
    english: 'Sun / Day',
    oracleDesc: 'Solar disc circle with a central brilliance core',
    oracleBonePaths: [
      'M 50 20 A 30 30 0 1 0 50 80 A 30 30 0 1 0 50 20',
      'M 47 50 A 3 3 0 1 0 53 50 A 3 3 0 1 0 47 50'
    ],
    sealScriptPaths: [
      'M 26 50 C 26 22 32 18 50 18 C 68 18 74 22 74 50 C 74 78 68 82 50 82 C 32 82 26 78 26 50',
      'M 32 50 L 68 50'
    ]
  },
  {
    char: '月',
    pinyin: 'yuè',
    english: 'Moon / Month',
    oracleDesc: 'Crescent lunar horn with inner nocturnal cloud line',
    oracleBonePaths: [
      'M 64 16 C 32 22 28 76 62 84 C 46 66 46 34 64 16',
      'M 46 44 L 56 48'
    ],
    sealScriptPaths: [
      'M 32 18 L 32 60 Q 30 78 20 86',
      'M 32 18 C 66 18 70 26 70 84',
      'M 36 42 L 66 42',
      'M 36 58 L 66 58'
    ]
  },
  {
    char: '火',
    pinyin: 'huǒ',
    english: 'Fire / Flame',
    oracleDesc: 'Three leaping tongues of flame rising from a hearth',
    oracleBonePaths: [
      'M 18 78 Q 22 46 34 40 Q 42 54 50 16 Q 60 54 68 38 Q 78 50 82 78',
      'M 28 76 Q 50 56 72 76'
    ],
    sealScriptPaths: [
      'M 50 16 Q 44 58 20 84',
      'M 50 48 Q 66 68 82 84',
      'M 24 38 L 34 50',
      'M 76 34 L 64 48'
    ]
  },
  {
    char: '木',
    pinyin: 'mù',
    english: 'Tree / Wood',
    oracleDesc: 'Trunk with upward branches and deep spreading roots',
    oracleBonePaths: [
      'M 50 16 L 50 84',
      'M 22 24 Q 36 38 50 38 Q 64 38 78 24',
      'M 20 82 Q 36 68 50 64 Q 64 68 80 82'
    ],
    sealScriptPaths: [
      'M 50 14 L 50 86',
      'M 20 34 Q 50 44 80 34',
      'M 50 54 Q 34 68 20 82',
      'M 50 54 Q 66 68 80 82'
    ]
  },
  {
    char: '人',
    pinyin: 'rén',
    english: 'Person',
    oracleDesc: 'Side-profile figure walking upright with outstretched arm',
    oracleBonePaths: [
      'M 52 16 Q 46 48 24 84',
      'M 42 44 Q 62 56 74 84'
    ],
    sealScriptPaths: [
      'M 54 16 Q 44 54 22 86',
      'M 46 46 Q 62 66 78 86'
    ]
  },
  {
    char: '口',
    pinyin: 'kǒu',
    english: 'Mouth',
    oracleDesc: 'Upturned smiling open lips carved into oracle bone',
    oracleBonePaths: [
      'M 22 36 Q 50 44 78 36 Q 74 74 50 74 Q 26 74 22 36'
    ],
    sealScriptPaths: [
      'M 24 28 L 76 28 Q 76 74 50 74 Q 24 74 24 28'
    ]
  }
];

interface PictographEvolutionDiagramProps {
  activeChar?: string;
  onSelectPictograph?: (charData: HanziCharacterData) => void;
}

export const PictographEvolutionDiagram: React.FC<PictographEvolutionDiagramProps> = ({
  activeChar,
  onSelectPictograph
}) => {
  const [localChar, setLocalChar] = useState<string>('山');
  const effectiveChar = activeChar ?? localChar;
  const selectedOrigin =
    PICTOGRAPH_ORIGINS.find((p) => p.char === effectiveChar) || PICTOGRAPH_ORIGINS[0];
  const modernGuide =
    HANZI_STROKE_CHARACTERS.find((c) => c.char === selectedOrigin.char) ||
    HANZI_STROKE_CHARACTERS[0];

  return (
    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-mono-num text-red-700 font-semibold block">
            Historically Accurate Pictographic Evolution (象形字演变图谱)
          </span>
          <h4 className="text-xs font-bold text-slate-900">
            Oracle Bone (甲骨文) → Seal Script (小篆) → Modern Kaiti Vector (楷书)
          </h4>
        </div>
        <span className="text-[11px] text-slate-500">
          {onSelectPictograph ? 'Click any pictograph to load into canvas' : 'Click any pictograph to inspect & listen'}
        </span>
      </div>

      {/* 8-Pictograph Quick Selector Strip */}
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
        {PICTOGRAPH_ORIGINS.map((pic) => {
          const isCurr = pic.char === selectedOrigin.char;
          return (
            <button
              key={pic.char}
              type="button"
              onClick={() => {
                setLocalChar(pic.char);
                speakMandarin(pic.char, 0.8);
                const target = HANZI_STROKE_CHARACTERS.find((c) => c.char === pic.char);
                if (target && onSelectPictograph) {
                  onSelectPictograph(target);
                }
              }}
              className={`px-1.5 py-1.5 rounded-lg border text-center transition-all ${
                isCurr
                  ? 'bg-red-700 text-white border-red-700 shadow-xs'
                  : 'bg-white text-slate-900 border-slate-200 hover:border-red-400'
              }`}
            >
              <span
                className={`block text-[10px] font-mono-num font-bold leading-none ${
                  isCurr ? 'text-amber-200' : 'text-red-700'
                }`}
              >
                {pic.pinyin}
              </span>
              <span className="block text-base font-bold font-hanzi leading-tight mt-0.5">
                {pic.char}
              </span>
            </button>
          );
        })}
      </div>

      {/* 3-Stage Visual Evolution Strip for Active Pictograph */}
      <div className="grid grid-cols-3 gap-2.5 bg-white p-3 rounded-lg border border-slate-200">
        {/* Stage 1: Oracle Bone Script */}
        <div className="flex flex-col items-center text-center space-y-1.5">
          <div className="w-20 h-20 rounded-lg bg-[#FFFDF9] border border-amber-300 flex items-center justify-center p-2">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              {selectedOrigin.oracleBonePaths.map((d, i) => (
                <path
                  key={i}
                  d={d}
                  fill="none"
                  stroke="#78350F"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ))}
            </svg>
          </div>
          <div className="text-[10px] font-bold text-slate-900">1. Oracle Bone</div>
          <div className="text-[9px] text-slate-500 font-hanzi">甲骨文 · ~1200 BCE</div>
        </div>

        {/* Stage 2: Small Seal Script */}
        <div className="flex flex-col items-center text-center space-y-1.5">
          <div className="w-20 h-20 rounded-lg bg-[#FFFDF9] border border-slate-300 flex items-center justify-center p-2">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              {selectedOrigin.sealScriptPaths.map((d, i) => (
                <path
                  key={i}
                  d={d}
                  fill="none"
                  stroke="#1E293B"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ))}
            </svg>
          </div>
          <div className="text-[10px] font-bold text-slate-900">2. Small Seal</div>
          <div className="text-[9px] text-slate-500 font-hanzi">小篆 · ~200 BCE</div>
        </div>

        {/* Stage 3: Modern Regular Script (Authentic MakeMeAHanzi Kaiti Vector) */}
        <div className="flex flex-col items-center text-center space-y-1.5">
          <div className="w-20 h-20 rounded-lg bg-[#FFFDF9] border-2 border-red-700/80 flex items-center justify-center">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              <line x1="0" y1="50" x2="100" y2="50" stroke="#FECACA" strokeWidth="0.9" strokeDasharray="2,2" />
              <line x1="50" y1="0" x2="50" y2="100" stroke="#FECACA" strokeWidth="0.9" strokeDasharray="2,2" />
              <g transform={HANZI_OUTLINE_SVG_TRANSFORM}>
                {modernGuide.strokes.map((st) => (
                  <path key={st.id} d={st.outlinePath} fill="#0F172A" />
                ))}
              </g>
            </svg>
          </div>
          <div className="text-[10px] font-bold text-red-700">
            3. Modern ({selectedOrigin.char} · {selectedOrigin.pinyin})
          </div>
          <div className="text-[9px] text-slate-500 font-hanzi">
            楷书 · {modernGuide.strokeCount} Strokes
          </div>
        </div>
      </div>

      <p className="text-[11px] text-slate-600 leading-relaxed">
        <strong className="text-slate-900">
          {selectedOrigin.char} ({selectedOrigin.pinyin} — {selectedOrigin.english}):
        </strong>{' '}
        {selectedOrigin.oracleDesc}. Clicking any icon above synchronizes both the Tianzige stroke studio and animated example.
      </p>
    </div>
  );
};
