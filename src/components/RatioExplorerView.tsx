import React, { useState } from 'react';
import { ArrowLeft, Columns2, Eye, EyeOff, Layers, RotateCcw, RotateCw } from 'lucide-react';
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
  label: string;
  defaultSeparated: boolean;
}[] = [
  {
    id: 'standard',
    shortLabel: 'Nested',
    label: 'Standard · Nested at Shared θ',
    defaultSeparated: false,
  },
  {
    id: 'mirrored',
    shortLabel: 'Reflected',
    label: 'Reflected · Separated Pair',
    defaultSeparated: true,
  },
  {
    id: 'rotated90',
    shortLabel: 'Rotated 90°',
    label: 'Rotated 90° · Separated Pair',
    defaultSeparated: true,
  },
  {
    id: 'inverted',
    shortLabel: 'Inverted',
    label: 'Inverted · Separated Pair',
    defaultSeparated: true,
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

function outwardLabel(p: Point, q: Point, third: Point, dist: number): Point {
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
  return { x: mx + nx * dist, y: my + ny * dist };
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
  const lx = A.x + (r + 18) * Math.cos(mid);
  const ly = A.y + (r + 18) * Math.sin(mid) + 4;
  return {
    fillD: `M ${A.x.toFixed(1)} ${A.y.toFixed(1)} L ${sx.toFixed(1)} ${sy.toFixed(1)} A ${r.toFixed(1)} ${r.toFixed(1)} 0 0 ${sweep} ${ex.toFixed(1)} ${ey.toFixed(1)} Z`,
    strokeD: `M ${sx.toFixed(1)} ${sy.toFixed(1)} A ${r.toFixed(1)} ${r.toFixed(1)} 0 0 ${sweep} ${ex.toFixed(1)} ${ey.toFixed(1)}`,
    lx,
    ly,
  };
}

/**
 * Builds nested (shared-vertex) triangle coordinates for any orientation when Nested mode is active.
 */
function buildNestedGeometry(
  orientation: TriangleOrientation,
  pAdj: number,
  pOpp: number
): TrianglePoints {
  if (orientation === 'inverted') {
    const A = { x: 122, y: 66 };
    const C = { x: A.x + pAdj, y: A.y };
    const B = { x: C.x, y: C.y + pOpp };
    return { A, B, C };
  }
  if (orientation === 'mirrored') {
    const A = { x: 518, y: 274 };
    const C = { x: A.x - pAdj, y: A.y };
    const B = { x: C.x, y: C.y - pOpp };
    return { A, B, C };
  }
  if (orientation === 'rotated90') {
    const A = { x: 200, y: 276 };
    const C = { x: A.x, y: A.y - pAdj };
    const B = { x: C.x + pOpp, y: C.y };
    return { A, B, C };
  }
  // 'standard' nested: theta at bottom-left, 90° at bottom-right
  const A = { x: 122, y: 274 };
  const C = { x: A.x + pAdj, y: A.y };
  const B = { x: C.x, y: C.y - pOpp };
  return { A, B, C };
}

/**
 * Builds visually separated pair geometry inside a 640x340 SVG:
 * - Left half: upright Reference Triangle (k = 1.0x)
 * - Right half: Scaled Triangle (k) in the active orientation ('standard', 'mirrored', 'rotated90', or 'inverted')
 */
function buildSeparatedPair(
  orientation: TriangleOrientation,
  baseAdj: number,
  baseOpp: number,
  scaledAdj: number,
  scaledOpp: number
): { refTri: TrianglePoints; scaledTri: TrianglePoints } {
  const refMaxW = 165;
  const refMaxH = 180;
  const rightMaxW = 195;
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

  // Left: Reference triangle centered in [45..265], bottom aligned around y=258
  const refCenterX = 152;
  const refBaseY = 258;
  const refA = { x: refCenterX - rAdj / 2, y: refBaseY };
  const refC = { x: refCenterX + rAdj / 2, y: refBaseY };
  const refB = { x: refC.x, y: refBaseY - rOpp };

  // Right: Scaled triangle centered in [365..600]
  const rightCenterX = 482;
  const rightMidY = 178;

  if (orientation === 'mirrored') {
    // Reflected horizontally: 90° at bottom-left, theta at bottom-right
    const baseY = Math.min(272, rightMidY + aOpp / 2);
    const C = { x: rightCenterX - aAdj / 2, y: baseY };
    const A = { x: rightCenterX + aAdj / 2, y: baseY };
    const B = { x: C.x, y: baseY - aOpp };
    return {
      refTri: { A: refA, B: refB, C: refC },
      scaledTri: { A, B, C },
    };
  }

  if (orientation === 'inverted') {
    // Inverted vertically: theta at top-left, 90° at top-right, B below C
    const topY = Math.max(70, rightMidY - aOpp / 2);
    const A = { x: rightCenterX - aAdj / 2, y: topY };
    const C = { x: rightCenterX + aAdj / 2, y: topY };
    const B = { x: C.x, y: topY + aOpp };
    return {
      refTri: { A: refA, B: refB, C: refC },
      scaledTri: { A, B, C },
    };
  }

  if (orientation === 'rotated90') {
    // Rotated 90°: Adjacent vertical (A bottom-left -> C top-left), Opposite horizontal (C top-left -> B top-right)
    const leftX = rightCenterX - aOpp / 2;
    const topY = rightMidY - aAdj / 2;
    const C = { x: leftX, y: topY };
    const A = { x: leftX, y: topY + aAdj };
    const B = { x: leftX + aOpp, y: topY };
    return {
      refTri: { A: refA, B: refB, C: refC },
      scaledTri: { A, B, C },
    };
  }

  // 'standard' separated: upright orientation on right side too
  const baseY = Math.min(272, rightMidY + aOpp / 2);
  const A = { x: rightCenterX - aAdj / 2, y: baseY };
  const C = { x: rightCenterX + aAdj / 2, y: baseY };
  const B = { x: C.x, y: baseY - aOpp };
  return {
    refTri: { A: refA, B: refB, C: refC },
    scaledTri: { A, B, C },
  };
}

export const RatioExplorerView: React.FC<RatioExplorerViewProps> = ({ onBack }) => {
  const [angle, setAngle] = useState<number>(37);
  const [scale, setScale] = useState<number>(1.4);
  const [ratioFocus, setRatioFocus] = useState<RatioFocus>('all');
  const [orientation, setOrientation] = useState<TriangleOrientation>('standard');
  const [separated, setSeparated] = useState<boolean>(false);
  const [useTrigNames, setUseTrigNames] = useState<boolean>(true);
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

  const selectOrientation = (next: TriangleOrientation) => {
    setOrientation(next);
    // Automatically separate the pair whenever orientation is not the nested standard state
    const meta = ORIENTATION_LIST.find((o) => o.id === next);
    setSeparated(meta ? meta.defaultSeparated : true);
  };

  const cycleOrientation = () => {
    const idx = ORIENTATION_LIST.findIndex((o) => o.id === orientation);
    const next = ORIENTATION_LIST[(idx + 1) % ORIENTATION_LIST.length].id;
    selectOrientation(next);
  };

  const currentOrientMeta =
    ORIENTATION_LIST.find((o) => o.id === orientation) ?? ORIENTATION_LIST[0];

  // Compute SVG geometry based on Separated vs Nested layout
  let nestedActive: TrianglePoints | null = null;
  let nestedGhost: TrianglePoints | null = null;
  let separatedRef: TrianglePoints | null = null;
  let separatedScaled: TrianglePoints | null = null;

  if (separated) {
    const pair = buildSeparatedPair(orientation, baseAdj, baseOpp, adj, opp);
    separatedRef = pair.refTri;
    separatedScaled = pair.scaledTri;
  } else {
    const pxPerUnit = 26;
    const rawX =
      Math.max(
        orientation === 'rotated90' ? opp : adj,
        orientation === 'rotated90' ? baseOpp : baseAdj
      ) * pxPerUnit;
    const rawY =
      Math.max(
        orientation === 'rotated90' ? adj : opp,
        orientation === 'rotated90' ? baseAdj : baseOpp
      ) * pxPerUnit;
    const fitScale = Math.min(1, 360 / Math.max(rawX, 1), 204 / Math.max(rawY, 1));
    nestedActive = buildNestedGeometry(
      orientation,
      adj * pxPerUnit * fitScale,
      opp * pxPerUnit * fitScale
    );
    nestedGhost = buildNestedGeometry(
      orientation,
      baseAdj * pxPerUnit * fitScale,
      baseOpp * pxPerUnit * fitScale
    );
  }

  const isScaled = Math.abs(scale - 1.0) > 0.01;

  const renderColourCodedTriangle = (
    tri: TrianglePoints,
    sideValues: { opp: string; adj: string; hyp: string },
    isReferenceMuted = false
  ) => {
    const angleArc = getAngleArcData(tri, isReferenceMuted ? 26 : 34);
    const oppPos = outwardLabel(tri.B, tri.C, tri.A, isReferenceMuted ? 24 : 28);
    const adjPos = outwardLabel(tri.A, tri.C, tri.B, isReferenceMuted ? 22 : 24);
    const hypPos = outwardLabel(tri.A, tri.B, tri.C, isReferenceMuted ? 22 : 24);
    const strokeW = isReferenceMuted ? 2.4 : 3.6;

    return (
      <g>
        <polygon
          points={`${tri.A.x.toFixed(1)},${tri.A.y.toFixed(1)} ${tri.C.x.toFixed(1)},${tri.C.y.toFixed(1)} ${tri.B.x.toFixed(1)},${tri.B.y.toFixed(1)}`}
          fill={isReferenceMuted ? 'rgba(100, 116, 139, 0.05)' : 'rgba(15, 23, 42, 0.03)'}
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

        {/* Side Labels */}
        <text
          x={oppPos.x.toFixed(1)}
          y={(oppPos.y + 4).toFixed(1)}
          textAnchor="middle"
          fontSize={isReferenceMuted ? '12.5' : '13.5'}
          fontWeight="700"
          fill={oppActive ? 'var(--side-opp)' : 'var(--side-dim)'}
        >
          {sideValues.opp}
        </text>

        <text
          x={adjPos.x.toFixed(1)}
          y={(adjPos.y + 4).toFixed(1)}
          textAnchor="middle"
          fontSize={isReferenceMuted ? '12.5' : '13.5'}
          fontWeight="700"
          fill={adjActive ? 'var(--side-adj)' : 'var(--side-dim)'}
        >
          {sideValues.adj}
        </text>

        <text
          x={hypPos.x.toFixed(1)}
          y={(hypPos.y + 4).toFixed(1)}
          textAnchor="middle"
          fontSize={isReferenceMuted ? '12.5' : '13.5'}
          fontWeight="700"
          fill={hypActive ? 'var(--side-hyp)' : 'var(--side-dim)'}
        >
          {sideValues.hyp}
        </text>
      </g>
    );
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 space-y-6">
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
              ? 'Toggle Sine, Cosine, or Tangent to spotlight colour-coded sides (O, A, H), and flip triangle orientation to separate the pair and prove side names depend only on angle θ.'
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

      {/* Stage Controls Strip: Sine/Cosine/Tangent Toggle + Orientation & Layout Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3">
        {/* Sine / Cosine / Tangent Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Ratio Focus:</span>
          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/75 rounded-lg"
            role="tablist"
            aria-label="Toggle Sine, Cosine, or Tangent"
          >
            {(
              [
                { id: 'all', label: 'All Sides' },
                { id: 'sin', label: useTrigNames ? 'Sine (O / H)' : 'O / H' },
                { id: 'cos', label: useTrigNames ? 'Cosine (A / H)' : 'A / H' },
                { id: 'tan', label: useTrigNames ? 'Tangent (O / A)' : 'O / A' },
              ] as { id: RatioFocus; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={ratioFocus === opt.id}
                onClick={() => setRatioFocus(opt.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  ratioFocus === opt.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Orientation Toggle + Nested/Separated Layout Switch */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/75 rounded-lg"
            role="tablist"
            aria-label="Select triangle orientation"
          >
            {ORIENTATION_LIST.map((o) => (
              <button
                key={o.id}
                type="button"
                role="tab"
                aria-selected={orientation === o.id}
                onClick={() => selectOrientation(o.id)}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  orientation === o.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {o.shortLabel}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={cycleOrientation}
            title="Flip to next triangle orientation"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:border-teal-600 hover:text-teal-800 transition-colors whitespace-nowrap"
          >
            <RotateCw className="w-3.5 h-3.5 text-teal-700" />
            Flip Orientation
          </button>

          <button
            type="button"
            onClick={() => setSeparated((v) => !v)}
            title="Toggle between separated side-by-side pair and nested shared vertex"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:border-teal-600 transition-colors whitespace-nowrap"
          >
            {separated ? (
              <>
                <Columns2 className="w-3.5 h-3.5 text-teal-700" />
                Separated Pair
              </>
            ) : (
              <>
                <Layers className="w-3.5 h-3.5 text-teal-700" />
                Nested Pair
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setAngle(37);
              setScale(1.4);
              setRatioFocus('all');
              setOrientation('standard');
              setSeparated(false);
              setHiddenSide('none');
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Two-Zone Sandbox Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.45fr_1fr] gap-7 items-start">
        {/* Left Zone: Interactive Colour-Coded Triangle Stage */}
        <div className="space-y-4">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 md:p-5">
            {/* Consistent CSS-Variable Colour Legend for O, A, H */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-2 border-b border-slate-200/80 text-xs font-semibold">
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
                {separated ? `${currentOrientMeta.shortLabel} · Separated` : `${currentOrientMeta.shortLabel} · Nested`}
              </span>
            </div>

            <svg
              viewBox="0 0 640 340"
              className="w-full h-auto block"
              role="img"
              aria-label={`Interactive colour-coded similar triangle pair at ${angle} degrees, scale ${scale.toFixed(1)}, orientation ${currentOrientMeta.shortLabel}`}
            >
              {separated && separatedRef && separatedScaled ? (
                /* SEPARATED PAIR MODE */
                <g>
                  <text
                    x="152"
                    y="24"
                    textAnchor="middle"
                    fontSize="12.5"
                    fontWeight="700"
                    fill="var(--svg-muted)"
                  >
                    Reference Triangle (k = 1.0×)
                  </text>
                  <text
                    x="482"
                    y="24"
                    textAnchor="middle"
                    fontSize="12.5"
                    fontWeight="700"
                    fill="var(--svg-accent)"
                  >
                    Scaled Triangle (k = {scale.toFixed(1)}×)
                  </text>

                  {/* Center divider + similarity symbol */}
                  <line
                    x1="312"
                    y1="44"
                    x2="312"
                    y2="316"
                    stroke="var(--svg-grid)"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                  />
                  <rect
                    x="286"
                    y="152"
                    width="52"
                    height="46"
                    rx="10"
                    fill="#F8FAFC"
                    stroke="var(--svg-grid)"
                    strokeWidth="1.2"
                  />
                  <text
                    x="312"
                    y="174"
                    textAnchor="middle"
                    fontSize="20"
                    fontWeight="700"
                    fill="var(--svg-ink)"
                  >
                    ∼
                  </text>
                  <text
                    x="312"
                    y="191"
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
                    {
                      opp: `O₁=${baseOpp.toFixed(2)}`,
                      adj: `A₁=${baseAdj.toFixed(2)}`,
                      hyp: `H₁=5.00`,
                    },
                    true
                  )}

                  {/* Right: Scaled & Re-Oriented Triangle */}
                  {renderColourCodedTriangle(
                    separatedScaled,
                    {
                      opp: hiddenSide === 'opp' ? 'O = ?' : `O=${opp.toFixed(2)}`,
                      adj: hiddenSide === 'adj' ? 'A = ?' : `A=${adj.toFixed(2)}`,
                      hyp: hiddenSide === 'hyp' ? 'H = ?' : `H=${hyp.toFixed(2)}`,
                    },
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
                      {
                        opp: hiddenSide === 'opp' ? 'O = ?' : `O = ${opp.toFixed(2)} cm`,
                        adj: hiddenSide === 'adj' ? 'A = ?' : `A = ${adj.toFixed(2)} cm`,
                        hyp: hiddenSide === 'hyp' ? 'H = ?' : `H = ${hyp.toFixed(2)} cm`,
                      },
                      false
                    )}

                    <text
                      x="624"
                      y="24"
                      textAnchor="end"
                      fontSize="12"
                      fill="var(--svg-muted)"
                    >
                      Dashed nested outline = reference triangle (k = 1.0×: O₁={baseOpp.toFixed(2)}, A₁={baseAdj.toFixed(2)}, H₁=5.00 cm)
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

          {/* Live Constant Ratio Readouts (using matching CSS variable colours) */}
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

            {/* O / H */}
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
                  {hiddenSide === 'opp' ? '?' : opp.toFixed(2)} ÷{' '}
                  {hiddenSide === 'hyp' ? '?' : hyp.toFixed(2)}
                  {!useTrigNames && (
                    <span className="text-slate-400"> = {baseOpp.toFixed(2)} ÷ 5.00</span>
                  )}
                </div>
              </div>
              <div className="font-mono-num text-xl font-bold text-slate-900">
                {sinVal.toFixed(3)}
              </div>
            </button>

            {/* A / H */}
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
                  {hiddenSide === 'adj' ? '?' : adj.toFixed(2)} ÷{' '}
                  {hiddenSide === 'hyp' ? '?' : hyp.toFixed(2)}
                  {!useTrigNames && (
                    <span className="text-slate-400"> = {baseAdj.toFixed(2)} ÷ 5.00</span>
                  )}
                </div>
              </div>
              <div className="font-mono-num text-xl font-bold text-slate-900">
                {cosVal.toFixed(3)}
              </div>
            </button>

            {/* O / A */}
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
                  {hiddenSide === 'opp' ? '?' : opp.toFixed(2)} ÷{' '}
                  {hiddenSide === 'adj' ? '?' : adj.toFixed(2)}
                  {!useTrigNames && (
                    <span className="text-slate-400">
                      {' '}
                      = {baseOpp.toFixed(2)} ÷ {baseAdj.toFixed(2)}
                    </span>
                  )}
                </div>
              </div>
              <div className="font-mono-num text-xl font-bold text-slate-900">
                {tanVal.toFixed(3)}
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
