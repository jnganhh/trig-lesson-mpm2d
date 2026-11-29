import React from 'react';
import { DiagramSpec, RatioFocus, TriangleOrientation } from '../types';

interface Point {
  x: number;
  y: number;
}

function outwardLabelPos(p: Point, q: Point, third: Point, dist: number): Point {
  const mx = (p.x + q.x) / 2;
  const my = (p.y + q.y) / 2;
  const dx = q.x - p.x;
  const dy = q.y - p.y;
  const len = Math.hypot(dx, dy) || 1;
  let nx = -dy / len;
  let ny = dx / len;
  // Flip if pointing toward the interior (third vertex)
  if (nx * (third.x - mx) + ny * (third.y - my) > 0) {
    nx = -nx;
    ny = -ny;
  }
  return { x: mx + nx * dist, y: my + ny * dist };
}

function getRightTriangleVertices(
  orientation: TriangleOrientation,
  ratio: number
): { A: Point; B: Point; C: Point } {
  // C = right angle, A = reference angle theta, B = complementary angle
  // Adjacent = AC, Opposite = BC, Hypotenuse = AB
  const clamped = Math.min(Math.max(ratio, 0.45), 1.35);
  const legW = 166;
  const legH = Math.min(116, Math.max(66, legW * clamped * 0.72));

  if (orientation === 'mirrored') {
    // Right angle bottom-left, theta bottom-right
    return {
      C: { x: 76, y: 158 },
      A: { x: 76 + legW, y: 158 },
      B: { x: 76, y: 158 - legH },
    };
  }
  if (orientation === 'rotated90') {
    // Right angle top-right, theta top-left (flipped vertically across horizontal)
    return {
      C: { x: 232, y: 42 },
      A: { x: 232 - legW, y: 42 },
      B: { x: 232, y: 42 + legH },
    };
  }
  if (orientation === 'inverted') {
    // Right angle top-left, theta bottom-left (rotated so adjacent is vertical!)
    const vAdj = Math.min(116, Math.max(82, 108));
    const hOpp = Math.min(160, Math.max(68, vAdj * clamped));
    return {
      C: { x: 78, y: 44 },
      A: { x: 78, y: 44 + vAdj },
      B: { x: 78 + hOpp, y: 44 },
    };
  }
  // 'standard': Right angle bottom-right, theta bottom-left
  return {
    C: { x: 234, y: 158 },
    A: { x: 234 - legW, y: 158 },
    B: { x: 234, y: 158 - legH },
  };
}

function isSideActive(role: 'opp' | 'adj' | 'hyp', focus: RatioFocus): boolean {
  if (focus === 'all') return true;
  if (focus === 'sin') return role === 'opp' || role === 'hyp';
  if (focus === 'cos') return role === 'adj' || role === 'hyp';
  return role === 'opp' || role === 'adj';
}

export type SideRole = 'opp' | 'adj' | 'hyp';
export type GeometricHintType = 'parallel' | 'equalAngles' | 'oppositeSightline';

interface GeometryDiagramProps {
  spec?: DiagramSpec | null;
  className?: string;
  selectedSides?: SideRole[];
  onToggleSide?: (side: SideRole) => void;
  geometricHint?: GeometricHintType;
}

