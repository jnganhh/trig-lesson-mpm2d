import React, { useMemo, useState } from 'react';
import {
  Check,
  Code2,
  Eye,
  EyeOff,
  FileText,
  Printer,
  RefreshCw,
  RotateCw,
  Sparkles,
} from 'lucide-react';
import { TriangleOrientation, TrigRatioType, UnknownTarget } from '../types';
import {
  AnglePool,
  exportPracticeSetToLatex,
  generatePracticeProblem,
  generatePracticeSet,
  PracticeConfig,
  PracticeMode,
  PracticeProblem,
} from '../utils/practiceGenerator';
import { MathDisplay, RichMathText } from './MathDisplay';
import { GeometryDiagram } from './GeometryDiagram';

interface PracticeViewProps {
  onNotify: (msg: string) => void;
}

const ORIENTATION_CYCLE: { id: TriangleOrientation | 'random'; label: string }[] = [
  { id: 'random', label: 'Random Rotation' },
  { id: 'standard', label: 'Standard' },
  { id: 'mirrored', label: 'Mirrored' },
  { id: 'rotated90', label: 'Flipped' },
  { id: 'inverted', label: 'Rotated 90°' },
];

export const PracticeView: React.FC<PracticeViewProps> = ({ onNotify }) => {
  const [config, setConfig] = useState<PracticeConfig>({
    mode: 'similar',
    ratioFilter: 'mixed',
    unknownFilter: 'mixed',
    anglePool: 'friendly',
    orientation: 'random',
  });

  const [subView, setSubView] = useState<'interactive' | 'worksheet'>('interactive');
  const [showTriangle, setShowTriangle] = useState(true);
  const [problem, setProblem] = useState<PracticeProblem>(() =>
    generatePracticeProblem({
      mode: 'similar',
      ratioFilter: 'mixed',
      unknownFilter: 'mixed',
      anglePool: 'friendly',
      orientation: 'random',
    })
  );

  // Interactive check state
  const [studentInput, setStudentInput] = useState('');
  const [feedback, setFeedback] = useState<{
    status: 'correct' | 'trap' | 'incorrect';
    message: string;
  } | null>(null);
  const [revealedSteps, setRevealedSteps] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const [attemptCount, setAttemptCount] = useState(0);

  // Worksheet generator state
  const [sheetCount, setSheetCount] = useState<number>(8);
  const [sheetProblems, setSheetProblems] = useState<PracticeProblem[]>(() =>
    generatePracticeSet(
      {
        mode: 'similar',
        ratioFilter: 'mixed',
        unknownFilter: 'mixed',
        anglePool: 'friendly',
        orientation: 'random',
      },
      8
    )
  );
  const [showSheetAnswers, setShowSheetAnswers] = useState(false);
  const [copiedLatex, setCopiedLatex] = useState(false);

  const regenerateInteractive = (nextCfg: PracticeConfig = config) => {
    setProblem(generatePracticeProblem(nextCfg));
    setStudentInput('');
    setFeedback(null);
    setRevealedSteps(0);
  };

  const regenerateWorksheet = (nextCfg: PracticeConfig = config, count: number = sheetCount) => {
    setSheetProblems(generatePracticeSet(nextCfg, count));
  };

  const updateConfig = (patch: Partial<PracticeConfig>) => {
    const nextCfg = { ...config, ...patch };
    setConfig(nextCfg);
    if (subView === 'interactive') {
      regenerateInteractive(nextCfg);
    } else {
      regenerateWorksheet(nextCfg, sheetCount);
    }
  };

  const cycleOrientation = () => {
    const idx = ORIENTATION_CYCLE.findIndex((o) => o.id === config.orientation);
    const next = ORIENTATION_CYCLE[(idx + 1) % ORIENTATION_CYCLE.length].id;
    updateConfig({ orientation: next });
  };

  const handleCheckAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = studentInput.trim().replace(/[°cm\s]/gi, '');
    const numeric = Number(cleaned);
    if (!cleaned || Number.isNaN(numeric)) {
      setFeedback({
        status: 'incorrect',
        message: 'Enter a number (for example, 12.5 or 37) to check your solution.',
      });
      return;
    }

    setAttemptCount((c) => c + 1);
    const tolerance = problem.unknown === 'angle' ? 1.0 : Math.max(0.12, Math.abs(problem.exactAnswer) * 0.015);

    if (Math.abs(numeric - problem.exactAnswer) <= tolerance) {
      setSolvedCount((c) => c + 1);
      setFeedback({
        status: 'correct',
        message:
          problem.unknown === 'angle'
            ? `Spot on! θ ≈ ${problem.exactAnswer}°.`
            : `Correct! x ≈ ${problem.exactAnswer} cm.`,
      });
      setRevealedSteps(problem.steps.length);
      return;
    }

    if (
      problem.commonTrapValue !== undefined &&
      Math.abs(numeric - problem.commonTrapValue) <= Math.max(0.25, Math.abs(problem.commonTrapValue) * 0.03)
    ) {
      setFeedback({
        status: 'trap',
        message:
          problem.commonTrapMessage ||
          'Check whether you should multiply or divide to isolate the unknown.',
      });
      return;
    }

    setFeedback({
      status: 'incorrect',
      message:
        'Not quite yet. Try revealing Step 1 below to double-check your ratio setup, then test your answer again.',
    });
  };

  const handleCopyWorksheetLatex = async () => {
    const title =
      config.mode === 'similar'
        ? 'Similar Right Triangles Practice (No Trig)'
        : 'Trigonometric Ratios Practice';
    const latex = exportPracticeSetToLatex(sheetProblems, title);
    try {
      await navigator.clipboard.writeText(latex);
      setCopiedLatex(true);
      onNotify('Copied worksheet LaTeX to clipboard');
      setTimeout(() => setCopiedLatex(false), 1800);
    } catch {
      onNotify('Could not copy automatically — use Print Worksheet instead');
    }
  };

  const orientationLabel = useMemo(
    () => ORIENTATION_CYCLE.find((o) => o.id === config.orientation)?.label ?? 'Random',
    [config.orientation]
  );

  const ratioBadgeText = (r: TrigRatioType) => {
    if (r === 'sin') return config.mode === 'trig' ? 'Sine (O/H)' : 'O / H';
    if (r === 'cos') return config.mode === 'trig' ? 'Cosine (A/H)' : 'A / H';
    return config.mode === 'trig' ? 'Tangent (O/A)' : 'O / A';
  };

  const unknownBadgeText = (u: UnknownTarget) => {
    if (u === 'numerator') return 'Unknown in Numerator';
    if (u === 'denominator') return 'Unknown in Denominator';
    return 'Unknown Angle (θ)';
  };

  return (
    <div className="space-y-6 print-only-full">
      {/* Header + Mode Switcher */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 md:p-7 space-y-5 no-print">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-teal-700 mb-1.5">
              Classroom Practice &amp; Discovery Studio · MPM2D
            </p>
            <h1 className="font-serif-display text-2xl md:text-3xl font-bold text-slate-900 [text-wrap:balance]">
              {config.mode === 'similar'
                ? 'Explore & Solve Using Similar Triangles (No Trig Required)'
                : 'Practice Solving Primary Trig Equations'}
            </h1>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              {config.mode === 'similar'
                ? 'Students solve for missing sides (numerator or denominator) and discover unknown angles purely by scaling a colour-coded Reference Similar Triangle—building deep conceptual readiness before sin, cos, and tan.'
                : 'Generate unlimited practice equations like 1/x = sin 30° or x/2 = sin 48° with unknowns in the numerator, denominator, or angle θ, with instant diagnostic feedback.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Sub-view Switch: Interactive vs Practice Sheet */}
            <div
              className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
              role="tablist"
              aria-label="Practice format"
            >
              <button
                type="button"
                role="tab"
                aria-selected={subView === 'interactive'}
                onClick={() => setSubView('interactive')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  subView === 'interactive'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                Interactive Studio
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={subView === 'worksheet'}
                onClick={() => setSubView('worksheet')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  subView === 'worksheet'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                Practice Sheet ({sheetCount})
              </button>
            </div>
          </div>
        </div>

        {/* Pedagogical Mode + Configuration Controls */}
        <div className="pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {/* 1. Approach Mode */}
          <div>
            <div className="text-xs font-semibold text-slate-500 mb-1.5">1. Method / Approach</div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  { id: 'similar', label: 'Similar Triangles' },
                  { id: 'trig', label: 'sin / cos / tan' },
                ] as { id: PracticeMode; label: string }[]
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => updateConfig({ mode: m.id })}
                  className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    config.mode === m.id
                      ? 'bg-teal-700 text-white shadow-xs'
                      : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Unknown Position */}
          <div>
            <div className="text-xs font-semibold text-slate-500 mb-1.5">2. Unknown Location</div>
            <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  { id: 'mixed', label: 'Mix' },
                  { id: 'numerator', label: 'x / a' },
                  { id: 'denominator', label: 'a / x' },
                  { id: 'angle', label: 'Angle θ' },
                ] as { id: 'mixed' | UnknownTarget; label: string }[]
              ).map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => updateConfig({ unknownFilter: u.id })}
                  className={`px-2 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    config.unknownFilter === u.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {u.label}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Side Pair / Trig Ratio */}
          <div>
            <div className="text-xs font-semibold text-slate-500 mb-1.5">
              3. {config.mode === 'trig' ? 'Trig Ratio' : 'Side Pair'}
            </div>
            <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  { id: 'mixed', label: 'Mix' },
                  { id: 'sin', label: config.mode === 'trig' ? 'sin' : 'O/H' },
                  { id: 'cos', label: config.mode === 'trig' ? 'cos' : 'A/H' },
                  { id: 'tan', label: config.mode === 'trig' ? 'tan' : 'O/A' },
                ] as { id: 'mixed' | TrigRatioType; label: string }[]
              ).map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => updateConfig({ ratioFilter: r.id })}
                  className={`px-2 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    config.ratioFilter === r.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          {/* 4. Angles + Orientation */}
          <div>
            <div className="text-xs font-semibold text-slate-500 mb-1.5">4. Angles &amp; Rotation</div>
            <div className="flex items-center gap-1.5">
              <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg flex-1">
                {(
                  [
                    { id: 'friendly', label: 'Friendly' },
                    { id: 'any', label: '18°–72°' },
                  ] as { id: AnglePool; label: string }[]
                ).map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => updateConfig({ anglePool: a.id })}
                    className={`px-2 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                      config.anglePool === a.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={cycleOrientation}
                title={`Triangle orientation: ${orientationLabel}`}
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:border-teal-600 whitespace-nowrap"
              >
                <RotateCw className="w-3.5 h-3.5 text-teal-700" />
                <span className="hidden sm:inline">{orientationLabel.split(' ')[0]}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE STUDIO */}
      {subView === 'interactive' && (
        <section className="grid grid-cols-1 lg:grid-cols-[1.25fr_1fr] gap-6 items-start">
          {/* Left: Active Problem + Diagrams */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-7 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <span className="font-semibold text-teal-700">
                  {ratioBadgeText(problem.ratio)}
                </span>
                <span aria-hidden="true">·</span>
                <span>{unknownBadgeText(problem.unknown)}</span>
                {attemptCount > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num text-slate-700">
                      Solved {solvedCount}/{attemptCount}
                    </span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2">
                {config.mode === 'trig' && (
                  <button
                    type="button"
                    onClick={() => setShowTriangle((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                  >
                    {showTriangle ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {showTriangle ? 'Hide Diagram' : 'Show Diagram'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => regenerateInteractive()}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800 transition-colors whitespace-nowrap"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Generate New Problem
                </button>
              </div>
            </div>

            {/* Prompt & Equation */}
            <div>
              <p className="text-sm md:text-[15px] text-slate-600 leading-relaxed mb-3">
                <RichMathText text={problem.prompt} />
              </p>
              <div className="bg-slate-50 border border-slate-200 rounded-xl px-6 py-5 flex items-center justify-center text-2xl md:text-3xl text-slate-900 overflow-x-auto">
                <MathDisplay expr={problem.equationLatex} />
              </div>
            </div>

            {/* Diagrams: In Similar Triangles mode, show Reference Triangle + Target Triangle side-by-side! */}
            {(config.mode === 'similar' || showTriangle) && (
              <div className="space-y-3">
                {/* O, A, H colour key */}
                <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
                  <span className="inline-flex items-center gap-1.5 text-rose-600">
                    <span className="w-3.5 h-1 rounded-full bg-rose-600 inline-block" />
                    O = Opposite
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-teal-700">
                    <span className="w-3.5 h-1 rounded-full bg-teal-600 inline-block" />
                    A = Adjacent
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-indigo-600">
                    <span className="w-3.5 h-1 rounded-full bg-indigo-600 inline-block" />
                    H = Hypotenuse
                  </span>
                </div>

                {config.mode === 'similar' && problem.unknown !== 'angle' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
                      <div className="text-xs font-semibold text-slate-500 mb-1">
                        Reference Similar Triangle ({problem.referenceTriangle.angleDeg}°)
                      </div>
                      <GeometryDiagram spec={problem.referenceTriangle.diagram} />
                    </div>
                    <div className="bg-slate-50 border border-teal-200 rounded-xl p-3.5">
                      <div className="text-xs font-semibold text-teal-800 mb-1">
                        Target Triangle (Find x)
                      </div>
                      <GeometryDiagram spec={problem.diagram} />
                    </div>
                  </div>
                ) : (
                  <div className="max-w-sm mx-auto bg-slate-50 border border-slate-200 rounded-xl p-4">
                    <GeometryDiagram spec={problem.diagram} />
                  </div>
                )}

                {/* Reference Similar Triangle Bank for Angle Discovery (without inverse trig!) */}
                {config.mode === 'similar' &&
                  problem.unknown === 'angle' &&
                  problem.referenceBank && (
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                      <div className="text-xs font-semibold text-slate-700 mb-2.5">
                        Reference Similar Right Triangles Bank (Compare O, A, and H to identify θ)
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs text-left border-collapse">
                          <thead>
                            <tr className="border-b border-slate-200 text-slate-500">
                              <th className="py-1.5 pr-3 font-semibold">Angle θ</th>
                              <th className="py-1.5 px-3 font-semibold text-rose-600">Opposite (O)</th>
                              <th className="py-1.5 px-3 font-semibold text-teal-700">Adjacent (A)</th>
                              <th className="py-1.5 px-3 font-semibold text-indigo-600">Hypotenuse (H)</th>
                              <th className="py-1.5 pl-3 font-semibold text-slate-800">
                                {ratioBadgeText(problem.ratio)}
                              </th>
                            </tr>
                          </thead>
                          <tbody className="font-mono-num divide-y divide-slate-200/70">
                            {problem.referenceBank.map((row) => {
                              const num = problem.ratio === 'cos' ? row.adj : row.opp;
                              const den = problem.ratio === 'tan' ? row.adj : row.hyp;
                              return (
                                <tr key={row.angle} className="text-slate-800">
                                  <td className="py-2 pr-3 font-bold text-amber-800">{row.angle}°</td>
                                  <td className="py-2 px-3">{row.opp} cm</td>
                                  <td className="py-2 px-3">{row.adj} cm</td>
                                  <td className="py-2 px-3">{row.hyp} cm</td>
                                  <td className="py-2 pl-3 font-semibold text-slate-900">
                                    {(num / den).toFixed(3)}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
              </div>
            )}
          </div>

          {/* Right: Student Answer Check & Step-by-Step Scaffolding */}
          <div className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h2 className="font-serif-display text-lg font-bold text-slate-900">
                Check Your Solution
              </h2>

              <form onSubmit={handleCheckAnswer} className="space-y-3">
                <div>
                  <label
                    htmlFor="studentAnswerInput"
                    className="block text-xs font-semibold text-slate-600 mb-1.5"
                  >
                    {problem.unknown === 'angle'
                      ? 'Your value for angle θ (in degrees):'
                      : 'Your value for x (in cm, rounded to 1–2 decimal places):'}
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="studentAnswerInput"
                      type="text"
                      inputMode="decimal"
                      value={studentInput}
                      onChange={(e) => setStudentInput(e.target.value)}
                      placeholder={problem.unknown === 'angle' ? 'e.g. 37' : 'e.g. 12.5'}
                      className="flex-1 px-3.5 py-2.5 rounded-lg border border-slate-300 font-mono-num text-base text-slate-900 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
                    />
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-lg bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800 transition-colors whitespace-nowrap"
                    >
                      Check
                    </button>
                  </div>
                </div>
              </form>

              {feedback && (
                <div
                  role="status"
                  className={`rounded-xl p-3.5 text-sm leading-relaxed border ${
                    feedback.status === 'correct'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : feedback.status === 'trap'
                        ? 'bg-amber-50 border-amber-300 text-amber-950'
                        : 'bg-rose-50 border-rose-200 text-rose-900'
                  }`}
                >
                  <div className="font-semibold mb-0.5">
                    {feedback.status === 'correct'
                      ? 'Correct'
                      : feedback.status === 'trap'
                        ? 'Common Algebra Trap Detected'
                        : 'Try Again'}
                  </div>
                  <p>{feedback.message}</p>
                </div>
              )}

              {/* Quick Switch to Equivalent Mode */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-500">
                <span>
                  {config.mode === 'similar'
                    ? 'Ready to connect this proportion to trig notation?'
                    : 'Want to practise this purely via similar triangles?'}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateConfig({ mode: config.mode === 'similar' ? 'trig' : 'similar' })
                  }
                  className="font-semibold text-teal-700 hover:text-teal-900 whitespace-nowrap"
                >
                  Switch Mode →
                </button>
              </div>
            </div>

            {/* Step-by-Step Scaffolding Card */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif-display text-lg font-bold text-slate-900">
                  Step-by-Step Scaffolding
                </h2>
                <div className="flex items-center gap-2">
                  {revealedSteps < problem.steps.length && (
                    <button
                      type="button"
                      onClick={() => setRevealedSteps((s) => Math.min(problem.steps.length, s + 1))}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                    >
                      Reveal Next Step
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedSteps((s) =>
                        s === problem.steps.length ? 0 : problem.steps.length
                      )
                    }
                    className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                  >
                    {revealedSteps === problem.steps.length ? 'Hide Steps' : 'Show Solution'}
                  </button>
                </div>
              </div>

              {revealedSteps === 0 ? (
                <p className="text-sm text-slate-500">
                  Work through the problem first, then click <strong>Reveal Next Step</strong> to
                  scaffold one stage at a time during class discussion.
                </p>
              ) : (
                <div className="space-y-3">
                  {problem.steps.slice(0, revealedSteps).map((step, i) => (
                    <div
                      key={i}
                      className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1.5"
                    >
                      <div className="text-xs font-semibold text-teal-800">
                        Step {i + 1}. {step.label}
                      </div>
                      <div className="text-base text-slate-900 overflow-x-auto py-0.5">
                        <MathDisplay expr={step.latex} />
                      </div>
                      {step.note && (
                        <p className="text-xs text-slate-600 leading-relaxed">
                          <RichMathText text={step.note} />
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* WORKSHEET PRACTICE SET VIEW */}
      {subView === 'worksheet' && (
        <section className="space-y-5">
          {/* Worksheet Toolbar */}
          <div className="bg-white border border-slate-200 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 no-print">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-semibold text-slate-500">Questions:</span>
              <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {[6, 8, 12].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => {
                      setSheetCount(n);
                      regenerateWorksheet(config, n);
                    }}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                      sheetCount === n
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer select-none ml-2">
                <input
                  type="checkbox"
                  checked={showSheetAnswers}
                  onChange={(e) => setShowSheetAnswers(e.target.checked)}
                  className="w-4 h-4 accent-teal-700 rounded"
                />
                Show Answer Key
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => regenerateWorksheet(config, sheetCount)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800 transition-colors whitespace-nowrap"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Generate Fresh Set
              </button>
              <button
                type="button"
                onClick={handleCopyWorksheetLatex}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                {copiedLatex ? (
                  <Check className="w-3.5 h-3.5 text-teal-700" />
                ) : (
                  <Code2 className="w-3.5 h-3.5 text-slate-500" />
                )}
                Copy LaTeX
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                <Printer className="w-3.5 h-3.5 text-slate-500" />
                Print Sheet
              </button>
            </div>
          </div>

          {/* Printable Header */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8">
            <div className="pb-4 mb-6 border-b border-slate-200 flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="font-serif-display text-2xl font-bold text-slate-900">
                  {config.mode === 'similar'
                    ? 'Similar Right Triangles Practice'
                    : 'Solving Primary Trigonometric Ratios'}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Name: ____________________________ · Date: ________________ · Round side lengths
                  to 2 decimal places and angles to the nearest degree.
                </p>
              </div>
              <span className="text-xs font-mono-num text-slate-500">
                {sheetProblems.length} Problems · MPM2D
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {sheetProblems.map((item, idx) => (
                <div
                  key={item.id}
                  className="border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-3 print-avoid-break"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span className="font-mono-num text-xs font-bold text-teal-800 bg-teal-50 border border-teal-200/80 w-6 h-6 rounded-full grid place-items-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[11px] font-medium text-slate-500 mb-1">
                          {ratioBadgeText(item.ratio)} · {unknownBadgeText(item.unknown)}
                        </div>
                        <div className="text-lg text-slate-900 py-1 overflow-x-auto">
                          <MathDisplay expr={item.equationLatex} />
                        </div>
                      </div>
                    </div>

                    <div className="w-36 shrink-0">
                      <GeometryDiagram spec={item.diagram} />
                    </div>
                  </div>

                  {config.mode === 'similar' && item.unknown !== 'angle' && (
                    <div className="text-[11px] font-mono-num text-slate-600 bg-slate-50 border border-slate-200/70 rounded-lg px-2.5 py-1.5">
                      Ref {item.referenceTriangle.angleDeg}° triangle: O={item.referenceTriangle.opp} cm, A=
                      {item.referenceTriangle.adj} cm, H={item.referenceTriangle.hyp} cm
                    </div>
                  )}

                  {showSheetAnswers && (
                    <div className="pt-2.5 border-t border-slate-100 text-xs font-semibold text-teal-800 font-mono-num">
                      Answer: {item.unknown === 'angle' ? `θ ≈ ${item.exactAnswer}°` : `x ≈ ${item.exactAnswer} cm`}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
