import React from 'react';
import { DiagramSpec } from '../types';

interface GeometryDiagramProps {
  spec?: DiagramSpec | null;
  className?: string;
}

export const GeometryDiagram: React.FC<GeometryDiagramProps> = ({ spec, className = '' }) => {
  if (!spec) return null;

  if (spec.type === 'rightTriangle') {
    const ratio = Math.min(Math.max(spec.visualRatio ?? 0.75, 0.45), 1.35);
    const ax = 42;
    const ay = 162;
    const baseW = 186;
    const cx = ax + baseW;
    const cy = ay;
    const height = Math.min(126, Math.max(66, baseW * ratio * 0.72));
    const bx = cx;
    const by = cy - height;

    // Hypotenuse label offset perpendicular up-left
    const mx = (ax + bx) / 2;
    const my = (ay + by) / 2;
    const hLen = Math.hypot(bx - ax, by - ay);
    const nx = (by - ay) / hLen;
    const ny = -(bx - ax) / hLen;
    const hx = mx + nx * 20;
    const hy = my + ny * 20;

    const oppColor = spec.highlight === 'opp' ? 'var(--svg-accent)' : 'var(--svg-ink)';
    const adjColor = spec.highlight === 'adj' ? 'var(--svg-accent)' : 'var(--svg-ink)';
    const hypColor = spec.highlight === 'hyp' ? 'var(--svg-accent)' : 'var(--svg-ink)';

    // Angle arc calculation
    let angleNode: React.ReactNode = null;
    if (spec.anglePos === 'top' && spec.angle) {
      const r = 28;
      const dx = ax - bx;
      const dy = ay - by;
      const len = Math.hypot(dx, dy);
      const x1 = bx;
      const y1 = by + r;
      const x2 = bx + (dx / len) * r;
      const y2 = by + (dy / len) * r;
      angleNode = (
        <g>
          <path
            d={`M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`}
            fill="none"
            stroke="var(--svg-warm)"
            strokeWidth="2.2"
          />
          <text
            x={bx - 34}
            y={by + 42}
            fontSize="13.5"
            fontWeight="700"
            fill="var(--svg-warm)"
          >
            {spec.angle}
          </text>
        </g>
      );
    } else if (spec.angle) {
      const r = 34;
      const dx = bx - ax;
      const dy = by - ay;
      const len = Math.hypot(dx, dy);
      const x1 = ax + r;
      const y1 = ay;
      const x2 = ax + (dx / len) * r;
      const y2 = ay + (dy / len) * r;
      const midAng = Math.atan2(dy, dx) / 2;
      const lx = ax + Math.cos(midAng) * (r + 19);
      const ly = ay + Math.sin(midAng) * (r + 17) + 4;
      angleNode = (
        <g>
          <path
            d={`M ${ax} ${ay} L ${x1} ${y1} A ${r} ${r} 0 0 0 ${x2.toFixed(1)} ${y2.toFixed(1)} Z`}
            fill="var(--svg-warm-fill)"
          />
          <path
            d={`M ${x1} ${y1} A ${r} ${r} 0 0 0 ${x2.toFixed(1)} ${y2.toFixed(1)}`}
            fill="none"
            stroke="var(--svg-warm)"
            strokeWidth="2.2"
          />
          <text
            x={lx.toFixed(1)}
            y={ly.toFixed(1)}
            fontSize="13.5"
            fontWeight="700"
            fill="var(--svg-warm)"
          >
            {spec.angle}
          </text>
        </g>
      );
    }

    return (
      <svg
        viewBox="0 0 308 194"
        className={`w-full h-auto block ${className}`}
        role="img"
        aria-label="Right triangle geometric diagram"
      >
        <polygon
          points={`${ax},${ay} ${cx},${cy} ${bx},${by}`}
          fill="var(--svg-accent-fill)"
          stroke="var(--svg-ink)"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        <polyline
          points={`${cx - 14},${cy} ${cx - 14},${cy - 14} ${cx},${cy - 14}`}
          fill="none"
          stroke="var(--svg-ink)"
          strokeWidth="1.7"
        />
        {angleNode}
        {spec.opp && (
          <text
            x={cx + 10}
            y={(cy + by) / 2 + 5}
            fontSize="14.5"
            fontWeight="700"
            fill={oppColor}
          >
            {spec.opp}
          </text>
        )}
        {spec.adj && (
          <text
            x={(ax + cx) / 2}
            y={cy + 21}
            textAnchor="middle"
            fontSize="14.5"
            fontWeight="700"
            fill={adjColor}
          >
            {spec.adj}
          </text>
        )}
        {spec.hyp && (
          <text
            x={hx.toFixed(1)}
            y={hy.toFixed(1)}
            textAnchor="middle"
            fontSize="14.5"
            fontWeight="700"
            fill={hypColor}
          >
            {spec.hyp}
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
        {/* Left smaller triangle */}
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

        {/* Right larger triangle (optionally rotated) */}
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
