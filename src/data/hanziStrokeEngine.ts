import rawVectorDb from './hanziStrokeVectorDb.json';
import { StrokePath } from './mandarinData';

export interface RawCharVectorRecord {
  s: string[];
  m: number[][][];
}

const VECTOR_DB = rawVectorDb as Record<string, RawCharVectorRecord>;

// Transform string to map MakeMeAHanzi 1024x1024 coordinates (Y from -124 to 900) into 0..100 Tianzige viewBox
export const HANZI_OUTLINE_SVG_TRANSFORM = 'scale(0.09765625, -0.09765625) translate(0, -900)';

/**
 * Normalizes a MakeMeAHanzi median point [x1024, y1024] into [x100, y100] Tianzige coordinates.
 */
export function normalizeMedianPoint(pt: number[]): [number, number] {
  const x = Number(((pt[0] / 1024) * 100).toFixed(1));
  const y = Number((((900 - pt[1]) / 1024) * 100).toFixed(1));
  return [
    Math.max(2, Math.min(98, x)),
    Math.max(2, Math.min(98, y))
  ];
}

/**
 * Computes the total Euclidean polyline length of a normalized 0..100 median trajectory.
 */
export function computePolylineLength(pts: [number, number][]): number {
  if (pts.length < 2) return 20;
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const dx = pts[i][0] - pts[i - 1][0];
    const dy = pts[i][1] - pts[i - 1][1];
    total += Math.hypot(dx, dy);
  }
  return Math.max(12, Number(total.toFixed(1)));
}

/**
 * Geometrically classifies a Chinese calligraphy stroke from its real normalized median points [0..100].
 * Returns the authentic calligraphy stroke name (汉字笔画名称 + Pinyin + English) and writing rule.
 */
