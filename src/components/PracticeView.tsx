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
import {
  RatioFocus,
  RightTriangleDiagram,
  TriangleOrientation,
  TrigRatioType,
  UnknownTarget,
} from '../types';
import {
  AnglePool,
  EquationSetupOption,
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

const SIDE_PAIR_CHOICES: {
  id: TrigRatioType;
  trigLabel: string;
  sidesShort: string;
  sidesFull: string;
  firstLetter: 'O' | 'A';
  secondLetter: 'H' | 'A';
}[] = [
  {
    id: 'sin',
    trigLabel: 'Sine',
    sidesShort: 'O & H',
    sidesFull: 'Opposite & Hypotenuse',
    firstLetter: 'O',
    secondLetter: 'H',
  },
  {
    id: 'cos',
    trigLabel: 'Cosine',
    sidesShort: 'A & H',
    sidesFull: 'Adjacent & Hypotenuse',
    firstLetter: 'A',
    secondLetter: 'H',
  },
  {
    id: 'tan',
    trigLabel: 'Tangent',
    sidesShort: 'O & A',
    sidesFull: 'Opposite & Adjacent',
    firstLetter: 'O',
    secondLetter: 'A',
  },
];

function sideColorClass(letter: 'O' | 'A' | 'H') {
  if (letter === 'O') return 'text-[var(--side-opp)]';
  if (letter === 'A') return 'text-[var(--side-adj)]';
  return 'text-[var(--side-hyp)]';
}

export const PracticeView: React.FC<PracticeViewProps> = ({ onNotify }) => {
  const [config, setConfig] = useState<PracticeConfig>({
    mode: 'similar',
    ratioFilter: 'mixed',
    unknownFilter: 'mixed',
    anglePool: 'friendly',
    orientation: 'random',
  });

  const [subView, setSubView] = useState<'interactive' | 'worksheet'>('interactive');
  const [showRoleHints, setShowRoleHints] = useState(false);
  const [problem, setProblem] = useState<PracticeProblem>(() =>
    generatePracticeProblem({
      mode: 'similar',
      ratioFilter: 'mixed',
      unknownFilter: 'mixed',
      anglePool: 'friendly',
      orientation: 'random',
    })
  );

  // Guided 2-step setup state: Step 1 (Choose Related Sides) -> Step 2 (Set Up Equation) -> Step 3 (Solve)
  const [chosenRatio, setChosenRatio] = useState<TrigRatioType | null>(null);
  const [sidesMatched, setSidesMatched] = useState(false);
  const [sideFeedback, setSideFeedback] = useState<{
    status: 'correct' | 'incorrect';
    message: string;
  } | null>(null);

  const [selectedEqId, setSelectedEqId] = useState<string | null>(null);
  const [equationBuilt, setEquationBuilt] = useState(false);
  const [eqFeedback, setEqFeedback] = useState<{
    status: 'correct' | 'incorrect';
    message: string;
  } | null>(null);

  // Interactive numerical check state (Step 3)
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

  const resetInteractiveProgress = () => {
    setChosenRatio(null);
    setSidesMatched(false);
    setSideFeedback(null);
    setSelectedEqId(null);
    setEquationBuilt(false);
    setEqFeedback(null);
    setStudentInput('');
    setFeedback(null);
    setRevealedSteps(0);
  };

  const regenerateInteractive = (nextCfg: PracticeConfig = config) => {
    setProblem(generatePracticeProblem(nextCfg));
    resetInteractiveProgress();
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

  const handleChooseSides = (picked: TrigRatioType) => {
    setChosenRatio(picked);
    if (picked === problem.ratio) {
      setSidesMatched(true);
      const choiceMeta = SIDE_PAIR_CHOICES.find((c) => c.id === picked)!;
      setSideFeedback({
        status: 'correct',
        message:
          config.mode === 'trig'
            ? `Exactly right! The two active sides are ${choiceMeta.sidesFull} (${choiceMeta.sidesShort}), which uses ${choiceMeta.trigLabel}. Now set up the equation below.`
            : `Exactly right! Both triangles link ${choiceMeta.sidesFull} (${choiceMeta.sidesShort}). Now set up the matching proportion below.`,
      });
    } else {
      setSidesMatched(false);
      const pickedMeta = SIDE_PAIR_CHOICES.find((c) => c.id === picked)!;
      const missingWord =
        picked === 'sin'
          ? problem.ratio === 'cos'
            ? 'Opposite (O)'
            : 'Hypotenuse (H)'
          : picked === 'cos'
            ? problem.ratio === 'sin'
              ? 'Adjacent (A)'
              : 'Hypotenuse (H)'
            : problem.ratio === 'sin'
              ? 'Adjacent (A)'
              : 'Opposite (O)';

      setSideFeedback({
        status: 'incorrect',
        message: `Look closely at the highlighted ${pickedMeta.sidesShort} sides on the target triangle: the ${missingWord} side has no label or unknown. Try another pair of sides!`,
      });
    }
  };

  const handleChooseEquation = (opt: EquationSetupOption) => {
    setSelectedEqId(opt.id);
    if (opt.isCorrect) {
      setEquationBuilt(true);
      setEqFeedback({ status: 'correct', message: opt.feedback });
    } else {
      setEquationBuilt(false);
      setEqFeedback({ status: 'incorrect', message: opt.feedback });
    }
  };

  const handleSkipSetup = () => {
    setChosenRatio(problem.ratio);
    setSidesMatched(true);
    setEquationBuilt(true);
    setSelectedEqId('correct');
    setSideFeedback(null);
    setEqFeedback(null);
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
    const tolerance =
      problem.unknown === 'angle' ? 1.0 : Math.max(0.12, Math.abs(problem.exactAnswer) * 0.015);

    if (Math.abs(numeric - problem.exactAnswer) <= tolerance) {
      setSolvedCount((c) => c + 1);
      setChosenRatio(problem.ratio);
      setSidesMatched(true);
      setEquationBuilt(true);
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
      Math.abs(numeric - problem.commonTrapValue) <=
        Math.max(0.25, Math.abs(problem.commonTrapValue) * 0.03)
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
        'Not quite yet. Double-check your equation setup or reveal Step 1 below, then test your answer again.',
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
      onNotify('Could not copy automatically — use Print Sheet instead');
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

  // Live diagram specs: show pair of triangles cleanly BEFORE ratio is revealed; highlight chosen sides live
  const activeFocusRatio: RatioFocus = chosenRatio ?? 'all';
  const revealColorCoding = showRoleHints || chosenRatio !== null || sidesMatched;

  const targetDiagramSpec: RightTriangleDiagram = useMemo(
    () => ({
      ...problem.diagram,
      colorCodeSides: revealColorCoding,
      focusRatio: activeFocusRatio,
    }),
    [problem.diagram, revealColorCoding, activeFocusRatio]
  );

  const referenceDiagramSpec: RightTriangleDiagram = useMemo(() => {
    // When solving for an unknown angle, show a conceptual template Reference Triangle (O, A, H)
    // so the student still sees a clear pair of triangles first without spoiling the angle!
    if (problem.unknown === 'angle') {
      return {
        type: 'rightTriangle',
        angle: 'θ',
        opp: 'Opposite',
        adj: 'Adjacent',
        hyp: 'Hypotenuse',
        visualRatio: problem.diagram.visualRatio,
        orientation: 'standard',
        colorCodeSides: revealColorCoding,
        focusRatio: activeFocusRatio,
      };
    }
    return {
      ...problem.referenceTriangle.diagram,
      colorCodeSides: revealColorCoding,
      focusRatio: activeFocusRatio,
    };
  }, [problem, revealColorCoding, activeFocusRatio]);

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
                ? 'Inspect Similar Triangles, Choose Related Sides & Solve'
                : 'Inspect Triangles, Set Up Primary Trig Equations & Solve'}
            </h1>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              {config.mode === 'similar'
                ? 'Examine the pair of similar right triangles first, pick which two sides are related (O, A, or H) to build the proportion, and solve without needing trig buttons.'
                : 'Examine the pair of similar triangles first, identify which sides connect the given length and unknown to set up your sin, cos, or tan equation, and verify your solution.'}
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
        <section className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-6 items-start">
          {/* Left: Pair of Triangles FIRST -> Step 1 (Choose Related Sides) -> Step 2 (Set Up Equation) */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-7 space-y-6">
            {/* Top Status & Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                <span className="font-semibold text-teal-700">
                  {!sidesMatched
                    ? 'Step 1 of 3 · Choose Related Sides'
                    : !equationBuilt
                      ? 'Step 2 of 3 · Set Up Equation'
                      : 'Step 3 of 3 · Solve Equation'}
                </span>
                {sidesMatched && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-slate-700">
                      {ratioBadgeText(problem.ratio)}
                    </span>
                  </>
                )}
                {attemptCount > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num text-slate-700">
                      Solved {solvedCount}/{attemptCount}
                    </span>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  aria-pressed={showRoleHints}
                  onClick={() => setShowRoleHints((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
                    showRoleHints
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {showRoleHints ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {showRoleHints ? 'Hide O/A/H Hints' : 'Show O/A/H Hints'}
                </button>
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

            {/* 1. PAIR OF TRIANGLES FIRST */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium text-slate-700">
                  {problem.unknown === 'angle'
                    ? 'Inspect the pair of similar right triangles below to find the unknown angle θ:'
                    : `Inspect the pair of similar ${problem.angleDeg}° right triangles below to find the missing side x:`}
                </p>
                {revealColorCoding && (
                  <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                    <span className="inline-flex items-center gap-1 text-[var(--side-opp)]">
                      <span className="w-3 h-1 rounded-full bg-[var(--side-opp)] inline-block" />
                      O
                    </span>
                    <span className="inline-flex items-center gap-1 text-[var(--side-adj)]">
                      <span className="w-3 h-1 rounded-full bg-[var(--side-adj)] inline-block" />
                      A
                    </span>
                    <span className="inline-flex items-center gap-1 text-[var(--side-hyp)]">
                      <span className="w-3 h-1 rounded-full bg-[var(--side-hyp)] inline-block" />
                      H
                    </span>
                  </div>
                )}
              </div>

              {/* Visually Separated Pair of Similar Triangles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-1.5">
                    <span>
                      {problem.unknown === 'angle'
                        ? 'Reference Right Triangle (Side Roles)'
                        : `Reference Similar Triangle (${problem.referenceTriangle.angleDeg}°)`}
                    </span>
                    <span className="font-mono-num">k = 1.0×</span>
                  </div>
                  <GeometryDiagram spec={referenceDiagramSpec} />
                </div>

                <div className="bg-slate-50 border border-teal-200 rounded-xl p-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-teal-800 mb-1.5">
                    <span>
                      Target Triangle ({problem.unknown === 'angle' ? 'Find θ' : 'Find x'})
                    </span>
                    <span className="font-mono-num text-slate-500">∼</span>
                  </div>
                  <GeometryDiagram spec={targetDiagramSpec} />
                </div>
              </div>

              {/* Reference Similar Triangle Bank for Angle Discovery (without inverse trig!) */}
              {config.mode === 'similar' &&
                problem.unknown === 'angle' &&
                problem.referenceBank && (
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                    <div className="text-xs font-semibold text-slate-700 mb-2.5">
                      Reference Similar Right Triangles Bank (Match your ratio to identify θ)
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200 text-slate-500">
                            <th className="py-1.5 pr-3 font-semibold">Angle θ</th>
                            <th className="py-1.5 px-3 font-semibold text-[var(--side-opp)]">
                              Opposite (O)
                            </th>
                            <th className="py-1.5 px-3 font-semibold text-[var(--side-adj)]">
                              Adjacent (A)
                            </th>
                            <th className="py-1.5 px-3 font-semibold text-[var(--side-hyp)]">
                              Hypotenuse (H)
                            </th>
                            {sidesMatched && (
                              <th className="py-1.5 pl-3 font-semibold text-slate-800">
                                {ratioBadgeText(problem.ratio)}
                              </th>
                            )}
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
                                {sidesMatched && (
                                  <td className="py-2 pl-3 font-semibold text-slate-900">
                                    {(num / den).toFixed(3)}
                                  </td>
                                )}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
            </div>

            {/* 2. STEP 1: CHOOSE RELATED SIDES */}
            <div className="pt-5 border-t border-slate-100 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-900">
                  Step 1. Which two sides are related in this pair of triangles?
                </h2>
                {!equationBuilt && (
                  <button
                    type="button"
                    onClick={handleSkipSetup}
                    className="text-xs font-semibold text-slate-500 hover:text-teal-700 transition-colors whitespace-nowrap"
                  >
                    Skip setup &amp; show equation →
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {SIDE_PAIR_CHOICES.map((choice) => {
                  const isSelected = chosenRatio === choice.id;
                  const isCorrectLocked = sidesMatched && choice.id === problem.ratio;
                  const isWrongSelected = isSelected && !sidesMatched && choice.id !== problem.ratio;
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => handleChooseSides(choice.id)}
                      className={`text-left px-4 py-3 rounded-xl border transition-all ${
                        isCorrectLocked
                          ? 'bg-emerald-50 border-emerald-500 ring-1 ring-emerald-300'
                          : isWrongSelected
                            ? 'bg-rose-50 border-rose-400'
                            : 'bg-slate-50 border-slate-200 hover:border-teal-600 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-slate-900">
                          <span className={sideColorClass(choice.firstLetter)}>
                            {choice.firstLetter}
                          </span>{' '}
                          &amp;{' '}
                          <span className={sideColorClass(choice.secondLetter)}>
                            {choice.secondLetter}
                          </span>
                        </span>
                        {config.mode === 'trig' && (
                          <span className="text-xs font-semibold text-slate-600">
                            {choice.trigLabel}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-600 mt-0.5">{choice.sidesFull}</div>
                    </button>
                  );
                })}
              </div>

              {sideFeedback && (
                <div
                  role="status"
                  className={`rounded-xl px-4 py-3 text-xs md:text-sm leading-relaxed border ${
                    sideFeedback.status === 'correct'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-amber-50 border-amber-200 text-amber-950'
                  }`}
                >
                  <RichMathText text={sideFeedback.message} />
                </div>
              )}
            </div>

            {/* 3. STEP 2: SET UP THE EQUATION (unlocks once related sides are chosen) */}
            {sidesMatched && (
              <div className="pt-5 border-t border-slate-100 space-y-3.5">
                <h2 className="text-sm font-bold text-slate-900">
                  Step 2. Set up the matching equation using your chosen sides:
                </h2>

                {!equationBuilt ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {problem.equationOptions.map((opt) => {
                        const isPickedWrong = selectedEqId === opt.id && !opt.isCorrect;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleChooseEquation(opt)}
                            className={`px-4 py-4 rounded-xl border flex items-center justify-center text-lg transition-all overflow-x-auto ${
                              isPickedWrong
                                ? 'bg-rose-50 border-rose-400 text-slate-900'
                                : 'bg-slate-50 border-slate-200 hover:border-teal-600 hover:bg-white text-slate-900'
                            }`}
                          >
                            <MathDisplay expr={opt.latex} />
                          </button>
                        );
                      })}
                    </div>

                    {eqFeedback && (
                      <div
                        role="status"
                        className="rounded-xl px-4 py-3 text-xs md:text-sm leading-relaxed border bg-amber-50 border-amber-200 text-amber-950"
                      >
                        <RichMathText text={eqFeedback.message} />
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div className="bg-teal-50/60 border border-teal-300 rounded-xl px-6 py-5 flex items-center justify-center text-2xl md:text-3xl text-slate-900 overflow-x-auto">
                      <MathDisplay expr={problem.equationLatex} />
                    </div>
                    {eqFeedback && (
                      <p className="text-xs font-medium text-emerald-800">
                        <RichMathText text={eqFeedback.message} />
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right: Step 3 — Student Answer Check & Step-by-Step Scaffolding */}
          <div className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif-display text-lg font-bold text-slate-900">
                  Step 3. Solve &amp; Check
                </h2>
                <span className="text-xs font-medium text-slate-500">
                  {unknownBadgeText(problem.unknown)}
                </span>
              </div>

              {!equationBuilt && (
                <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 leading-relaxed">
                  Complete Steps 1 and 2 on the left to build your equation first — or enter your
                  answer directly below if you already solved it from the triangles.
                </p>
              )}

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
                  Choose the related sides and build your equation first, then click{' '}
                  <strong>Reveal Next Step</strong> to scaffold one stage at a time during class
                  discussion.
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
                      Ref {item.referenceTriangle.angleDeg}° triangle: O={item.referenceTriangle.opp}{' '}
                      cm, A={item.referenceTriangle.adj} cm, H={item.referenceTriangle.hyp} cm
                    </div>
                  )}

                  {showSheetAnswers && (
                    <div className="pt-2.5 border-t border-slate-100 text-xs font-semibold text-teal-800 font-mono-num">
                      Answer:{' '}
                      {item.unknown === 'angle'
                        ? `θ ≈ ${item.exactAnswer}°`
                        : `x ≈ ${item.exactAnswer} cm`}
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
