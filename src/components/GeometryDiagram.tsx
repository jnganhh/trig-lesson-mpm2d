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

interface GeometryDiagramProps {
  spec?: DiagramSpec | null;
  className?: string;
}

export const GeometryDiagram: React.FC<GeometryDiagramProps> = ({ spec, className = '' }) => {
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

    const oppActive = isSideActive('opp', focus);
    const adjActive = isSideActive('adj', focus);
    const hypActive = isSideActive('hyp', focus);

    const oppStroke = colorCoded
      ? oppActive
        ? 'var(--side-opp)'
        : 'var(--side-dim)'
      : 'var(--svg-ink)';
    const adjStroke = colorCoded
      ? adjActive
        ? 'var(--side-adj)'
        : 'var(--side-dim)'
      : 'var(--svg-ink)';
    const hypStroke = colorCoded
      ? hypActive
        ? 'var(--side-hyp)'
        : 'var(--side-dim)'
      : 'var(--svg-ink)';

    const oppText = colorCoded
      ? oppActive
        ? 'var(--side-opp)'
        : 'var(--side-dim)'
      : spec.highlight === 'opp'
        ? 'var(--svg-accent)'
        : 'var(--svg-ink)';
    const adjText = colorCoded
      ? adjActive
        ? 'var(--side-adj)'
        : 'var(--side-dim)'
      : spec.highlight === 'adj'
        ? 'var(--svg-accent)'
        : 'var(--svg-ink)';
    const hypText = colorCoded
      ? hypActive
        ? 'var(--side-hyp)'
        : 'var(--side-dim)'
      : spec.highlight === 'hyp'
        ? 'var(--svg-accent)'
        : 'var(--svg-ink)';

    return (
      <svg
        viewBox="0 0 320 206"
        className={`w-full h-auto block ${className}`}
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

        {/* Individual edges for crisp O / A / H colour-coding */}
        <line
          x1={oppPts[0].x}
          y1={oppPts[0].y}
          x2={oppPts[1].x}
          y2={oppPts[1].y}
          stroke={oppStroke}
          strokeWidth={colorCoded && oppActive ? 3.2 : colorCoded ? 1.6 : 2.3}
          strokeDasharray={colorCoded && !oppActive ? '4 4' : undefined}
          strokeLinecap="round"
        />
        <line
          x1={adjPts[0].x}
          y1={adjPts[0].y}
          x2={adjPts[1].x}
          y2={adjPts[1].y}
          stroke={adjStroke}
          strokeWidth={colorCoded && adjActive ? 3.2 : colorCoded ? 1.6 : 2.3}
          strokeDasharray={colorCoded && !adjActive ? '4 4' : undefined}
          strokeLinecap="round"
        />
        <line
          x1={hypPts[0].x}
          y1={hypPts[0].y}
          x2={hypPts[1].x}
          y2={hypPts[1].y}
          stroke={hypStroke}
          strokeWidth={colorCoded && hypActive ? 3.2 : colorCoded ? 1.6 : 2.3}
          strokeDasharray={colorCoded && !hypActive ? '4 4' : undefined}
          strokeLinecap="round"
        />

        {spec.opp && (
          <text
            x={oppPos.x.toFixed(1)}
            y={(oppPos.y + 4).toFixed(1)}
            textAnchor="middle"
            fontSize="13.5"
            fontWeight="700"
            fill={oppText}
          >
            {colorCoded ? `O: ${spec.opp}` : spec.opp}
          </text>
        )}
        {spec.adj && (
          <text
            x={adjPos.x.toFixed(1)}
            y={(adjPos.y + 4).toFixed(1)}
            textAnchor="middle"
            fontSize="13.5"
            fontWeight="700"
            fill={adjText}
          >
            {colorCoded ? `A: ${spec.adj}` : spec.adj}
          </text>
        )}
        {spec.hyp && (
          <text
            x={hypPos.x.toFixed(1)}
            y={(hypPos.y + 4).toFixed(1)}
            textAnchor="middle"
            fontSize="13.5"
            fontWeight="700"
            fill={hypText}
          >
            {colorCoded ? `H: ${spec.hyp}` : spec.hyp}
          </text>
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
          fill="var(--svg-reference-fill)"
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
