import React, { useState } from 'react';
import {
  ArrowLeft,
  Columns2,
  Eye,
  EyeOff,
  FlipHorizontal2,
  Layers,
  RotateCcw,
} from 'lucide-react';
import { RatioFocus, TriangleOrientation } from '../types';
import { MathDisplay } from './MathDisplay';

interface RatioExplorerViewProps {
  onBack: () => void;
}

const ANCHOR_ANGLES = [
  { deg: 30, label: '30° (Half-Equilateral)' },
  { deg: 37, label: '37° (≈ 3-4-5)' },
  { deg: 45, label: '45° (Isosceles)' },
  { deg: 53, label: '53° (≈ 4-3-5)' },
  { deg: 60, label: '60°' },
];

const ORIENTATION_LIST: {
  id: TriangleOrientation;
  shortLabel: string;
  description: string;
}[] = [
  {
    id: 'standard',
    shortLabel: 'Upright',
    description: 'θ at bottom-left, 90° at bottom-right',
  },
  {
    id: 'mirrored',
    shortLabel: 'Reflected',
    description: 'Flipped horizontally — θ at bottom-right',
  },
  {
    id: 'rotated90',
    shortLabel: 'Rotated 90°',
    description: 'Rotated 90° — Adjacent vertical, Opposite horizontal',
  },
  {
    id: 'inverted',
    shortLabel: 'Inverted',
    description: 'Flipped vertically — θ at top-left, 90° at top-right',
  },
];

interface Point {
  x: number;
  y: number;
}