export const GeometryDiagram: React.FC<GeometryDiagramProps> = ({
  spec,
  className = '',
  selectedSides,
  onToggleSide,
  geometricHint,
}) => {
  if (!spec) return null;

  if (spec.type === 'rightTriangle') {
    const ratio = spec.visualRatio ?? 0.75;
    const orientation: TriangleOrientation = spec.orientation ?? 'standard';
    const focus: RatioFocus = spec.focusRatio ?? 'all';
    const colorCoded = Boolean(spec.colorCodeSides);

    let { A, B, C } = getRightTriangleVertices(orientation, ratio);

    // Support legacy anglePos === 'top' when no custom orientation is set
    if (spec.anglePos === 'top' && !spec.orientation) {
      const tmp = A;
      A = B;
      B = tmp;
    }

    // Right angle square at C
    const uCA = {
      x: (A.x - C.x) / (Math.hypot(A.x - C.x, A.y - C.y) || 1),
      y: (A.y - C.y) / (Math.hypot(A.x - C.x, A.y - C.y) || 1),
    };
    const uCB = {
      x: (B.x - C.x) / (Math.hypot(B.x - C.x, B.y - C.y) || 1),
      y: (B.y - C.y) / (Math.hypot(B.x - C.x, B.y - C.y) || 1),
    };
    const sq = 13;
    const sq1 = { x: C.x + uCA.x * sq, y: C.y + uCA.y * sq };
    const sq2 = { x: C.x + (uCA.x + uCB.x) * sq, y: C.y + (uCA.y + uCB.y) * sq };
    const sq3 = { x: C.x + uCB.x * sq, y: C.y + uCB.y * sq };

    // Reference angle arc at A
    let angleNode: React.ReactNode = null;
    if (spec.angle) {
      const a1 = Math.atan2(C.y - A.y, C.x - A.x);
      const a2 = Math.atan2(B.y - A.y, B.x - A.x);
      const delta = Math.atan2(Math.sin(a2 - a1), Math.cos(a2 - a1));
      const r = 30;
      const sx = A.x + r * Math.cos(a1);
      const sy = A.y + r * Math.sin(a1);
      const ex = A.x + r * Math.cos(a2);
      const ey = A.y + r * Math.sin(a2);
      const sweep = delta > 0 ? 1 : 0;
      const mid = a1 + delta / 2;
      const lx = A.x + (r + 18) * Math.cos(mid);
      const ly = A.y + (r + 18) * Math.sin(mid) + 4;

      angleNode = (
        <g>
          <path
            d={`M ${A.x} ${A.y} L ${sx.toFixed(1)} ${sy.toFixed(1)} A ${r} ${r} 0 0 ${sweep} ${ex.toFixed(1)} ${ey.toFixed(1)} Z`}
            fill="var(--svg-warm-fill)"
          />
          <path
            d={`M ${sx.toFixed(1)} ${sy.toFixed(1)} A ${r} ${r} 0 0 ${sweep} ${ex.toFixed(1)} ${ey.toFixed(1)}`}
            fill="none"
            stroke="var(--svg-warm)"
            strokeWidth="2.2"
          />
          <text
            x={lx.toFixed(1)}
            y={ly.toFixed(1)}
            textAnchor="middle"
            fontSize="13.5"
            fontWeight="700"
            fill="var(--svg-warm)"
          >
            {spec.angle}
          </text>
        </g>
      );
    }

    // Label positions (always strictly outward)
    // Note: if legacy anglePos === 'top', keep opp/adj mapped to original visual legs
    const oppPts: [Point, Point, Point] =
      spec.anglePos === 'top' && !spec.orientation ? [A, C, B] : [B, C, A];
    const adjPts: [Point, Point, Point] =
      spec.anglePos === 'top' && !spec.orientation ? [B, C, A] : [A, C, B];
    const hypPts: [Point, Point, Point] = [A, B, C];

    const oppPos = outwardLabelPos(oppPts[0], oppPts[1], oppPts[2], 24);
    const adjPos = outwardLabelPos(adjPts[0], adjPts[1], adjPts[2], 22);
    const hypPos = outwardLabelPos(hypPts[0], hypPts[1], hypPts[2], 20);

    const hasSelectionMode = Array.isArray(selectedSides) && selectedSides.length > 0;
    const oppSelected = hasSelectionMode ? selectedSides.includes('opp') : false;
    const adjSelected = hasSelectionMode ? selectedSides.includes('adj') : false;
    const hypSelected = hasSelectionMode ? selectedSides.includes('hyp') : false;

    const oppActive = hasSelectionMode ? oppSelected : isSideActive('opp', focus);
    const adjActive = hasSelectionMode ? adjSelected : isSideActive('adj', focus);
    const hypActive = hasSelectionMode ? hypSelected : isSideActive('hyp', focus);

    const oppUseColor = colorCoded || oppSelected;
    const adjUseColor = colorCoded || adjSelected;
    const hypUseColor = colorCoded || hypSelected;

    const oppStroke = oppUseColor
      ? oppActive
        ? 'var(--side-opp)'
        : 'var(--side-dim)'
      : hasSelectionMode
        ? 'var(--side-dim)'
        : 'var(--svg-ink)';
    const adjStroke = adjUseColor
      ? adjActive
        ? 'var(--side-adj)'
        : 'var(--side-dim)'
      : hasSelectionMode
        ? 'var(--side-dim)'
        : 'var(--svg-ink)';
    const hypStroke = hypUseColor
      ? hypActive
        ? 'var(--side-hyp)'
        : 'var(--side-dim)'
      : hasSelectionMode
        ? 'var(--side-dim)'
        : 'var(--svg-ink)';

    const oppText = oppUseColor
      ? oppActive
        ? 'var(--side-opp)'
        : 'var(--side-dim)'
      : spec.highlight === 'opp'
        ? 'var(--svg-accent)'
        : hasSelectionMode
          ? 'var(--side-dim)'
          : 'var(--svg-ink)';
    const adjText = adjUseColor
      ? adjActive
        ? 'var(--side-adj)'
        : 'var(--side-dim)'
      : spec.highlight === 'adj'
        ? 'var(--svg-accent)'
        : hasSelectionMode
          ? 'var(--side-dim)'
          : 'var(--svg-ink)';
    const hypText = hypUseColor
      ? hypActive
        ? 'var(--side-hyp)'
        : 'var(--side-dim)'
      : spec.highlight === 'hyp'
        ? 'var(--svg-accent)'
        : hasSelectionMode
          ? 'var(--side-dim)'
          : 'var(--svg-ink)';

    const interactive = Boolean(onToggleSide);

    const renderEdgeGroup = (
      role: SideRole,
      pts: [Point, Point, Point],
      labelPos: Point,
      labelVal: string | undefined,
      prefixLetter: 'O' | 'A' | 'H',
      roleName: string,
      strokeColor: string,
      textColor: string,
      isActive: boolean,
      isSelected: boolean,
      useColor: boolean
    ) => {
      const handleActivate = () => {
        if (onToggleSide) onToggleSide(role);
      };

      const strokeW = isSelected ? 4.2 : useColor && isActive ? 3.2 : useColor || hasSelectionMode ? 1.6 : 2.3;
      const isDashed = (useColor || hasSelectionMode) && !isActive;
      const displayLabel = labelVal
        ? colorCoded || isSelected
          ? `${prefixLetter}: ${labelVal}`
          : labelVal
        : isSelected
          ? `${prefixLetter}`
          : undefined;

      return (
        <g
          key={role}
          onClick={interactive ? handleActivate : undefined}
          onKeyDown={
            interactive
              ? (e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleActivate();
                  }
                }
              : undefined
          }
          role={interactive ? 'button' : undefined}
          tabIndex={interactive ? 0 : undefined}
          aria-pressed={interactive ? isSelected : undefined}
          aria-label={
            interactive
              ? `${roleName} side${labelVal ? ` (${labelVal})` : ''} — click to ${isSelected ? 'remove from' : 'add to'} active terms`
              : undefined
          }
          className={interactive ? 'cursor-pointer group focus:outline-none' : undefined}
        >
          {/* Soft selection halo when selected */}
          {isSelected && (
            <line
              x1={pts[0].x}
              y1={pts[0].y}
              x2={pts[1].x}
              y2={pts[1].y}
              stroke={strokeColor}
              strokeWidth="10"
              strokeLinecap="round"
              opacity="0.2"
            />
          )}

          {/* Visible triangle edge */}
          <line
            x1={pts[0].x}
            y1={pts[0].y}
            x2={pts[1].x}
            y2={pts[1].y}
            stroke={strokeColor}
            strokeWidth={strokeW}
            strokeDasharray={isDashed ? '4 4' : undefined}
            strokeLinecap="round"
            className={interactive ? 'transition-all duration-150' : undefined}
          />

          {/* Generous invisible hit-target for effortless mouse/touch clicking */}
          {interactive && (
            <line
              x1={pts[0].x}
              y1={pts[0].y}
              x2={pts[1].x}
              y2={pts[1].y}
              stroke="transparent"
              strokeWidth="22"
              strokeLinecap="round"
            />
          )}

          {displayLabel && (
            <text
              x={labelPos.x.toFixed(1)}
              y={(labelPos.y + 4).toFixed(1)}
              textAnchor="middle"
              fontSize="13.5"
              fontWeight="700"
              fill={textColor}
              style={
                interactive
                  ? {
                      paintOrder: 'stroke',
                      stroke: '#F8FAFC',
                      strokeWidth: '3.5px',
                      strokeLinejoin: 'round',
                    }
                  : undefined
              }
            >
              {displayLabel}
            </text>
          )}
        </g>
      );
    };

    // Optional geometric relationship hint markings (parallel chevrons, AA equal angles, or sightlines)
    let hintOverlay: React.ReactNode = null;
    if (geometricHint) {
      const renderChevron = (p: Point, q: Point, shift: number, color: string, key: string) => {
        const dx = q.x - p.x;
        const dy = q.y - p.y;
        const len = Math.hypot(dx, dy) || 1;
        const ux = dx / len;
        const uy = dy / len;
        const nx = -uy;
        const ny = ux;
        const cx = (p.x + q.x) / 2 + ux * shift;
        const cy = (p.y + q.y) / 2 + uy * shift;
        const back = 6;
        const wing = 5.5;
        const p1 = { x: cx - ux * back + nx * wing, y: cy - uy * back + ny * wing };
        const p2 = { x: cx, y: cy };
        const p3 = { x: cx - ux * back - nx * wing, y: cy - uy * back - ny * wing };
        return (
          <polyline
            key={key}
            points={`${p1.x.toFixed(1)},${p1.y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)} ${p3.x.toFixed(1)},${p3.y.toFixed(1)}`}
            fill="none"
            stroke={color}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        );
      };

      const renderDashedArrow = (
        from: Point,
        to: Point,
        trimStart: number,
        trimEnd: number,
        color: string,
        key: string
      ) => {
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const len = Math.hypot(dx, dy) || 1;
        if (len <= trimStart + trimEnd + 8) return null;
        const ux = dx / len;
        const uy = dy / len;
        const nx = -uy;
        const ny = ux;
        const sx = from.x + ux * trimStart;
        const sy = from.y + uy * trimStart;
        const ex = to.x - ux * trimEnd;
        const ey = to.y - uy * trimEnd;
        const head = 7;
        const wing = 4.5;
        const h1 = { x: ex - ux * head + nx * wing, y: ey - uy * head + ny * wing };
        const h2 = { x: ex - ux * head - nx * wing, y: ey - uy * head - ny * wing };
        return (
          <g key={key} pointerEvents="none">
            <line
              x1={sx.toFixed(1)}
              y1={sy.toFixed(1)}
              x2={ex.toFixed(1)}
              y2={ey.toFixed(1)}
              stroke={color}
              strokeWidth="1.9"
              strokeDasharray="4 3"
              strokeLinecap="round"
            />
            <polyline
              points={`${h1.x.toFixed(1)},${h1.y.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)} ${h2.x.toFixed(1)},${h2.y.toFixed(1)}`}
              fill="none"
              stroke={color}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        );
      };

      if (geometricHint === 'equalAngles') {
        // Complementary angle arc at B (double arc) + tick on angle A + shaded 90° box at C
        const b1 = Math.atan2(C.y - B.y, C.x - B.x);
        const b2 = Math.atan2(A.y - B.y, A.x - B.x);
        const bDelta = Math.atan2(Math.sin(b2 - b1), Math.cos(b2 - b1));
        const bSweep = bDelta > 0 ? 1 : 0;
        const r1 = 22;
        const r2 = 27;
        const bMid = b1 + bDelta / 2;
        const parsedAngle = spec.angle ? parseInt(spec.angle, 10) : NaN;
        const compLabel = !Number.isNaN(parsedAngle) ? `${90 - parsedAngle}°` : '90°−θ';
        const blx = B.x + (r2 + 16) * Math.cos(bMid);
        const bly = B.y + (r2 + 16) * Math.sin(bMid) + 4;

        // Single congruence tick on angle A arc (r = 30)
        const a1 = Math.atan2(C.y - A.y, C.x - A.x);
        const a2 = Math.atan2(B.y - A.y, B.x - A.x);
        const aDelta = Math.atan2(Math.sin(a2 - a1), Math.cos(a2 - a1));
        const aMid = a1 + aDelta / 2;

        hintOverlay = (
          <g pointerEvents="none">
            {/* Highlighted 90° square */}
            <polygon
              points={`${C.x.toFixed(1)},${C.y.toFixed(1)} ${sq1.x.toFixed(1)},${sq1.y.toFixed(1)} ${sq2.x.toFixed(1)},${sq2.y.toFixed(1)} ${sq3.x.toFixed(1)},${sq3.y.toFixed(1)}`}
              fill="rgba(15, 118, 110, 0.18)"
            />
            {/* Congruence tick on angle A */}
            <line
              x1={(A.x + 26 * Math.cos(aMid)).toFixed(1)}
              y1={(A.y + 26 * Math.sin(aMid)).toFixed(1)}
              x2={(A.x + 34 * Math.cos(aMid)).toFixed(1)}
              y2={(A.y + 34 * Math.sin(aMid)).toFixed(1)}
              stroke="var(--svg-warm)"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            {/* Double arc at complementary vertex B */}
            <path
              d={`M ${B.x} ${B.y} L ${(B.x + r2 * Math.cos(b1)).toFixed(1)} ${(B.y + r2 * Math.sin(b1)).toFixed(1)} A ${r2} ${r2} 0 0 ${bSweep} ${(B.x + r2 * Math.cos(b2)).toFixed(1)} ${(B.y + r2 * Math.sin(b2)).toFixed(1)} Z`}
              fill="rgba(13, 148, 136, 0.14)"
            />
            <path
              d={`M ${(B.x + r1 * Math.cos(b1)).toFixed(1)} ${(B.y + r1 * Math.sin(b1)).toFixed(1)} A ${r1} ${r1} 0 0 ${bSweep} ${(B.x + r1 * Math.cos(b2)).toFixed(1)} ${(B.y + r1 * Math.sin(b2)).toFixed(1)}`}
              fill="none"
              stroke="var(--svg-accent)"
              strokeWidth="1.8"
            />
            <path
              d={`M ${(B.x + r2 * Math.cos(b1)).toFixed(1)} ${(B.y + r2 * Math.sin(b1)).toFixed(1)} A ${r2} ${r2} 0 0 ${bSweep} ${(B.x + r2 * Math.cos(b2)).toFixed(1)} ${(B.y + r2 * Math.sin(b2)).toFixed(1)}`}
              fill="none"
              stroke="var(--svg-accent)"
              strokeWidth="1.8"
            />
            <text
              x={blx.toFixed(1)}
              y={bly.toFixed(1)}
              textAnchor="middle"
              fontSize="11.5"
              fontWeight="700"
              fill="var(--svg-accent)"
              style={{
                paintOrder: 'stroke',
                stroke: '#F8FAFC',
                strokeWidth: '3px',
                strokeLinejoin: 'round',
              }}
            >
              {compLabel}
            </text>
          </g>
        );
      } else if (geometricHint === 'parallel') {
        // Matching parallel chevrons on Opposite (double chevron) and Adjacent (single chevron)
        hintOverlay = (
          <g pointerEvents="none">
            <polygon
              points={`${C.x.toFixed(1)},${C.y.toFixed(1)} ${sq1.x.toFixed(1)},${sq1.y.toFixed(1)} ${sq2.x.toFixed(1)},${sq2.y.toFixed(1)} ${sq3.x.toFixed(1)},${sq3.y.toFixed(1)}`}
              fill="rgba(15, 118, 110, 0.16)"
            />
            {renderChevron(C, B, -3, 'var(--side-opp)', 'opp-chev-1')}
            {renderChevron(C, B, 4, 'var(--side-opp)', 'opp-chev-2')}
            {renderChevron(A, C, 2, 'var(--side-adj)', 'adj-chev-1')}
          </g>
        );
      } else if (geometricHint === 'oppositeSightline') {
        // Sightline arrow from θ across to Opposite midpoint + arrow from 90° across to Hypotenuse midpoint
        const oppMid = { x: (oppPts[0].x + oppPts[1].x) / 2, y: (oppPts[0].y + oppPts[1].y) / 2 };
        const hypMid = { x: (hypPts[0].x + hypPts[1].x) / 2, y: (hypPts[0].y + hypPts[1].y) / 2 };
        hintOverlay = (
          <g pointerEvents="none">
            <polygon
              points={`${C.x.toFixed(1)},${C.y.toFixed(1)} ${sq1.x.toFixed(1)},${sq1.y.toFixed(1)} ${sq2.x.toFixed(1)},${sq2.y.toFixed(1)} ${sq3.x.toFixed(1)},${sq3.y.toFixed(1)}`}
              fill="rgba(79, 70, 229, 0.14)"
            />
            {renderDashedArrow(A, oppMid, 36, 12, 'var(--side-opp)', 'opp-sight')}
            {renderDashedArrow(C, hypMid, 18, 12, 'var(--side-hyp)', 'hyp-sight')}
          </g>
        );
      }
    }

    return (
      <svg
        viewBox="0 0 320 206"
        className={`w-full h-auto block select-none ${className}`}
        role="img"
        aria-label="Right triangle geometric diagram"
      >
        <polygon
          points={`${A.x},${A.y} ${C.x},${C.y} ${B.x},${B.y}`}
          fill="var(--svg-accent-fill)"
          stroke="none"
        />

        {/* Right angle box */}
        <polyline
          points={`${sq1.x.toFixed(1)},${sq1.y.toFixed(1)} ${sq2.x.toFixed(1)},${sq2.y.toFixed(1)} ${sq3.x.toFixed(1)},${sq3.y.toFixed(1)}`}
          fill="none"
          stroke="var(--svg-ink)"
          strokeWidth="1.6"
        />

        {angleNode}
        {hintOverlay}

        {/* Interactive / Colour-coded Opposite, Adjacent, and Hypotenuse edges */}
        {renderEdgeGroup(
          'opp',
          oppPts,
          oppPos,
          spec.opp,
          'O',
          'Opposite',
          oppStroke,
          oppText,
          oppActive,
          oppSelected,
          oppUseColor
        )}
        {renderEdgeGroup(
          'adj',
          adjPts,
          adjPos,
          spec.adj,
          'A',
          'Adjacent',
          adjStroke,
          adjText,
          adjActive,
          adjSelected,
          adjUseColor
        )}
        {renderEdgeGroup(
          'hyp',
          hypPts,
          hypPos,
          spec.hyp,
          'H',
          'Hypotenuse',
          hypStroke,
          hypText,
          hypActive,
          hypSelected,
          hypUseColor
        )}
      </svg>
    );
  }

  if (spec.type === 'nestedTriangles') {
    const ax = 26;
    const ay = 158;
    const c2x = 258;
    const c2y = 158;
    const b2x = 258;
    const b2y = 32;
    const t = 0.44;
    const c1x = ax + (c2x - ax) * t;
    const b1y = ay + (b2y - ay) * t;

    return (
      <svg
        viewBox="0 0 318 202"
        className={`w-full h-auto block ${className}`}
        role="img"
        aria-label="Nested similar right triangles diagram"
      >
        <polygon
          points={`${ax},${ay} ${c2x},${c2y} ${b2x},${b2y}`}
          fill="rgba(100,116,139,0.06)"
          stroke="var(--svg-ink)"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <polygon
          points={`${ax},${ay} ${c1x},${ay} ${c1x},${b1y}`}
          fill="var(--svg-accent-fill)"
          stroke="var(--svg-accent)"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        <polyline
          points={`${c1x - 11},${ay} ${c1x - 11},${ay - 11} ${c1x},${ay - 11}`}
          fill="none"
          stroke="var(--svg-accent)"
          strokeWidth="1.6"
        />
        <polyline
          points={`${c2x - 12},${ay} ${c2x - 12},${ay - 12} ${c2x},${ay - 12}`}
          fill="none"
          stroke="var(--svg-ink)"
          strokeWidth="1.6"
        />
        <path
          d={`M ${ax + 26} ${ay} A 26 26 0 0 0 ${ax + 22.8} ${ay - 12.4}`}
          fill="none"
          stroke="var(--svg-warm)"
          strokeWidth="2.2"
        />
        {spec.innerOpp && (
          <text
            x={c1x + 7}
            y={(ay + b1y) / 2 + 5}
            fontSize="14"
            fontWeight="700"
            fill="var(--svg-accent)"
          >
            {spec.innerOpp}
          </text>
        )}
        {spec.outerOpp && (
          <text
            x={c2x + 10}
            y={(ay + b2y) / 2 + 5}
            fontSize="14.5"
            fontWeight="700"
            fill="var(--svg-ink)"
          >
            {spec.outerOpp}
          </text>
        )}
        {spec.innerAdj && (
          <text
            x={(ax + c1x) / 2}
            y={ay + 18}
            textAnchor="middle"
            fontSize="14"
            fontWeight="700"
            fill="var(--svg-accent)"
          >
            {spec.innerAdj}
          </text>
        )}
        {spec.outerExtraAdj && (
          <text
            x={(c1x + c2x) / 2}
            y={ay + 18}
            textAnchor="middle"
            fontSize="14"
            fontWeight="700"
            fill="var(--svg-warm)"
          >
            {spec.outerExtraAdj}
          </text>
        )}
        {spec.outerFullAdj && (
          <g>
            <path
              d={`M ${ax} ${ay + 24} L ${ax} ${ay + 30} L ${c2x} ${ay + 30} L ${c2x} ${ay + 24}`}
              fill="none"
              stroke="var(--svg-muted)"
              strokeWidth="1.5"
            />
            <text
              x={(ax + c2x) / 2}
              y={ay + 44}
              textAnchor="middle"
              fontSize="13.5"
              fontWeight="700"
              fill="var(--svg-ink)"
            >
              {spec.outerFullAdj}
            </text>
          </g>
        )}
      </svg>
    );
  }

  if (spec.type === 'similarPair') {
    const s1 = spec.t1 || {};
    const s2 = spec.t2 || {};

    return (
      <svg
        viewBox="0 0 338 182"
        className={`w-full h-auto block ${className}`}
        role="img"
        aria-label="Pair of similar right triangles"
      >
        <polygon
          points="24,142 114,142 114,74"
          fill="var(--svg-accent-fill)"
          stroke="var(--svg-ink)"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <polyline
          points="103,142 103,131 114,131"
          fill="none"
          stroke="var(--svg-ink)"
          strokeWidth="1.5"
        />
        <path
          d="M 46 142 A 22 22 0 0 0 41.6 128.7"
          fill="none"
          stroke="var(--svg-warm)"
          strokeWidth="2.2"
        />
        <text
          x="69"
          y="160"
          textAnchor="middle"
          fontSize="14"
          fontWeight="700"
          fill="var(--svg-ink)"
        >
          {s1.b || ''}
        </text>
        <text x="122" y="112" fontSize="14" fontWeight="700" fill="var(--svg-ink)">
          {s1.a || ''}
        </text>

        {spec.rotated ? (
          <g>
            <polygon
              points="185,44 300,44 185,154"
              fill="var(--svg-warm-fill)"
              stroke="var(--svg-ink)"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <polyline
              points="185,57 198,57 198,44"
              fill="none"
              stroke="var(--svg-ink)"
              strokeWidth="1.5"
            />
            <path
              d="M 185 130 A 24 24 0 0 0 202.3 137.4"
              fill="none"
              stroke="var(--svg-warm)"
              strokeWidth="2.2"
            />
            <text
              x="242"
              y="34"
              textAnchor="middle"
              fontSize="14.5"
              fontWeight="700"
              fill="var(--svg-accent)"
            >
              {s2.a || ''}
            </text>
            <text
              x="176"
              y="102"
              textAnchor="end"
              fontSize="14.5"
              fontWeight="700"
              fill="var(--svg-ink)"
            >
              {s2.b || ''}
            </text>
          </g>
        ) : (
          <g>
            <polygon
              points="165,148 295,148 295,48"
              fill="var(--svg-warm-fill)"
              stroke="var(--svg-ink)"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <polyline
              points="282,148 282,135 295,135"
              fill="none"
              stroke="var(--svg-ink)"
              strokeWidth="1.5"
            />
            <path
              d="M 191 148 A 26 26 0 0 0 185.6 132.1"
              fill="none"
              stroke="var(--svg-warm)"
              strokeWidth="2.2"
            />
            <text
              x="230"
              y="166"
              textAnchor="middle"
              fontSize="14.5"
              fontWeight="700"
              fill="var(--svg-ink)"
            >
              {s2.b || ''}
            </text>
            <text
              x="304"
              y="103"
              fontSize="14.5"
              fontWeight="700"
              fill="var(--svg-accent)"
            >
              {s2.a || ''}
            </text>
          </g>
        )}
      </svg>
    );
  }

  if (spec.type === 'altitudeTriangle') {
    const ax = 26;
    const ay = 148;
    const bx = 286;
    const by = 148;
    const dx = 110;
    const cy = 26.4;

    return (
      <svg
        viewBox="0 0 315 182"
        className={`w-full h-auto block ${className}`}
        role="img"
        aria-label="Right triangle with altitude to hypotenuse"
      >
        <polygon
          points={`${ax},${ay} ${bx},${by} ${dx},${cy}`}
          fill="var(--svg-accent-fill)"
          stroke="var(--svg-ink)"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        <line
          x1={dx}
          y1={cy}
          x2={dx}
          y2={ay}
          stroke="var(--svg-accent)"
          strokeWidth="2.4"
          strokeDasharray="5 3"
        />
        <polyline
          points={`${dx - 11},${ay} ${dx - 11},${ay - 11} ${dx},${ay - 11}`}
          fill="none"
          stroke="var(--svg-ink)"
          strokeWidth="1.6"
        />
        <polyline
          points={`${dx - 7},${cy + 10.2} ${dx + 3.2},${cy + 17.2} ${dx + 10.2},${cy + 7}`}
          fill="none"
          stroke="var(--svg-ink)"
          strokeWidth="1.6"
        />
        <text
          x={(ax + dx) / 2}
          y={ay + 20}
          textAnchor="middle"
          fontSize="14.5"
          fontWeight="700"
          fill="var(--svg-ink)"
        >
          {spec.seg1 || ''}
        </text>
        <text
          x={(dx + bx) / 2}
          y={ay + 20}
          textAnchor="middle"
          fontSize="14.5"
          fontWeight="700"
          fill="var(--svg-ink)"
        >
          {spec.seg2 || ''}
        </text>
        <text
          x={dx + 10}
          y={(cy + ay) / 2 + 5}
          fontSize="15"
          fontWeight="700"
          fill="var(--svg-accent)"
        >
          {spec.alt || 'h'}
        </text>
      </svg>
    );
  }

  if (spec.type === 'ratioTable') {
    const cols = spec.cols || [];
    const colW = 240 / Math.max(cols.length, 2);
    const startX = 48;

    return (
      <svg
        viewBox="0 0 305 132"
        className={`w-full h-auto block ${className}`}
        role="img"
        aria-label="Proportional ratio table"
      >
        <rect
          x="10"
          y="26"
          width="280"
          height="86"
          rx="8"
          fill="var(--svg-accent-fill)"
          stroke="var(--svg-ink)"
          strokeWidth="1.8"
        />
        <line
          x1="10"
          y1="69"
          x2="290"
          y2="69"
          stroke="var(--svg-ink)"
          strokeWidth="1.8"
        />
        <text
          x="29"
          y="54"
          textAnchor="middle"
          fontSize="12"
          fontWeight="700"
          fill="var(--svg-muted)"
        >
          {spec.row1 || 'A'}
        </text>
        <text
          x="29"
          y="96"
          textAnchor="middle"
          fontSize="12"
          fontWeight="700"
          fill="var(--svg-muted)"
        >
          {spec.row2 || 'B'}
        </text>
        {cols.map((c, i) => {
          const x = startX + i * colW;
          const isLast = i === cols.length - 1;
          return (
            <g key={i}>
              <line
                x1={x}
                y1="26"
                x2={x}
                y2="112"
                stroke="var(--svg-grid)"
                strokeWidth="1.5"
              />
              <text
                x={x + colW / 2}
                y="58"
                textAnchor="middle"
                fontSize="15"
                fontWeight="700"
                fill={isLast ? 'var(--svg-accent)' : 'var(--svg-ink)'}
              >
                {c[0]}
              </text>
              <text
                x={x + colW / 2}
                y="99"
                textAnchor="middle"
                fontSize="15"
                fontWeight="700"
                fill={isLast ? 'var(--svg-warm)' : 'var(--svg-ink)'}
              >
                {c[1]}
              </text>
            </g>
          );
        })}
      </svg>
    );
  }

  return null;
};