export function classifyCalligraphyStroke(
  pts: [number, number][],
  strokeIdx: number,
  totalStrokes: number
): { name: string; rule: string } {
  if (pts.length === 0) {
    return {
      name: 'Héng (横 — Horizontal Stroke)',
      rule: 'Draw cleanly from left to right across the Tianzige grid.'
    };
  }

  const start = pts[0];
  const end = pts[pts.length - 1];
  const totalDx = end[0] - start[0];
  const totalDy = end[1] - start[1];
  const polyLen = computePolylineLength(pts);
  const directDist = Math.hypot(totalDx, totalDy);

  // Detect if the stroke has an internal corner turn / pivot or terminal hook
  // by measuring maximum perpendicular deviation or segment angle changes.
  let maxCornerIdx = -1;
  let maxDeviation = 0;
  if (pts.length >= 3) {
    for (let i = 1; i < pts.length - 1; i++) {
      // Distance from pts[i] to line (start -> end)
      const num = Math.abs(
        totalDy * pts[i][0] - totalDx * pts[i][1] + end[0] * start[1] - end[1] * start[0]
      );
      const dev = directDist > 1 ? num / directDist : 0;
      if (dev > maxDeviation) {
        maxDeviation = dev;
        maxCornerIdx = i;
      }
    }
  }

  // Check final tail segment for a short hook (钩 gōu / 提 tí)
  const preEnd = pts[Math.max(0, pts.length - 2)];
  const tailDx = end[0] - preEnd[0];
  const tailDy = end[1] - preEnd[1];
  const tailLen = Math.hypot(tailDx, tailDy);

  // Case 1: Compound / Turning Strokes (折笔 / 钩笔) when deviation or path-to-chord ratio indicates a corner or hook
  if (pts.length >= 3 && (maxDeviation > 6.5 || polyLen > directDist * 1.22)) {
    const pivot = maxCornerIdx > 0 ? pts[maxCornerIdx] : pts[Math.floor(pts.length / 2)];
    const dx1 = pivot[0] - start[0];
    const dy1 = pivot[1] - start[1];
    const dx2 = end[0] - pivot[0];
    const dy2 = end[1] - pivot[1];

    // Starts Horizontal (left -> right)
    if (dx1 > 5 && Math.abs(dy1) < dx1 * 0.65) {
      // Short downward-left hook at end of horizontal roof -> 横钩 (Hénggōu)
      if (Math.hypot(dx2, dy2) < 16 && dx2 < 0 && dy2 > 0) {
        return {
          name: 'Hénggōu (横钩 — Horizontal with Roof Hook)',
          rule: `Stroke ${strokeIdx + 1}/${totalStrokes}: Draw horizontally left-to-right from (${Math.round(start[0])},${Math.round(start[1])}), pause at the right corner, and flick a short inward hook.`
        };
      }
      // Turns down-left -> 横撇 (Héngpiě)
      if (dy2 > 6 && dx2 < -5) {
        return {
          name: 'Héngpiě (横撇 — Horizontal Turn Left Sweep)',
          rule: `Stroke ${strokeIdx + 1}/${totalStrokes}: Draw horizontally to the right, pivot sharply at (${Math.round(pivot[0])},${Math.round(pivot[1])}), and sweep down-left.`
        };
      }
      // Turns down and then curves right with upward hook -> 横折弯钩 (Héngzhéwāngōu)
      if (dy2 > 8 && tailDy < -2 && tailDx > -2 && end[0] > pivot[0] + 4) {
        return {
          name: 'Héngzhéwāngōu (横折弯钩 — Horizontal Turn Curved Hook)',
          rule: `Stroke ${strokeIdx + 1}/${totalStrokes}: Draw right, pivot downward, curve smoothly to the right base, and flick upward at the tip.`
        };
      }
      // Turns down vertically with a leftward hook at the bottom -> 横折钩 (Héngzhégōu)
      if (dy2 > 8 && tailLen < 18 && (tailDx < -1.5 || tailDy < -1)) {
        return {
          name: 'Héngzhégōu (横折钩 — Horizontal Turn Vertical with Hook)',
          rule: `Stroke ${strokeIdx + 1}/${totalStrokes}: Draw across the top edge, pivot at (${Math.round(pivot[0])},${Math.round(pivot[1])}) to descend vertically, and finish with an inward left hook.`
        };
      }
      // Standard Horizontal Turn Vertical -> 横折 (Héngzhé)
      if (dy2 > 6) {
        return {
          name: 'Héngzhé (横折 — Horizontal Turn Vertical)',
          rule: `Stroke ${strokeIdx + 1}/${totalStrokes}: Draw left-to-right across the top, pause firmly at the corner (${Math.round(pivot[0])},${Math.round(pivot[1])}), and descend straight down.`
        };
      }
    }

    // Starts Vertical (top -> bottom)
    if (dy1 > 7 && Math.abs(dx1) < dy1 * 0.55) {
      // Vertical spine ending in a short leftward/upward hook -> 竖钩 (Shùgōu)
      if (tailLen < 18 && tailDx < -1.5 && Math.abs(end[0] - start[0]) < 16) {
        return {
          name: 'Shùgōu (竖钩 — Vertical Spine with Left Hook)',
          rule: `Stroke ${strokeIdx + 1}/${totalStrokes}: Draw straight down the vertical axis from (${Math.round(start[0])},${Math.round(start[1])}) and flick a crisp leftward hook at the bottom.`
        };
      }
      // Vertical ending with an upward-right flick -> 竖提 (Shùtí)
      if (tailLen < 22 && tailDx > 2 && tailDy < -1) {
        return {
          name: 'Shùtí (竖提 — Vertical with Upward-Right Flick)',
          rule: `Stroke ${strokeIdx + 1}/${totalStrokes}: Descend vertically from top to bottom, pause at the base, and flick sharply upward and to the right.`
        };
      }
      // Vertical curving right along the base and hooking up -> 竖弯钩 (Shùwāngōu)
      if (dx2 > 8 && Math.abs(dy2) < dx2 * 0.75 && tailDy < -1.5) {
        return {
          name: 'Shùwāngōu (竖弯钩 — Vertical Curved Base with Upward Hook)',
          rule: `Stroke ${strokeIdx + 1}/${totalStrokes}: Descend vertically, round the lower-left bend smoothly to the right, and flick straight upward at (${Math.round(end[0])},${Math.round(end[1])}).`
        };
      }
      // Vertical turning right horizontally -> 竖折 (Shùzhé)
      if (dx2 > 7 && Math.abs(dy2) < dx2 * 0.65) {
        return {
          name: 'Shùzhé (竖折 — Vertical Turn Horizontal)',
          rule: `Stroke ${strokeIdx + 1}/${totalStrokes}: Draw downward on the left, pivot cleanly at (${Math.round(pivot[0])},${Math.round(pivot[1])}), and extend horizontally to the right.`
        };
      }
    }

    // Starts Left-Falling (Piě) then turns right (Diǎn / Héng) -> 撇点 (Piědiǎn) or 撇折 (Piězhé)
    if (dx1 < -3 && dy1 > 4 && dx2 > 4) {
      if (dy2 > 2) {
        return {
          name: 'Piědiǎn (撇点 — Left Sweep Turn Right Press)',
          rule: `Stroke ${strokeIdx + 1}/${totalStrokes}: Sweep down-left to (${Math.round(pivot[0])},${Math.round(pivot[1])}), pivot smoothly, and press down-right.`
        };
      }
      return {
        name: 'Piězhé (撇折 — Left Sweep Turn Horizontal)',
        rule: `Stroke ${strokeIdx + 1}/${totalStrokes}: Sweep down-left, pivot sharply at (${Math.round(pivot[0])},${Math.round(pivot[1])}), and draw horizontally to the right.`
      };
    }

    // Slanting or Reclining Hook -> 斜钩 (Xiégōu) / 卧钩 (Wògōu) / 弯钩 (Wāngōu)
    if (dx1 >= 0 && dy1 > 6 && tailDy < -1.5) {
      if (totalDx > totalDy * 0.85) {
        return {
          name: 'Wògōu (卧钩 — Reclining Cradle Hook)',
          rule: `Stroke ${strokeIdx + 1}/${totalStrokes}: Curve downward and across the base like a crescent cradle, then flick the hook inward.`
        };
      }
      if (totalDx > 10) {
        return {
          name: 'Xiégōu (斜钩 — Slanting Halberd Hook)',
          rule: `Stroke ${strokeIdx + 1}/${totalStrokes}: Sweep in a long diagonal arc from upper-center to lower-right and flick the tip straight up.`
        };
      }
      return {
        name: 'Wāngōu (弯钩 — Curved Spine Hook)',
        rule: `Stroke ${strokeIdx + 1}/${totalStrokes}: Curve gently along the central spine from top to bottom and finish with a leftward hook.`
      };
    }
  }

  // Case 2: Fundamental Single-Direction Strokes (基本笔画: 点、横、竖、撇、捺、提)
  if (polyLen < 17 && totalDy >= -1) {
    return {
      name: 'Diǎn (点 — Calligraphy Dot)',
      rule: `Stroke ${strokeIdx + 1}/${totalStrokes}: Touch down at (${Math.round(start[0])},${Math.round(start[1])}) and press firmly toward (${Math.round(end[0])},${Math.round(end[1])}).`
    };
  }

  // Rising stroke (lower-left -> upper-right)
  if (totalDy < -4 && totalDx > Math.abs(totalDy) * 0.5) {
    return {
      name: 'Tí (提 — Rising Upward Stroke)',
      rule: `Stroke ${strokeIdx + 1}/${totalStrokes}: Start at lower-left (${Math.round(start[0])},${Math.round(start[1])}) and flick briskly upward-right to (${Math.round(end[0])},${Math.round(end[1])}).`
    };
  }

  // Horizontal stroke (left -> right)
  if (totalDx > 4 && Math.abs(totalDy) <= totalDx * 0.42) {
    return {
      name: 'Héng (横 — Horizontal Beam)',
      rule: `Stroke ${strokeIdx + 1}/${totalStrokes}: Rule — Left to Right (从左到右). Draw a firm horizontal stroke from (${Math.round(start[0])},${Math.round(start[1])}) to (${Math.round(end[0])},${Math.round(end[1])}).`
    };
  }

  // Vertical stroke (top -> bottom)
  if (totalDy > 5 && Math.abs(totalDx) <= totalDy * 0.35) {
    return {
      name: 'Shù (竖 — Vertical Pillar)',
      rule: `Stroke ${strokeIdx + 1}/${totalStrokes}: Rule — Top to Bottom (从上到下). Draw straight down from (${Math.round(start[0])},${Math.round(start[1])}) to (${Math.round(end[0])},${Math.round(end[1])}).`
    };
  }

  // Left-falling sweep (upper-right -> lower-left)
  if (totalDx < -3 && totalDy > 2) {
    return {
      name: 'Piě (撇 — Leftward Sweep)',
      rule: `Stroke ${strokeIdx + 1}/${totalStrokes}: Start at (${Math.round(start[0])},${Math.round(start[1])}) and sweep smoothly down-left toward (${Math.round(end[0])},${Math.round(end[1])}).`
    };
  }

  // Right-falling press (upper-left -> lower-right)
  if (totalDx > 3 && totalDy > 3) {
    if (polyLen < 24) {
      return {
        name: 'Chángdiǎn (长点 — Extended Rightward Dot)',
        rule: `Stroke ${strokeIdx + 1}/${totalStrokes}: Draw a balanced downward-right dot from (${Math.round(start[0])},${Math.round(start[1])}) to (${Math.round(end[0])},${Math.round(end[1])}).`
      };
    }
    return {
      name: 'Nà (捺 — Rightward Press)',
      rule: `Stroke ${strokeIdx + 1}/${totalStrokes}: Sweep from (${Math.round(start[0])},${Math.round(start[1])}) down-right, pressing firmly before releasing at (${Math.round(end[0])},${Math.round(end[1])}).`
    };
  }

  return {
    name: 'Shùpiě (竖撇 — Vertical-to-Left Sweep)',
    rule: `Stroke ${strokeIdx + 1}/${totalStrokes}: Begin vertically at (${Math.round(start[0])},${Math.round(start[1])}) and curve gracefully to (${Math.round(end[0])},${Math.round(end[1])}).`
  };
}

/**
 * Retrieves authentic MakeMeAHanzi vector strokes & normalized medians for ANY Chinese character.
 * Returns null only if the character is not in the 772-character precompiled vector DB.
 */
export function getAuthenticCharacterStrokes(char: string): StrokePath[] | null {
  const rec = VECTOR_DB[char];
  if (!rec || !rec.s || !rec.m || rec.s.length === 0) {
    return null;
  }

  const total = rec.s.length;
  return rec.s.map((outlineSvg, idx) => {
    const rawMedian = rec.m[idx] || [
      [200, 500],
      [800, 500]
    ];
    const normPoints: [number, number][] = rawMedian.map((pt) => normalizeMedianPoint(pt));
    const medianSvgPath = normPoints
      .map((p, pIdx) => `${pIdx === 0 ? 'M' : 'L'} ${p[0]} ${p[1]}`)
      .join(' ');
    const medianLen = computePolylineLength(normPoints);
    const classified = classifyCalligraphyStroke(normPoints, idx, total);

    return {
      id: idx + 1,
      name: classified.name,
      rule: classified.rule,
      points: normPoints,
      svgPath: medianSvgPath,
      outlinePath: outlineSvg,
      medianLength: medianLen
    };
  });
}