interface TrianglePoints {
  A: Point; // theta vertex
  B: Point; // complementary angle vertex
  C: Point; // 90 deg vertex
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function outwardLabel(
  p: Point,
  q: Point,
  third: Point,
  dist: number,
  bounds: { minX: number; maxX: number; minY: number; maxY: number }
): Point {
  const mx = (p.x + q.x) / 2;
  const my = (p.y + q.y) / 2;
  const dx = q.x - p.x;
  const dy = q.y - p.y;
  const len = Math.hypot(dx, dy) || 1;
  let nx = -dy / len;
  let ny = dx / len;
  if (nx * (third.x - mx) + ny * (third.y - my) > 0) {
    nx = -nx;
    ny = -ny;
  }
  return {
    x: clamp(mx + nx * dist, bounds.minX, bounds.maxX),
    y: clamp(my + ny * dist, bounds.minY, bounds.maxY),
  };
}

function renderRightAngleSquare(tri: TrianglePoints, size = 12) {
  const { A, B, C } = tri;
  const uCA = {
    x: (A.x - C.x) / (Math.hypot(A.x - C.x, A.y - C.y) || 1),
    y: (A.y - C.y) / (Math.hypot(A.x - C.x, A.y - C.y) || 1),
  };
  const uCB = {
    x: (B.x - C.x) / (Math.hypot(B.x - C.x, B.y - C.y) || 1),
    y: (B.y - C.y) / (Math.hypot(B.x - C.x, B.y - C.y) || 1),
  };
  const p1 = { x: C.x + uCA.x * size, y: C.y + uCA.y * size };
  const p2 = { x: C.x + (uCA.x + uCB.x) * size, y: C.y + (uCA.y + uCB.y) * size };
  const p3 = { x: C.x + uCB.x * size, y: C.y + uCB.y * size };
  return `${p1.x.toFixed(1)},${p1.y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)} ${p3.x.toFixed(1)},${p3.y.toFixed(1)}`;
}

function getAngleArcData(tri: TrianglePoints, maxRadius = 34) {
  const { A, B, C } = tri;
  const a1 = Math.atan2(C.y - A.y, C.x - A.x);
  const a2 = Math.atan2(B.y - A.y, B.x - A.x);
  const delta = Math.atan2(Math.sin(a2 - a1), Math.cos(a2 - a1));
  const legLen = Math.min(
    Math.hypot(C.x - A.x, C.y - A.y),
    Math.hypot(B.x - A.x, B.y - A.y)
  );
  const r = Math.min(maxRadius, Math.max(16, legLen * 0.4));
  const sx = A.x + r * Math.cos(a1);
  const sy = A.y + r * Math.sin(a1);
  const ex = A.x + r * Math.cos(a2);
  const ey = A.y + r * Math.sin(a2);
  const sweep = delta > 0 ? 1 : 0;
  const mid = a1 + delta / 2;
  const lx = A.x + (r + 19) * Math.cos(mid);
  const ly = A.y + (r + 19) * Math.sin(mid) + 4;
  return {
    fillD: `M ${A.x.toFixed(1)} ${A.y.toFixed(1)} L ${sx.toFixed(1)} ${sy.toFixed(1)} A ${r.toFixed(1)} ${r.toFixed(1)} 0 0 ${sweep} ${ex.toFixed(1)} ${ey.toFixed(1)} Z`,
    strokeD: `M ${sx.toFixed(1)} ${sy.toFixed(1)} A ${r.toFixed(1)} ${r.toFixed(1)} 0 0 ${sweep} ${ex.toFixed(1)} ${ey.toFixed(1)}`,
    lx,
    ly,
  };
}

/**
 * Builds nested (shared-vertex) upright triangle geometry inside 700x360 SVG.
 */
function buildNestedGeometry(pAdj: number, pOpp: number): TrianglePoints {
  const A = { x: 145, y: 292 };
  const C = { x: A.x + pAdj, y: A.y };
  const B = { x: C.x, y: C.y - pOpp };
  return { A, B, C };
}

/**
 * Builds visually separated pair geometry inside a 700x360 SVG:
 * - Left pane [24..310]: upright Reference Triangle (k = 1.0x)
 * - Center divider x = 342 with similarity badge (∼ ×k)
 * - Right pane [374..676]: Scaled Triangle (k) in the active orientation, optionally horizontally reflected
 */
function buildSeparatedPair(
  orientation: TriangleOrientation,
  baseAdj: number,
  baseOpp: number,
  scaledAdj: number,
  scaledOpp: number,
  isFlipped: boolean
): { refTri: TrianglePoints; scaledTri: TrianglePoints } {
  const refMaxW = 165;
  const refMaxH = 185;
  const rightMaxW = 200;
  const rightMaxH = 195;

  const sW = orientation === 'rotated90' ? scaledOpp : scaledAdj;
  const sH = orientation === 'rotated90' ? scaledAdj : scaledOpp;

  const pxPerCm = Math.min(
    24,
    refMaxW / Math.max(baseAdj, 0.5),
    refMaxH / Math.max(baseOpp, 0.5),
    rightMaxW / Math.max(sW, 0.5),
    rightMaxH / Math.max(sH, 0.5)
  );

  const rAdj = baseAdj * pxPerCm;
  const rOpp = baseOpp * pxPerCm;
  const aAdj = scaledAdj * pxPerCm;
  const aOpp = scaledOpp * pxPerCm;

  // Left: Reference triangle centered at x = 164, base at y = 278 (stays upright & separated)
  const refCenterX = 164;
  const refBaseY = 278;
  const refA = { x: refCenterX - rAdj / 2, y: refBaseY };
  const refC = { x: refCenterX + rAdj / 2, y: refBaseY };
  const refB = { x: refC.x, y: refBaseY - rOpp };

  // Right: Scaled triangle centered cleanly in right half around x = 528, y = 190
  const rightCenterX = 528;
  const rightMidY = 190;

  let baseScaledTri: TrianglePoints;

  if (orientation === 'inverted') {
    // Inverted vertically: theta at top-left, 90° at top-right, B below C
    const topY = Math.max(76, rightMidY - aOpp / 2);
    const A = { x: rightCenterX - aAdj / 2, y: topY };
    const C = { x: rightCenterX + aAdj / 2, y: topY };
    const B = { x: C.x, y: topY + aOpp };
    baseScaledTri = { A, B, C };
  } else if (orientation === 'rotated90') {
    // Rotated 90°: Adjacent vertical (A bottom-left -> C top-left), Opposite horizontal (C top-left -> B top-right)
    const leftX = rightCenterX - aOpp / 2;
    const topY = rightMidY - aAdj / 2;
    const C = { x: leftX, y: topY };
    const A = { x: leftX, y: topY + aAdj };
    const B = { x: leftX + aOpp, y: topY };
    baseScaledTri = { A, B, C };
  } else if (orientation === 'mirrored') {
    // Reflected horizontally: 90° at bottom-left, theta at bottom-right
    const baseY = Math.min(286, rightMidY + aOpp / 2);
    const C = { x: rightCenterX - aAdj / 2, y: baseY };
    const A = { x: rightCenterX + aAdj / 2, y: baseY };
    const B = { x: C.x, y: baseY - aOpp };
    baseScaledTri = { A, B, C };
  } else {
    // 'standard' separated: upright orientation on right side, fully separated from reference triangle
    const baseY = Math.min(286, rightMidY + aOpp / 2);
    const A = { x: rightCenterX - aAdj / 2, y: baseY };
    const C = { x: rightCenterX + aAdj / 2, y: baseY };
    const B = { x: C.x, y: baseY - aOpp };
    baseScaledTri = { A, B, C };
  }

  // Apply horizontal reflection mathematically across rightCenterX so side labels remain upright & legible
  const shouldReflect = isFlipped && orientation !== 'mirrored';
  const reflectX = (p: Point): Point => ({ x: 2 * rightCenterX - p.x, y: p.y });
  const scaledTri: TrianglePoints = shouldReflect
    ? {
        A: reflectX(baseScaledTri.A),
        B: reflectX(baseScaledTri.B),
        C: reflectX(baseScaledTri.C),
      }
    : baseScaledTri;

  return {
    refTri: { A: refA, B: refB, C: refC },
    scaledTri,
  };
}

export const RatioExplorerView: React.FC<RatioExplorerViewProps> = ({ onBack }) => {
  const [angle, setAngle] = useState<number>(37);
  const [scale, setScale] = useState<number>(1.4);
  const [ratioFocus, setRatioFocus] = useState<RatioFocus>('all');
  const [orientation, setOrientation] = useState<TriangleOrientation>('standard');
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [separated, setSeparated] = useState<boolean>(false);
  const [useTrigNames, setUseTrigNames] = useState<boolean>(true);
  const [showSideValues, setShowSideValues] = useState<boolean>(true);
  const [hiddenSide, setHiddenSide] = useState<'none' | 'opp' | 'adj' | 'hyp'>('none');

  const rad = (angle * Math.PI) / 180;
  // Base triangle (k=1.0) has hypotenuse = 5 cm so 37°/53° show crisp ~3-4-5 cm sides
  const baseHyp = 5;
  const baseOpp = baseHyp * Math.sin(rad);
  const baseAdj = baseHyp * Math.cos(rad);

  const hyp = baseHyp * scale;
  const opp = hyp * Math.sin(rad);
  const adj = hyp * Math.cos(rad);

  const sinVal = Math.sin(rad);
  const cosVal = Math.cos(rad);
  const tanVal = Math.tan(rad);

  const oppActive = ratioFocus === 'all' || ratioFocus === 'sin' || ratioFocus === 'tan';
  const adjActive = ratioFocus === 'all' || ratioFocus === 'cos' || ratioFocus === 'tan';
  const hypActive = ratioFocus === 'all' || ratioFocus === 'sin' || ratioFocus === 'cos';

  // Selecting an orientation tab keeps horizontal flip state cleanly synced & ensures visual separation
  const selectOrientation = (next: TriangleOrientation) => {
    if (next === 'mirrored') {
      setOrientation('standard');
      setIsFlipped(true);
      setSeparated(true);
      return;
    }
    setOrientation(next);
    if (next === 'standard') {
      setIsFlipped(false);
    } else {
      setSeparated(true);
    }
  };

  // Flip Orientation toggle: horizontally reflects the active triangle while keeping the reference triangle separated
  const handleToggleFlipOrientation = () => {
    if (orientation === 'mirrored') {
      setOrientation('standard');
    }
    setIsFlipped((prev) => !prev);
    setSeparated(true);
  };

  // Switching to Nested snaps cleanly back to upright shared-vertex nesting
  const handleSetLayout = (nextSeparated: boolean) => {
    setSeparated(nextSeparated);
    if (!nextSeparated) {
      setOrientation('standard');
      setIsFlipped(false);
    }
  };

  const baseOrientMeta =
    ORIENTATION_LIST.find((o) => o.id === orientation) ?? ORIENTATION_LIST[0];

  const currentOrientLabel = isFlipped
    ? orientation === 'standard'
      ? 'Reflected'
      : `${baseOrientMeta.shortLabel} + Flipped`
    : baseOrientMeta.shortLabel;

  const currentOrientDescription = isFlipped
    ? orientation === 'standard'
      ? 'Flipped horizontally — θ at bottom-right, 90° at bottom-left'
      : `${baseOrientMeta.shortLabel} & flipped horizontally across the vertical axis`
    : baseOrientMeta.description;

  // Dynamic visual side labels driven by Sine / Cosine / Tangent toggle, Show/Hide Lengths, & hidden-side challenge
  const getDynamicLabels = (isReference: boolean) => {
    const prefix = isReference ? { o: 'O₁', a: 'A₁', h: 'H₁' } : { o: 'O', a: 'A', h: 'H' };

    // When numeric side length values are hidden, focus cleanly on conceptual side names
    if (!showSideValues) {
      if (ratioFocus === 'all') {
        return {
          opp: isReference ? `Opposite (${prefix.o})` : 'Opposite (O)',
          adj: isReference ? `Adjacent (${prefix.a})` : 'Adjacent (A)',
          hyp: isReference ? `Hypotenuse (${prefix.h})` : 'Hypotenuse (H)',
        };
      }
      return {
        opp: oppActive ? (isReference ? `Opposite (${prefix.o})` : 'Opposite (O)') : prefix.o,
        adj: adjActive ? (isReference ? `Adjacent (${prefix.a})` : 'Adjacent (A)') : prefix.a,
        hyp: hypActive ? (isReference ? `Hypotenuse (${prefix.h})` : 'Hypotenuse (H)') : prefix.h,
      };
    }

    const oVal = isReference ? baseOpp.toFixed(2) : hiddenSide === 'opp' ? '?' : `${opp.toFixed(2)} cm`;
    const aVal = isReference ? baseAdj.toFixed(2) : hiddenSide === 'adj' ? '?' : `${adj.toFixed(2)} cm`;
    const hVal = isReference ? '5.00' : hiddenSide === 'hyp' ? '?' : `${hyp.toFixed(2)} cm`;

    if (ratioFocus === 'all') {
      return {
        opp: `${prefix.o} = ${oVal}`,
        adj: `${prefix.a} = ${aVal}`,
        hyp: `${prefix.h} = ${hVal}`,
      };
    }

    return {
      opp: oppActive
        ? isReference
          ? `Opp (${prefix.o}) = ${oVal}`
          : `Opp = ${oVal}`
        : isReference
          ? prefix.o
          : 'Opp',
      adj: adjActive
        ? isReference
          ? `Adj (${prefix.a}) = ${aVal}`
          : `Adj = ${aVal}`
        : isReference
          ? prefix.a
          : 'Adj',
      hyp: hypActive
        ? isReference
          ? `Hyp (${prefix.h}) = ${hVal}`
          : `Hyp = ${hVal}`
        : isReference
          ? prefix.h
          : 'Hyp',
    };
  };

  // Dynamic KaTeX formula callout synced to active Sine / Cosine / Tangent toggle & Length Visibility
  const activeRatioEquation = (() => {
    if (!showSideValues) {
      if (ratioFocus === 'sin') {
        return useTrigNames
          ? `\\sin(\\theta) = \\frac{\\text{Opposite}}{\\text{Hypotenuse}} = \\frac{O_1}{H_1} = \\frac{O}{H}`
          : `\\frac{\\text{Opposite}}{\\text{Hypotenuse}} = \\frac{O_1}{H_1} = \\frac{O}{H}`;
      }
      if (ratioFocus === 'cos') {
        return useTrigNames
          ? `\\cos(\\theta) = \\frac{\\text{Adjacent}}{\\text{Hypotenuse}} = \\frac{A_1}{H_1} = \\frac{A}{H}`
          : `\\frac{\\text{Adjacent}}{\\text{Hypotenuse}} = \\frac{A_1}{H_1} = \\frac{A}{H}`;
      }
      if (ratioFocus === 'tan') {
        return useTrigNames
          ? `\\tan(\\theta) = \\frac{\\text{Opposite}}{\\text{Adjacent}} = \\frac{O_1}{A_1} = \\frac{O}{A}`
          : `\\frac{\\text{Opposite}}{\\text{Adjacent}} = \\frac{O_1}{A_1} = \\frac{O}{A}`;
      }
      return `\\theta = ${angle}^\\circ \\quad\\Longrightarrow\\quad \\text{Identify Opposite (O), Adjacent (A), and Hypotenuse (H)}`;
    }

    const oStr = hiddenSide === 'opp' ? '?' : opp.toFixed(2);
    const aStr = hiddenSide === 'adj' ? '?' : adj.toFixed(2);
    const hStr = hiddenSide === 'hyp' ? '?' : hyp.toFixed(2);

    if (ratioFocus === 'sin') {
      return useTrigNames
        ? `\\sin(${angle}^\\circ) = \\frac{\\text{Opp}}{\\text{Hyp}} = \\frac{${baseOpp.toFixed(2)}}{5.00} = \\frac{${oStr}}{${hStr}} = ${sinVal.toFixed(3)}`
        : `\\frac{\\text{Opposite}}{\\text{Hypotenuse}} = \\frac{${baseOpp.toFixed(2)}}{5.00} = \\frac{${oStr}}{${hStr}} = ${sinVal.toFixed(3)}`;
    }
    if (ratioFocus === 'cos') {
      return useTrigNames
        ? `\\cos(${angle}^\\circ) = \\frac{\\text{Adj}}{\\text{Hyp}} = \\frac{${baseAdj.toFixed(2)}}{5.00} = \\frac{${aStr}}{${hStr}} = ${cosVal.toFixed(3)}`
        : `\\frac{\\text{Adjacent}}{\\text{Hypotenuse}} = \\frac{${baseAdj.toFixed(2)}}{5.00} = \\frac{${aStr}}{${hStr}} = ${cosVal.toFixed(3)}`;
    }
    if (ratioFocus === 'tan') {
      return useTrigNames
        ? `\\tan(${angle}^\\circ) = \\frac{\\text{Opp}}{\\text{Adj}} = \\frac{${baseOpp.toFixed(2)}}{${baseAdj.toFixed(2)}} = \\frac{${oStr}}{${aStr}} = ${tanVal.toFixed(3)}`
        : `\\frac{\\text{Opposite}}{\\text{Adjacent}} = \\frac{${baseOpp.toFixed(2)}}{${baseAdj.toFixed(2)}} = \\frac{${oStr}}{${aStr}} = ${tanVal.toFixed(3)}`;
    }
    return useTrigNames
      ? `\\theta = ${angle}^\\circ,\\quad k = ${scale.toFixed(1)}\\times \\quad\\Longrightarrow\\quad \\text{All side ratios stay invariant}`
      : `\\theta = ${angle}^\\circ,\\quad k = ${scale.toFixed(1)}\\times \\quad\\Longrightarrow\\quad \\triangle_1 \\sim \\triangle_2`;
  })();

  // Compute SVG geometry based on Separated vs Nested layout
  let nestedActive: TrianglePoints | null = null;
  let nestedGhost: TrianglePoints | null = null;
  let separatedRef: TrianglePoints | null = null;
  let separatedScaled: TrianglePoints | null = null;

  if (separated) {
    const pair = buildSeparatedPair(orientation, baseAdj, baseOpp, adj, opp, isFlipped);
    separatedRef = pair.refTri;
    separatedScaled = pair.scaledTri;
  } else {
    const pxPerUnit = 28;
    const rawX = Math.max(adj, baseAdj) * pxPerUnit;
    const rawY = Math.max(opp, baseOpp) * pxPerUnit;
    const fitScale = Math.min(1, 390 / Math.max(rawX, 1), 215 / Math.max(rawY, 1));
    nestedActive = buildNestedGeometry(adj * pxPerUnit * fitScale, opp * pxPerUnit * fitScale);
    nestedGhost = buildNestedGeometry(
      baseAdj * pxPerUnit * fitScale,
      baseOpp * pxPerUnit * fitScale
    );
  }

  const isScaled = Math.abs(scale - 1.0) > 0.01;

  const renderColourCodedTriangle = (
    tri: TrianglePoints,
    sideValues: { opp: string; adj: string; hyp: string },
    bounds: { minX: number; maxX: number; minY: number; maxY: number },
    isReferenceMuted = false
  ) => {
    const angleArc = getAngleArcData(tri, isReferenceMuted ? 26 : 34);
    const oppPos = outwardLabel(tri.B, tri.C, tri.A, isReferenceMuted ? 26 : 30, bounds);
    const adjPos = outwardLabel(tri.A, tri.C, tri.B, isReferenceMuted ? 24 : 26, bounds);
    const hypPos = outwardLabel(tri.A, tri.B, tri.C, isReferenceMuted ? 24 : 26, bounds);
    const strokeW = isReferenceMuted ? 2.5 : 3.8;
    const activeFontSize = isReferenceMuted ? '12' : '13.5';
    const dimFontSize = '11.5';

    const labelHaloStyle: React.CSSProperties = {
      paintOrder: 'stroke',
      stroke: '#F8FAFC',
      strokeWidth: '4px',
      strokeLinejoin: 'round',
    };

    return (
      <g>
        <polygon
          points={`${tri.A.x.toFixed(1)},${tri.A.y.toFixed(1)} ${tri.C.x.toFixed(1)},${tri.C.y.toFixed(1)} ${tri.B.x.toFixed(1)},${tri.B.y.toFixed(1)}`}
          fill={isReferenceMuted ? 'rgba(100, 116, 139, 0.05)' : 'rgba(15, 23, 42, 0.035)'}
          stroke="none"
        />

        {/* Right angle box */}
        <polyline
          points={renderRightAngleSquare(tri, isReferenceMuted ? 10 : 13)}
          fill="none"
          stroke="var(--svg-ink)"
          strokeWidth="1.6"
        />

        {/* Reference Angle Arc */}
        <path d={angleArc.fillD} fill="var(--svg-warm-fill)" />
        <path d={angleArc.strokeD} fill="none" stroke="var(--svg-warm)" strokeWidth="2.2" />
        <text
          x={angleArc.lx.toFixed(1)}
          y={angleArc.ly.toFixed(1)}
          textAnchor="middle"
          fontSize={isReferenceMuted ? '12.5' : '14'}
          fontWeight="700"
          fill="var(--svg-warm)"
          style={labelHaloStyle}
        >
          {angle}°
        </text>

        {/* Opposite (O = BC) using CSS variable --side-opp */}
        <line
          x1={tri.B.x}
          y1={tri.B.y}
          x2={tri.C.x}
          y2={tri.C.y}
          stroke={oppActive ? 'var(--side-opp)' : 'var(--side-dim)'}
          strokeWidth={oppActive ? strokeW : 1.6}
          strokeDasharray={oppActive ? undefined : '5 4'}
          strokeLinecap="round"
        />

        {/* Adjacent (A = AC) using CSS variable --side-adj */}
        <line
          x1={tri.A.x}
          y1={tri.A.y}
          x2={tri.C.x}
          y2={tri.C.y}
          stroke={adjActive ? 'var(--side-adj)' : 'var(--side-dim)'}
          strokeWidth={adjActive ? strokeW : 1.6}
          strokeDasharray={adjActive ? undefined : '5 4'}
          strokeLinecap="round"
        />

        {/* Hypotenuse (H = AB) using CSS variable --side-hyp */}
        <line
          x1={tri.A.x}
          y1={tri.A.y}
          x2={tri.B.x}
          y2={tri.B.y}
          stroke={hypActive ? 'var(--side-hyp)' : 'var(--side-dim)'}
          strokeWidth={hypActive ? strokeW : 1.6}
          strokeDasharray={hypActive ? undefined : '5 4'}
          strokeLinecap="round"
        />

        {/* Dynamic Side Labels */}
        <text
          x={oppPos.x.toFixed(1)}
          y={(oppPos.y + 4).toFixed(1)}
          textAnchor="middle"
          fontSize={oppActive ? activeFontSize : dimFontSize}
          fontWeight={oppActive ? '700' : '600'}
          fill={oppActive ? 'var(--side-opp)' : 'var(--side-dim)'}
          style={labelHaloStyle}
        >
          {sideValues.opp}
        </text>

        <text
          x={adjPos.x.toFixed(1)}
          y={(adjPos.y + 4).toFixed(1)}
          textAnchor="middle"
          fontSize={adjActive ? activeFontSize : dimFontSize}
          fontWeight={adjActive ? '700' : '600'}
          fill={adjActive ? 'var(--side-adj)' : 'var(--side-dim)'}
          style={labelHaloStyle}
        >
          {sideValues.adj}
        </text>

        <text
          x={hypPos.x.toFixed(1)}
          y={(hypPos.y + 4).toFixed(1)}
          textAnchor="middle"
          fontSize={hypActive ? activeFontSize : dimFontSize}
          fontWeight={hypActive ? '700' : '600'}
          fill={hypActive ? 'var(--side-hyp)' : 'var(--side-dim)'}
          style={labelHaloStyle}
        >
          {sideValues.hyp}
        </text>
      </g>
    );
  };

  return (
    <div
      id="explorer-container"
      className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-6 border-b border-slate-100">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-teal-700 mb-1.5">
            Interactive Classroom Warm-Up · Similar Right Triangles &amp; Side Ratios
          </p>
          <h1 className="font-serif-display text-2xl md:text-3xl font-bold text-slate-900 [text-wrap:balance]">
            {useTrigNames
              ? 'Connecting Similar Triangles to Sine, Cosine & Tangent'
              : 'Exploring Constant Side Ratios with Similar Triangles'}
          </h1>
          <p className="mt-2 text-sm md:text-[15px] text-slate-600 leading-relaxed">
            {useTrigNames
              ? 'Toggle Sine, Cosine, or Tangent to update triangle labels dynamically, and use Flip Orientation to reflect or rotate the scaled triangle side-by-side with the reference triangle.'
              : 'Explore before naming sin, cos, or tan: drag Scale Factor (k) and flip triangle orientation while students see which lengths scale and which O, A, H ratios stay constant.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
            role="tablist"
            aria-label="Conceptual vocabulary mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!useTrigNames}
              onClick={() => setUseTrigNames(false)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                !useTrigNames
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Similar Triangles (No Trig)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={useTrigNames}
              onClick={() => setUseTrigNames(true)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                useTrigNames
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Trig Names (sin / cos / tan)
            </button>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            Strings
          </button>
        </div>
      </div>

      {/* Dedicated Interactive Control Panel: Sine/Cosine/Tangent Toggles + Flip Orientation & Layout */}
      <section
        aria-label="Ratio Explorer Control Panel"
        className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4"
      >
        {/* Sine / Cosine / Tangent Toggle Group */}
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-xs font-semibold text-slate-600 whitespace-nowrap">
            Active Ratio:
          </span>
          <div
            className="inline-flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Toggle Sine, Cosine, or Tangent ratio highlight"
          >
            <button
              type="button"
              aria-pressed={ratioFocus === 'all'}
              onClick={() => setRatioFocus('all')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                ratioFocus === 'all'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
              }`}
            >
              All Sides
            </button>

            <button
              type="button"
              aria-pressed={ratioFocus === 'sin'}
              onClick={() => setRatioFocus((prev) => (prev === 'sin' ? 'all' : 'sin'))}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                ratioFocus === 'sin'
                  ? 'bg-rose-50 text-slate-900 border-[var(--side-opp)] ring-1 ring-rose-300'
                  : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
              }`}
            >
              <span>{useTrigNames ? 'Sine' : 'Ratio 1'}</span>
              <span className="font-mono-num text-[11px]">
                (<span className="text-[var(--side-opp)] font-bold">O</span>/
                <span className="text-[var(--side-hyp)] font-bold">H</span>)
              </span>
            </button>

            <button
              type="button"
              aria-pressed={ratioFocus === 'cos'}
              onClick={() => setRatioFocus((prev) => (prev === 'cos' ? 'all' : 'cos'))}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                ratioFocus === 'cos'
                  ? 'bg-teal-50 text-slate-900 border-[var(--side-adj)] ring-1 ring-teal-300'
                  : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
              }`}
            >
              <span>{useTrigNames ? 'Cosine' : 'Ratio 2'}</span>
              <span className="font-mono-num text-[11px]">
                (<span className="text-[var(--side-adj)] font-bold">A</span>/
                <span className="text-[var(--side-hyp)] font-bold">H</span>)
              </span>
            </button>

            <button
              type="button"
              aria-pressed={ratioFocus === 'tan'}
              onClick={() => setRatioFocus((prev) => (prev === 'tan' ? 'all' : 'tan'))}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                ratioFocus === 'tan'
                  ? 'bg-amber-50 text-slate-900 border-amber-500 ring-1 ring-amber-300'
                  : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
              }`}
            >
              <span>{useTrigNames ? 'Tangent' : 'Ratio 3'}</span>
              <span className="font-mono-num text-[11px]">
                (<span className="text-[var(--side-opp)] font-bold">O</span>/
                <span className="text-[var(--side-adj)] font-bold">A</span>)
              </span>
            </button>
          </div>
        </div>

        {/* Flip Orientation & Separation Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={isFlipped}
            onClick={handleToggleFlipOrientation}
            title="Toggle horizontal reflection of the active triangle while keeping the reference triangle visually separated"
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
              isFlipped
                ? 'bg-teal-700 text-white border-teal-700 shadow-xs'
                : 'bg-white text-slate-800 border-slate-300 hover:border-teal-600 hover:text-teal-800'
            }`}
          >
            <FlipHorizontal2
              className={`w-3.5 h-3.5 transition-transform ${isFlipped ? '-scale-x-100' : ''}`}
            />
            <span>Flip Orientation</span>
            <span
              className={`font-mono-num text-[10px] px-1.5 py-0.5 rounded ${
                isFlipped ? 'bg-teal-900/50 text-teal-50' : 'bg-slate-100 text-slate-500'
              }`}
            >
              {isFlipped ? 'ON' : 'OFF'}
            </span>
          </button>

          <div
            className="inline-flex items-center gap-1 p-1 bg-slate-200/75 rounded-lg"
            role="tablist"
            aria-label="Triangle orientation"
          >
            {ORIENTATION_LIST.map((o) => {
              const isSelected =
                o.id === 'mirrored'
                  ? orientation === 'standard' && isFlipped
                  : o.id === 'standard'
                    ? orientation === 'standard' && !isFlipped
                    : orientation === o.id;
              return (
                <button
                  key={o.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => selectOrientation(o.id)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    isSelected
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {o.shortLabel}
                </button>
              );
            })}
          </div>

          <div
            className="inline-flex items-center gap-1 p-1 bg-slate-200/75 rounded-lg"
            role="tablist"
            aria-label="Pair layout"
          >
            <button
              type="button"
              role="tab"
              aria-selected={separated}
              onClick={() => handleSetLayout(true)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                separated
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
              Separated
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!separated}
              onClick={() => handleSetLayout(false)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                !separated
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Nested
            </button>
          </div>

          <button
            type="button"
            aria-pressed={!showSideValues}
            onClick={() => setShowSideValues((v) => !v)}
            title="Toggle numeric side length values on or off to focus on side labels (Opposite, Adjacent, Hypotenuse)"
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
              !showSideValues
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-300 hover:border-teal-600 hover:text-teal-800'
            }`}
          >
            {showSideValues ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {showSideValues ? 'Hide Lengths' : 'Show Lengths'}
          </button>

          <button
            type="button"
            onClick={() => {
              setAngle(37);
              setScale(1.4);
              setRatioFocus('all');
              setOrientation('standard');
              setIsFlipped(false);
              setSeparated(false);
              setShowSideValues(true);
              setHiddenSide('none');
            }}
            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </section>

      {/* Two-Zone Sandbox Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.48fr_1fr] gap-7 items-start">
        {/* Left Zone: Interactive Colour-Coded Triangle Stage */}
        <div className="space-y-4">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 md:p-5 space-y-3">
            {/* Consistent CSS-Variable Colour Legend for O, A, H */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 text-xs font-semibold">
              <div className="flex flex-wrap items-center gap-4">
                <span
                  className={`inline-flex items-center gap-1.5 ${
                    oppActive ? 'text-[var(--side-opp)]' : 'text-[var(--side-dim)]'
                  }`}
                >
                  <span
                    className="w-4 h-1 rounded-full bg-[var(--side-opp)] inline-block"
                    aria-hidden="true"
                  />
                  O — Opposite
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 ${
                    adjActive ? 'text-[var(--side-adj)]' : 'text-[var(--side-dim)]'
                  }`}
                >
                  <span
                    className="w-4 h-1 rounded-full bg-[var(--side-adj)] inline-block"
                    aria-hidden="true"
                  />
                  A — Adjacent
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 ${
                    hypActive ? 'text-[var(--side-hyp)]' : 'text-[var(--side-dim)]'
                  }`}
                >
                  <span
                    className="w-4 h-1 rounded-full bg-[var(--side-hyp)] inline-block"
                    aria-hidden="true"
                  />
                  H — Hypotenuse
                </span>
              </div>
              <span className="text-slate-500 font-medium">
                {separated
                  ? `${currentOrientLabel} · Visually Separated Pair`
                  : 'Upright · Nested at Shared θ'}
              </span>
            </div>

            {/* Live Dynamic Ratio Formula Strip */}
            <div className="bg-white border border-slate-200/90 rounded-lg px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 overflow-x-auto">
              <MathDisplay expr={activeRatioEquation} className="text-sm md:text-base text-slate-900" />
              <span className="text-xs text-slate-500 whitespace-nowrap">
                {currentOrientDescription}
              </span>
            </div>

            <svg
              viewBox="0 0 700 360"
              className="w-full h-auto block"
              role="img"
              aria-label={`Interactive colour-coded similar triangle pair at ${angle} degrees, scale ${scale.toFixed(1)}, orientation ${currentOrientLabel}`}
            >
              {separated && separatedRef && separatedScaled ? (
                /* SEPARATED PAIR MODE */
                <g>
                  <text
                    x="164"
                    y="24"
                    textAnchor="middle"
                    fontSize="12.5"
                    fontWeight="700"
                    fill="var(--svg-muted)"
                  >
                    Reference Triangle (k = 1.0×)
                  </text>
                  <text
                    x="528"
                    y="24"
                    textAnchor="middle"
                    fontSize="12.5"
                    fontWeight="700"
                    fill="var(--svg-accent)"
                  >
                    Scaled Triangle · {currentOrientLabel} (k = {scale.toFixed(1)}×)
                  </text>

                  {/* Center divider + similarity symbol */}
                  <line
                    x1="342"
                    y1="44"
                    x2="342"
                    y2="338"
                    stroke="var(--svg-grid)"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                  />
                  <rect
                    x="314"
                    y="162"
                    width="56"
                    height="48"
                    rx="10"
                    fill="#F8FAFC"
                    stroke="var(--svg-grid)"
                    strokeWidth="1.2"
                  />
                  <text
                    x="342"
                    y="185"
                    textAnchor="middle"
                    fontSize="20"
                    fontWeight="700"
                    fill="var(--svg-ink)"
                  >
                    ∼
                  </text>
                  <text
                    x="342"
                    y="202"
                    textAnchor="middle"
                    fontSize="11.5"
                    fontWeight="700"
                    fill="var(--svg-accent)"
                  >
                    ×{scale.toFixed(1)}
                  </text>

                  {/* Left: Reference Triangle (k = 1.0) */}
                  {renderColourCodedTriangle(
                    separatedRef,
                    getDynamicLabels(true),
                    { minX: 54, maxX: 294, minY: 44, maxY: 336 },
                    true
                  )}

                  {/* Right: Scaled & Re-Oriented Triangle */}
                  {renderColourCodedTriangle(
                    separatedScaled,
                    getDynamicLabels(false),
                    { minX: 392, maxX: 650, minY: 44, maxY: 336 },
                    false
                  )}
                </g>
              ) : (
                /* NESTED SHARED-VERTEX MODE */
                nestedActive &&
                nestedGhost && (
                  <g>
                    <polygon
                      points={`${nestedGhost.A.x.toFixed(1)},${nestedGhost.A.y.toFixed(1)} ${nestedGhost.C.x.toFixed(1)},${nestedGhost.C.y.toFixed(1)} ${nestedGhost.B.x.toFixed(1)},${nestedGhost.B.y.toFixed(1)}`}
                      fill="none"
                      stroke="var(--svg-muted)"
                      strokeWidth="1.7"
                      strokeDasharray="6 4"
                      opacity="0.65"
                    />

                    {renderColourCodedTriangle(
                      nestedActive,
                      getDynamicLabels(false),
                      { minX: 64, maxX: 640, minY: 46, maxY: 338 },
                      false
                    )}

                    <text
                      x="680"
                      y="24"
                      textAnchor="end"
                      fontSize="12"
                      fill="var(--svg-muted)"
                    >
                      {showSideValues
                        ? `Dashed nested outline = reference triangle (k = 1.0×: O₁=${baseOpp.toFixed(2)}, A₁=${baseAdj.toFixed(2)}, H₁=5.00 cm)`
                        : 'Dashed nested outline = reference triangle (k = 1.0× · lengths hidden to focus on O, A, H)'}
                    </text>
                  </g>
                )
              )}
            </svg>
          </div>

          {/* Interactive "Hide a Side" Mini-Challenge for Live Projection */}
          <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="font-semibold text-slate-700">
              Classroom Predict (Hide a Side on Scaled Triangle):
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'none', label: 'Show All' },
                  { id: 'opp', label: 'Hide O' },
                  { id: 'adj', label: 'Hide A' },
                  { id: 'hyp', label: 'Hide H' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setHiddenSide(item.id)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border font-semibold transition-colors whitespace-nowrap ${
                    hiddenSide === item.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  {item.id === 'none' ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Zone: Control & Ratio Readout Deck */}
        <div className="space-y-5">
          {/* Angle Slider + Anchor Presets */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label htmlFor="expAngle" className="text-sm font-semibold text-slate-900">
                Reference Angle (<MathDisplay expr="\theta" />)
              </label>
              <span className="font-mono-num text-sm font-bold text-amber-800 bg-amber-50 border border-amber-200/80 px-2.5 py-0.5 rounded-md">
                {angle}°
              </span>
            </div>
            <input
              id="expAngle"
              type="range"
              min={15}
              max={75}
              step={1}
              value={angle}
              onChange={(e) => setAngle(Number(e.target.value))}
              className="w-full ratio-slider cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono-num text-slate-400">
              <span>15°</span>
              <span>30°</span>
              <span>45°</span>
              <span>60°</span>
              <span>75°</span>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {ANCHOR_ANGLES.map((preset) => (
                <button
                  key={preset.deg}
                  type="button"
                  onClick={() => setAngle(preset.deg)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                    angle === preset.deg
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-teal-600'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Scale Factor Slider */}
          <div className="space-y-2 pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <label htmlFor="expScale" className="text-sm font-semibold text-slate-900">
                Similarity Scale Factor (<MathDisplay expr="k" />)
              </label>
              <span className="font-mono-num text-sm font-bold text-teal-800 bg-teal-50 border border-teal-200/80 px-2.5 py-0.5 rounded-md">
                {scale.toFixed(1)}×
              </span>
            </div>
            <input
              id="expScale"
              type="range"
              min={0.6}
              max={2.5}
              step={0.1}
              value={scale}
              onChange={(e) => setScale(Number(e.target.value))}
              className="w-full ratio-slider cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono-num text-slate-400">
              <span>0.6×</span>
              <span>1.0×</span>
              <span>1.5×</span>
              <span>2.0×</span>
              <span>2.5×</span>
            </div>
          </div>

          {/* Live Constant Ratio Readouts (clicking toggles active Sine / Cosine / Tangent focus) */}
          <div className="space-y-2.5 pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>
                {useTrigNames
                  ? `Primary Trig Ratios for ${angle}°`
                  : `Similar Triangle Ratios for ${angle}°`}
              </span>
              <span className="font-mono-num text-teal-700">
                {isScaled ? `k = ${scale.toFixed(1)}×` : 'Base k = 1.0×'}
              </span>
            </div>

            {/* O / H — Sine */}
            <button
              type="button"
              onClick={() => setRatioFocus(ratioFocus === 'sin' ? 'all' : 'sin')}
              className={`w-full text-left flex items-center justify-between gap-3 px-4 py-3 rounded-xl border transition-all ${
                ratioFocus === 'sin'
                  ? 'bg-rose-50/50 border-rose-400 ring-1 ring-rose-300'
                  : ratioFocus !== 'all'
                    ? 'bg-slate-50/50 border-slate-200 opacity-50 hover:opacity-85'
                    : 'bg-slate-50 border-slate-200 hover:border-slate-300'
              }`}
            >
              <div>
                <div className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                  {useTrigNames ? <MathDisplay expr={`\\sin(${angle}^\\circ)`} /> : <span>Ratio 1:</span>}
                  <span>=</span>
                  <span className="text-[var(--side-opp)] font-bold">O</span>
                  <span>/</span>
                  <span className="text-[var(--side-hyp)] font-bold">H</span>
                </div>
                <div className="font-mono-num text-xs text-slate-500 mt-0.5">
                  {showSideValues ? (
                    <>
                      {hiddenSide === 'opp' ? '?' : opp.toFixed(2)} ÷{' '}
                      {hiddenSide === 'hyp' ? '?' : hyp.toFixed(2)}
                      {!useTrigNames && (
                        <span className="text-slate-400"> = {baseOpp.toFixed(2)} ÷ 5.00</span>
                      )}
                    </>
                  ) : (
                    <span>Opposite ÷ Hypotenuse (lengths hidden)</span>
                  )}
                </div>
              </div>
              <div className="font-mono-num text-xl font-bold text-slate-900">
                {showSideValues ? sinVal.toFixed(3) : 'O / H'}
              </div>
            </button>

            {/* A / H — Cosine */}
            <button
              type="button"
              onClick={() => setRatioFocus(ratioFocus === 'cos' ? 'all' : 'cos')}
              className={`w-full text-left flex items-center justify-between gap-3 px-4 py-3 rounded-xl border transition-all ${
                ratioFocus === 'cos'
                  ? 'bg-teal-50/60 border-teal-500 ring-1 ring-teal-300'
                  : ratioFocus !== 'all'
                    ? 'bg-slate-50/50 border-slate-200 opacity-50 hover:opacity-85'
                    : 'bg-slate-50 border-slate-200 hover:border-slate-300'
              }`}
            >
              <div>
                <div className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                  {useTrigNames ? <MathDisplay expr={`\\cos(${angle}^\\circ)`} /> : <span>Ratio 2:</span>}
                  <span>=</span>
                  <span className="text-[var(--side-adj)] font-bold">A</span>
                  <span>/</span>
                  <span className="text-[var(--side-hyp)] font-bold">H</span>
                </div>
                <div className="font-mono-num text-xs text-slate-500 mt-0.5">
                  {showSideValues ? (
                    <>
                      {hiddenSide === 'adj' ? '?' : adj.toFixed(2)} ÷{' '}
                      {hiddenSide === 'hyp' ? '?' : hyp.toFixed(2)}
                      {!useTrigNames && (
                        <span className="text-slate-400"> = {baseAdj.toFixed(2)} ÷ 5.00</span>
                      )}
                    </>
                  ) : (
                    <span>Adjacent ÷ Hypotenuse (lengths hidden)</span>
                  )}
                </div>
              </div>
              <div className="font-mono-num text-xl font-bold text-slate-900">
                {showSideValues ? cosVal.toFixed(3) : 'A / H'}
              </div>
            </button>

            {/* O / A — Tangent */}
            <button
              type="button"
              onClick={() => setRatioFocus(ratioFocus === 'tan' ? 'all' : 'tan')}
              className={`w-full text-left flex items-center justify-between gap-3 px-4 py-3 rounded-xl border transition-all ${
                ratioFocus === 'tan'
                  ? 'bg-amber-50/60 border-amber-400 ring-1 ring-amber-300'
                  : ratioFocus !== 'all'
                    ? 'bg-slate-50/50 border-slate-200 opacity-50 hover:opacity-85'
                    : 'bg-slate-50 border-slate-200 hover:border-slate-300'
              }`}
            >
              <div>
                <div className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                  {useTrigNames ? <MathDisplay expr={`\\tan(${angle}^\\circ)`} /> : <span>Ratio 3:</span>}
                  <span>=</span>
                  <span className="text-[var(--side-opp)] font-bold">O</span>
                  <span>/</span>
                  <span className="text-[var(--side-adj)] font-bold">A</span>
                </div>
                <div className="font-mono-num text-xs text-slate-500 mt-0.5">
                  {showSideValues ? (
                    <>
                      {hiddenSide === 'opp' ? '?' : opp.toFixed(2)} ÷{' '}
                      {hiddenSide === 'adj' ? '?' : adj.toFixed(2)}
                      {!useTrigNames && (
                        <span className="text-slate-400">
                          {' '}
                          = {baseOpp.toFixed(2)} ÷ {baseAdj.toFixed(2)}
                        </span>
                      )}
                    </>
                  ) : (
                    <span>Opposite ÷ Adjacent (lengths hidden)</span>
                  )}
                </div>
              </div>
              <div className="font-mono-num text-xl font-bold text-slate-900">
                {showSideValues ? tanVal.toFixed(3) : 'O / A'}
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
