import React, { useState } from 'react';
import { ArrowLeft, RotateCcw } from 'lucide-react';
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

export const RatioExplorerView: React.FC<RatioExplorerViewProps> = ({ onBack }) => {
  const [angle, setAngle] = useState<number>(37);
  const [scale, setScale] = useState<number>(1.0);

  const rad = (angle * Math.PI) / 180;
  // Base hypotenuse = 5 cm so 37°/53° show clean ~3-4-5 cm right triangles
  const hyp = 5 * scale;
  const opp = hyp * Math.sin(rad);
  const adj = hyp * Math.cos(rad);

  const sinVal = Math.sin(rad);
  const cosVal = Math.cos(rad);
  const tanVal = Math.tan(rad);

  // SVG coordinate projection (keeping k=1.0 ghost triangle visible for direct visual comparison)
  const pxPerUnit = 28;
  const ax = 48;
  const ay = 266;

  const gAdj = 5 * Math.cos(rad) * pxPerUnit;
  const gOpp = 5 * Math.sin(rad) * pxPerUnit;

  const curAdj = adj * pxPerUnit;
  const curOpp = opp * pxPerUnit;

  const maxX = Math.max(ax + curAdj + 74, ax + gAdj + 74);
  const minY = Math.min(ay - curOpp - 38, ay - gOpp - 38);
  const fitScale = Math.min(1, 440 / (maxX - 18), 252 / (ay - minY));

  const pAdj = curAdj * fitScale;
  const pOpp = curOpp * fitScale;
  const pgAdj = gAdj * fitScale;
  const pgOpp = gOpp * fitScale;

  const cx = ax + pAdj;
  const cy = ay;
  const bx = cx;
  const by = cy - pOpp;

  const r = Math.min(40, pAdj * 0.45);
  const arcX2 = ax + r * Math.cos(rad);
  const arcY2 = ay - r * Math.sin(rad);
  const labelAng = rad / 2;
  const lx = ax + (r + 20) * Math.cos(labelAng);
  const ly = ay - (r + 17) * Math.sin(labelAng) + 4;

  const mx = (ax + bx) / 2;
  const my = (ay + by) / 2;
  const nx = -Math.sin(rad);
  const ny = -Math.cos(rad);

  const isScaled = Math.abs(scale - 1.0) > 0.01;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-6 border-b border-slate-100">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-teal-700 mb-1.5">
            Interactive Classroom Warm-Up · Similar Right Triangles
          </p>
          <h1 className="font-serif-display text-2xl md:text-3xl font-bold text-slate-900 [text-wrap:balance]">
            Why Do Similar Right Triangles Create Trig Ratios?
          </h1>
          <p className="mt-2 text-sm md:text-[15px] text-slate-600 leading-relaxed">
            Project this before introducing tangent, sine, or cosine. Drag the{' '}
            <strong className="text-slate-900">Scale Factor (k)</strong> slider while keeping the
            angle fixed and ask: <em>“Which numbers change, and which numbers refuse to budge?”</em>
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setAngle(37);
              setScale(1.0);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Strings
          </button>
        </div>
      </div>

      {/* Two-Zone Sandbox Layout (60% Interactive Stage / 40% Control & Concept Deck) */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-7 items-start">
        {/* Left Zone: Interactive Triangle Stage */}
        <div className="space-y-4">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 md:p-5">
            <svg
              viewBox="0 0 500 315"
              className="w-full h-auto block"
              role="img"
              aria-label={`Interactive similar right triangle with angle ${angle} degrees and scale factor ${scale.toFixed(1)}`}
            >
              {/* Coordinate Axes */}
              <line x1="22" y1={ay} x2="482" y2={ay} stroke="var(--svg-grid)" strokeWidth="1.4" />
              <line x1={ax} y1="18" x2={ax} y2="290" stroke="var(--svg-grid)" strokeWidth="1.4" />

              {/* Ghost Reference Triangle (k = 1.0) */}
              <polygon
                points={`${ax},${ay} ${(ax + pgAdj).toFixed(1)},${ay} ${(ax + pgAdj).toFixed(1)},${(ay - pgOpp).toFixed(1)}`}
                fill="none"
                stroke="var(--svg-muted)"
                strokeWidth="1.6"
                strokeDasharray="6 4"
                opacity="0.6"
              />

              {/* Active Scaled Triangle */}
              <polygon
                points={`${ax},${ay} ${cx.toFixed(1)},${cy} ${bx.toFixed(1)},${by.toFixed(1)}`}
                fill="var(--svg-accent-fill)"
                stroke="var(--svg-ink)"
                strokeWidth="2.6"
                strokeLinejoin="round"
              />

              {/* Right Angle Marker */}
              <polyline
                points={`${(cx - 13).toFixed(1)},${cy} ${(cx - 13).toFixed(1)},${cy - 13} ${cx.toFixed(1)},${cy - 13}`}
                fill="none"
                stroke="var(--svg-ink)"
                strokeWidth="1.8"
              />

              {/* Reference Angle Arc */}
              <path
                d={`M ${ax} ${ay} L ${(ax + r).toFixed(1)} ${ay} A ${r.toFixed(1)} ${r.toFixed(1)} 0 0 0 ${arcX2.toFixed(1)} ${arcY2.toFixed(1)} Z`}
                fill="var(--svg-warm-fill)"
              />
              <path
                d={`M ${(ax + r).toFixed(1)} ${ay} A ${r.toFixed(1)} ${r.toFixed(1)} 0 0 0 ${arcX2.toFixed(1)} ${arcY2.toFixed(1)}`}
                fill="none"
                stroke="var(--svg-warm)"
                strokeWidth="2.4"
              />
              <text
                x={lx.toFixed(1)}
                y={ly.toFixed(1)}
                fontSize="14.5"
                fontWeight="700"
                fill="var(--svg-warm)"
              >
                {angle}°
              </text>

              {/* Dynamic Metric Side Lengths */}
              <text
                x={((ax + cx) / 2).toFixed(1)}
                y={ay + 24}
                textAnchor="middle"
                fontSize="14"
                fontWeight="700"
                fill="var(--svg-ink)"
              >
                adj = {adj.toFixed(2)} cm
              </text>
              <text
                x={(cx + 10).toFixed(1)}
                y={((cy + by) / 2 + 5).toFixed(1)}
                fontSize="14"
                fontWeight="700"
                fill="var(--svg-accent)"
              >
                opp = {opp.toFixed(2)} cm
              </text>
              <text
                x={(mx + nx * 28).toFixed(1)}
                y={(my + ny * 20).toFixed(1)}
                textAnchor="middle"
                fontSize="14"
                fontWeight="700"
                fill="var(--svg-ink)"
              >
                hyp = {hyp.toFixed(2)} cm
              </text>

              <text x="484" y="26" textAnchor="end" fontSize="11.5" fill="var(--svg-muted)">
                Dashed outline = base triangle (k = 1.0×)
              </text>
            </svg>
          </div>

          {/* Contextual Notice Prompt */}
          <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3.5 text-sm text-slate-700 flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong className="text-slate-900">Classroom Check:</strong>{' '}
              {isScaled
                ? `All three side lengths scaled by ${scale.toFixed(1)}×, yet every ratio for ${angle}° stayed locked.`
                : `Slide Scale Factor (k) away from 1.0× to enlarge or shrink the triangle while holding θ = ${angle}° fixed.`}
            </span>
            <span className="font-mono-num text-xs font-semibold text-teal-800 whitespace-nowrap">
              {isScaled ? `Scaled ${scale.toFixed(1)}× · Ratios Invariant` : 'Base Size (k = 1.0×)'}
            </span>
          </div>
        </div>

        {/* Right Zone: Control & Ratio Readout Deck */}
        <div className="space-y-6">
          {/* Angle Slider + Anchor Presets */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label htmlFor="expAngle" className="text-sm font-semibold text-slate-900">
                Reference Angle (<MathDisplay expr="\theta" />)
              </label>
              <span className="font-mono-num text-sm font-bold text-teal-800 bg-teal-50 border border-teal-200/80 px-2.5 py-0.5 rounded-md">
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
              <span className="font-mono-num text-sm font-bold text-amber-800 bg-amber-50 border border-amber-200/80 px-2.5 py-0.5 rounded-md">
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

          {/* Live Constant Ratio Readouts */}
          <div className="space-y-2.5 pt-4 border-t border-slate-100">
            <div className="text-xs font-semibold text-slate-500">
              Constant Ratios for {angle}° (Opposite / Adjacent / Hypotenuse)
            </div>

            <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <div className="text-sm font-semibold text-slate-900">
                  <MathDisplay expr={`\\sin(${angle}^\\circ) = \\dfrac{\\text{opp}}{\\text{hyp}}`} />
                </div>
                <div className="font-mono-num text-xs text-slate-500 mt-0.5">
                  {opp.toFixed(2)} cm ÷ {hyp.toFixed(2)} cm
                </div>
              </div>
              <div className="font-mono-num text-xl font-bold text-teal-800">
                {sinVal.toFixed(3)}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <div className="text-sm font-semibold text-slate-900">
                  <MathDisplay expr={`\\cos(${angle}^\\circ) = \\dfrac{\\text{adj}}{\\text{hyp}}`} />
                </div>
                <div className="font-mono-num text-xs text-slate-500 mt-0.5">
                  {adj.toFixed(2)} cm ÷ {hyp.toFixed(2)} cm
                </div>
              </div>
              <div className="font-mono-num text-xl font-bold text-teal-800">
                {cosVal.toFixed(3)}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <div className="text-sm font-semibold text-slate-900">
                  <MathDisplay expr={`\\tan(${angle}^\\circ) = \\dfrac{\\text{opp}}{\\text{adj}}`} />
                </div>
                <div className="font-mono-num text-xs text-slate-500 mt-0.5">
                  {opp.toFixed(2)} cm ÷ {adj.toFixed(2)} cm
                </div>
              </div>
              <div className="font-mono-num text-xl font-bold text-teal-800">
                {tanVal.toFixed(3)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
