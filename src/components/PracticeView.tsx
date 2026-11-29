import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Check,
  Code2,
  Eye,
  EyeOff,
  FileText,
  Lightbulb,
  MousePointerClick,
  Printer,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Sparkles,
  X,
} from 'lucide-react';
import {
  RightTriangleDiagram,
  TriangleOrientation,
  TrigRatioType,
  UnknownTarget,
} from '../types';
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
import { GeometricHintType, GeometryDiagram, SideRole } from './GeometryDiagram';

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

const SIDE_META: Record<
  SideRole,
  {
    letter: 'O' | 'A' | 'H';
    name: string;
    colorText: string;
    colorBg: string;
    colorBorder: string;
    swatchBg: string;
  }
> = {
  opp: {
    letter: 'O',
    name: 'Opposite',
    colorText: 'text-[var(--side-opp)]',
    colorBg: 'bg-rose-50/70',
    colorBorder: 'border-[var(--side-opp)]',
    swatchBg: 'bg-[var(--side-opp)]',
  },
  adj: {
    letter: 'A',
    name: 'Adjacent',
    colorText: 'text-[var(--side-adj)]',
    colorBg: 'bg-teal-50/70',
    colorBorder: 'border-[var(--side-adj)]',
    swatchBg: 'bg-[var(--side-adj)]',
  },
  hyp: {
    letter: 'H',
    name: 'Hypotenuse',
    colorText: 'text-[var(--side-hyp)]',
    colorBg: 'bg-indigo-50/70',
    colorBorder: 'border-[var(--side-hyp)]',
    swatchBg: 'bg-[var(--side-hyp)]',
  },
};

const RATIO_META: Record<
  TrigRatioType,
  {
    fnName: string;
    fnLatex: string;
    fullName: string;
    expectedSides: [SideRole, SideRole];
    pairLabel: string;
  }
> = {
  sin: {
    fnName: 'sin',
    fnLatex: '\\sin',
    fullName: 'Sine',
    expectedSides: ['opp', 'hyp'],
    pairLabel: 'O / H',
  },
  cos: {
    fnName: 'cos',
    fnLatex: '\\cos',
    fullName: 'Cosine',
    expectedSides: ['adj', 'hyp'],
    pairLabel: 'A / H',
  },
  tan: {
    fnName: 'tan',
    fnLatex: '\\tan',
    fullName: 'Tangent',
    expectedSides: ['opp', 'adj'],
    pairLabel: 'O / A',
  },
};

function cleanSideTerm(raw: string | undefined): string | null {
  if (!raw) return null;
  return raw.replace(/\s*cm$/i, '').trim();
}

function getTargetTerm(problem: PracticeProblem, side: SideRole): string | null {
  if (side === 'opp') return cleanSideTerm(problem.diagram.opp);
  if (side === 'adj') return cleanSideTerm(problem.diagram.adj);
  return cleanSideTerm(problem.diagram.hyp);
}

function getRefTerm(problem: PracticeProblem, side: SideRole): string {
  if (problem.unknown === 'angle') {
    return SIDE_META[side].letter;
  }
  if (side === 'opp') return String(problem.referenceTriangle.opp);
  if (side === 'adj') return String(problem.referenceTriangle.adj);
  return String(problem.referenceTriangle.hyp);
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
  const [showHint, setShowHint] = useState(false);
  const [problem, setProblem] = useState<PracticeProblem>(() =>
    generatePracticeProblem({
      mode: 'similar',
      ratioFilter: 'mixed',
      unknownFilter: 'mixed',
      anglePool: 'friendly',
      orientation: 'random',
    })
  );

  // Construct Equation builder state: click triangle sides -> populate active terms -> select ratio (sin/cos/tan)
  const [activeTerms, setActiveTerms] = useState<SideRole[]>([]);
  const [selectedRatio, setSelectedRatio] = useState<TrigRatioType | null>(null);
  const [equationConstructed, setEquationConstructed] = useState(false);
  const [constructFeedback, setConstructFeedback] = useState<{
    status: 'correct' | 'hint' | 'error';
    message: string;
  } | null>(null);

  // Numerical solution check state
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
    setActiveTerms([]);
    setSelectedRatio(null);
    setEquationConstructed(false);
    setConstructFeedback(null);
    setShowHint(false);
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

  // Toggle a triangle side into/out of the active terms list (ordered: [Numerator, Denominator])
  const handleToggleSideTerm = (side: SideRole) => {
    setEquationConstructed(false);
    setActiveTerms((prev) => {
      if (prev.includes(side)) {
        const next = prev.filter((s) => s !== side);
        setConstructFeedback(null);
        return next;
      }
      const next: SideRole[] = prev.length >= 2 ? [prev[0], side] : [...prev, side];
      const termVal = getTargetTerm(problem, side);
      if (termVal === null) {
        setConstructFeedback({
          status: 'hint',
          message: `You clicked ${SIDE_META[side].name} (${SIDE_META[side].letter}), which has no given measurement or unknown on the Target Triangle. Click the two labeled sides on the triangle instead.`,
        });
      } else {
        setConstructFeedback(null);
      }
      return next;
    });
  };

  const handleSwapTerms = () => {
    if (activeTerms.length !== 2) return;
    setEquationConstructed(false);
    setConstructFeedback(null);
    setActiveTerms([activeTerms[1], activeTerms[0]]);
  };

  const handleClearBuilder = () => {
    setActiveTerms([]);
    setSelectedRatio(null);
    setEquationConstructed(false);
    setConstructFeedback(null);
  };

  const handleSelectRatio = (ratio: TrigRatioType) => {
    setSelectedRatio(ratio);
    setEquationConstructed(false);
    setConstructFeedback(null);
  };

  // Live KaTeX preview of the equation the student is currently constructing
  const liveConstructedLatex = useMemo(() => {
    const topSide = activeTerms[0];
    const botSide = activeTerms[1];
    const topStr = topSide
      ? (getTargetTerm(problem, topSide) ?? `\\text{${SIDE_META[topSide].letter}}`)
      : '\\square';
    const botStr = botSide
      ? (getTargetTerm(problem, botSide) ?? `\\text{${SIDE_META[botSide].letter}}`)
      : '\\square';

    if (problem.unknown === 'angle') {
      if (config.mode === 'trig') {
        const fn = selectedRatio ? `${RATIO_META[selectedRatio].fnLatex}(\\theta)` : '\\text{ratio}(\\theta)';
        return `${fn} = \\dfrac{${topStr}}{${botStr}}`;
      }
      const leftRatio = selectedRatio
        ? `\\dfrac{\\text{${SIDE_META[RATIO_META[selectedRatio].expectedSides[0]].letter}}}{\\text{${SIDE_META[RATIO_META[selectedRatio].expectedSides[1]].letter}}}`
        : '\\dfrac{\\square}{\\square}';
      return `${leftRatio} = \\dfrac{${topStr}}{${botStr}}`;
    }

    if (config.mode === 'trig') {
      const rhs = selectedRatio
        ? `${RATIO_META[selectedRatio].fnLatex}(${problem.angleDeg}^\\circ)`
        : `\\text{ratio}(${problem.angleDeg}^\\circ)`;
      return `\\dfrac{${topStr}}{${botStr}} = ${rhs}`;
    }

    // Similar Triangles mode: right-hand side comes from the Reference Triangle for the selected ratio
    if (selectedRatio) {
      const [refTopSide, refBotSide] = RATIO_META[selectedRatio].expectedSides;
      const refTop = getRefTerm(problem, refTopSide);
      const refBot = getRefTerm(problem, refBotSide);
      return `\\dfrac{${topStr}}{${botStr}} = \\dfrac{${refTop}}{${refBot}}`;
    }
    return `\\dfrac{${topStr}}{${botStr}} = \\dfrac{\\square}{\\square}`;
  }, [activeTerms, config.mode, problem, selectedRatio]);

  // Validate the student's constructed equation with tailored diagnostic feedback
  const handleCheckEquation = () => {
    if (activeTerms.length < 2) {
      setConstructFeedback({
        status: 'hint',
        message:
          'Select two sides on the triangle first (1st click = Numerator, 2nd click = Denominator) to populate your active terms.',
      });
      return;
    }

    if (!selectedRatio) {
      setConstructFeedback({
        status: 'hint',
        message: 'Now select a ratio (sin, cos, or tan) below to complete your equation.',
      });
      return;
    }

    const [topSide, botSide] = activeTerms;
    const expectedRatio = problem.ratio;
    const [expTop, expBot] = RATIO_META[expectedRatio].expectedSides;

    // 1. Check whether both selected sides are actually labeled on the Target Triangle
    const topVal = getTargetTerm(problem, topSide);
    const botVal = getTargetTerm(problem, botSide);
    if (topVal === null || botVal === null) {
      const unlabeled = topVal === null ? topSide : botSide;
      setConstructFeedback({
        status: 'error',
        message: `Your active terms include ${SIDE_META[unlabeled].name} (${SIDE_META[unlabeled].letter}), which is unlabeled on the Target Triangle. Remove it and click the two sides that show values or $x$.`,
      });
      return;
    }

    // 2. Check whether the chosen ratio matches the problem's two labeled sides
    if (selectedRatio !== expectedRatio) {
      const chosenMeta = RATIO_META[selectedRatio];
      const expectedMeta = RATIO_META[expectedRatio];
      setConstructFeedback({
        status: 'error',
        message: `You chose ${chosenMeta.fullName} (${chosenMeta.pairLabel}), but the Target Triangle relates ${SIDE_META[expTop].name} (${SIDE_META[expTop].letter}) and ${SIDE_META[expBot].name} (${SIDE_META[expBot].letter}). Try selecting ${expectedMeta.fnName} (${expectedMeta.pairLabel}) instead!`,
      });
      return;
    }

    // 3. Check whether Numerator / Denominator order matches the ratio definition (e.g., O/H vs H/O)
    if (topSide === expBot && botSide === expTop) {
      const expectedMeta = RATIO_META[expectedRatio];
      setConstructFeedback({
        status: 'error',
        message: `Almost! You picked the right sides and ${expectedMeta.fullName}, but your fraction is upside down. ${expectedMeta.fullName} is ${SIDE_META[expTop].name} (${SIDE_META[expTop].letter}) over ${SIDE_META[expBot].name} (${SIDE_META[expBot].letter}) — click "Swap Top / Bottom" to flip your terms.`,
      });
      return;
    }

    // Valid constructed equation!
    setEquationConstructed(true);
    const expectedMeta = RATIO_META[expectedRatio];
    setConstructFeedback({
      status: 'correct',
      message:
        config.mode === 'trig'
          ? `Equation complete! ${expectedMeta.fullName} links ${SIDE_META[expTop].name} (${topVal}) over ${SIDE_META[expBot].name} (${botVal}). Now solve for ${problem.unknown === 'angle' ? 'θ' : 'x'} on the right!`
          : `Proportion complete! Both ratios compare ${SIDE_META[expTop].name} (${SIDE_META[expTop].letter}) over ${SIDE_META[expBot].name} (${SIDE_META[expBot].letter}). Now solve for ${problem.unknown === 'angle' ? 'θ' : 'x'} on the right!`,
    });
  };

  const handleAutoConstruct = () => {
    const [expTop, expBot] = RATIO_META[problem.ratio].expectedSides;
    setActiveTerms([expTop, expBot]);
    setSelectedRatio(problem.ratio);
    setEquationConstructed(true);
    setConstructFeedback(null);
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
      const [expTop, expBot] = RATIO_META[problem.ratio].expectedSides;
      setActiveTerms([expTop, expBot]);
      setSelectedRatio(problem.ratio);
      setEquationConstructed(true);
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
        'Not quite yet. Double-check your constructed equation or reveal Step 1 below, then test your answer again.',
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

  // Single contextual geometric relationship hint (equal angles, parallel lines, or sightline across from θ & 90°)
  const activeGeometricHint = useMemo<{
    type: GeometricHintType;
    title: string;
    detail: string;
  }>(() => {
    const compDeg = 90 - problem.angleDeg;
    if (problem.unknown === 'angle') {
      return {
        type: 'oppositeSightline',
        title: 'Geometric Relationship · Across From θ & Across From 90°',
        detail:
          'Follow the dashed rose arrow straight across from $\\theta$ to identify the Opposite (O) side, and look across from the $90^\\circ$ corner (indigo arrow) to spot the Hypotenuse (H). The remaining leg touching $\\theta$ is Adjacent (A).',
      };
    }
    if (problem.orientation === 'standard') {
      return {
        type: 'parallel',
        title: 'Geometric Relationship · Parallel Corresponding Sides',
        detail: `Both triangles share the same orientation with equal $${problem.angleDeg}^\\circ$ and $90^\\circ$ angles, making their corresponding legs parallel (marked with matching chevrons). Parallel legs correspond directly in your ratio.`,
      };
    }
    return {
      type: 'equalAngles',
      title: 'Geometric Relationship · Equal Angles (AA Similarity)',
      detail: `Both triangles share a $90^\\circ$ angle and a $${problem.angleDeg}^\\circ$ angle, so their third angles are also equal ($${compDeg}^\\circ$, marked with double arcs). Even though the target triangle is rotated or reflected, sides across from matching angles correspond in the same ratio.`,
    };
  }, [problem.angleDeg, problem.orientation, problem.unknown]);

  // Both triangles stay synced with activeTerms clicks + optional O/A/H hints
  const revealColorCoding = showRoleHints || equationConstructed;

  const targetDiagramSpec: RightTriangleDiagram = useMemo(
    () => ({
      ...problem.diagram,
      colorCodeSides: revealColorCoding,
      focusRatio: 'all',
    }),
    [problem.diagram, revealColorCoding]
  );

  const referenceDiagramSpec: RightTriangleDiagram = useMemo(() => {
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
        focusRatio: 'all',
      };
    }
    return {
      ...problem.referenceTriangle.diagram,
      colorCodeSides: revealColorCoding,
      focusRatio: 'all',
    };
  }, [problem, revealColorCoding]);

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
                ? 'Inspect Triangles, Construct the Proportion & Solve'
                : 'Inspect Triangles, Construct the Trig Equation & Solve'}
            </h1>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Click the sides directly on either triangle to populate your active terms (Opposite,
              Adjacent, Hypotenuse), select <strong className="font-semibold text-slate-800">sin</strong>,{' '}
              <strong className="font-semibold text-slate-800">cos</strong>, or{' '}
              <strong className="font-semibold text-slate-800">tan</strong> to complete the
              equation, and check your solution.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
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
        <section className="grid grid-cols-1 lg:grid-cols-[1.38fr_1fr] gap-6 items-start">
          {/* Left: Clickable Pair of Triangles FIRST -> Construct Equation UI */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 md:p-7 space-y-6">
            {/* Top Status & Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                <span className="font-semibold text-teal-700">
                  {equationConstructed
                    ? 'Equation Verified · Solve Below'
                    : 'Step 1 · Click Triangle Sides & Select Ratio'}
                </span>
                {equationConstructed && (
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
                  aria-pressed={showHint}
                  onClick={() => setShowHint((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
                    showHint
                      ? 'bg-amber-100 text-amber-950 border-amber-400'
                      : 'bg-white text-slate-700 border-slate-300 hover:border-amber-500 hover:text-amber-900'
                  }`}
                >
                  <Lightbulb className={`w-3.5 h-3.5 ${showHint ? 'text-amber-700' : 'text-amber-600'}`} />
                  {showHint ? 'Hide Hint' : 'Hint'}
                </button>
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
                  {showRoleHints ? 'Hide O/A/H Labels' : 'O/A/H Labels'}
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

            {/* 1. CLICKABLE PAIR OF TRIANGLES FIRST */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium text-slate-700 inline-flex items-center gap-1.5">
                  <MousePointerClick className="w-4 h-4 text-teal-700 shrink-0" />
                  <span>
                    Click any side on either triangle below to add{' '}
                    <strong className="font-semibold text-slate-900">Opposite</strong>,{' '}
                    <strong className="font-semibold text-slate-900">Adjacent</strong>, or{' '}
                    <strong className="font-semibold text-slate-900">Hypotenuse</strong> to your
                    equation:
                  </span>
                </p>
              </div>

              {/* Visually Separated Interactive Pair of Similar Triangles */}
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
                  <GeometryDiagram
                    spec={referenceDiagramSpec}
                    selectedSides={activeTerms}
                    onToggleSide={handleToggleSideTerm}
                    geometricHint={showHint ? activeGeometricHint.type : undefined}
                  />
                </div>

                <div className="bg-slate-50 border border-teal-200 rounded-xl p-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-teal-800 mb-1.5">
                    <span>
                      Target Triangle ({problem.unknown === 'angle' ? 'Find θ' : 'Find x'})
                    </span>
                    <span className="font-mono-num text-slate-500">∼</span>
                  </div>
                  <GeometryDiagram
                    spec={targetDiagramSpec}
                    selectedSides={activeTerms}
                    onToggleSide={handleToggleSideTerm}
                    geometricHint={showHint ? activeGeometricHint.type : undefined}
                  />
                </div>
              </div>

              {/* Single Geometric Relationship Hint Banner (when Hint toggle is ON) */}
              {showHint && (
                <div
                  role="note"
                  className="rounded-xl bg-amber-50/90 border border-amber-200 px-4 py-3 flex items-start gap-3 text-xs md:text-sm text-amber-950 leading-relaxed"
                >
                  <Lightbulb className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-amber-900 mb-0.5">
                      {activeGeometricHint.title}
                    </div>
                    <p>
                      <RichMathText text={activeGeometricHint.detail} />
                    </p>
                  </div>
                </div>
              )}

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
                            {equationConstructed && (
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
                                {equationConstructed && (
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

            {/* 2. CONSTRUCT EQUATION UI */}
            <div className="pt-5 border-t border-slate-100 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-serif-display text-lg font-bold text-slate-900">
                    Construct Equation
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    1. Click triangle sides to populate active terms · 2. Select sin, cos, or tan ·
                    3. Check your equation
                  </p>
                </div>
                {!equationConstructed && (
                  <button
                    type="button"
                    onClick={handleAutoConstruct}
                    className="text-xs font-semibold text-slate-500 hover:text-teal-700 transition-colors whitespace-nowrap"
                  >
                    Skip &amp; show equation →
                  </button>
                )}
              </div>

              {/* Quick-Select Triangle Side Buttons (synced 1-to-1 with SVG side clicks) */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-600">
                  Triangle Sides (click on diagram or buttons below):
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {(['opp', 'adj', 'hyp'] as SideRole[]).map((side) => {
                    const meta = SIDE_META[side];
                    const termIndex = activeTerms.indexOf(side);
                    const isSelected = termIndex !== -1;
                    const targetVal = getTargetTerm(problem, side);
                    const refVal = getRefTerm(problem, side);
                    return (
                      <button
                        key={side}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => handleToggleSideTerm(side)}
                        className={`text-left px-3.5 py-2.5 rounded-xl border transition-all ${
                          isSelected
                            ? `${meta.colorBg} ${meta.colorBorder} ring-1 ring-slate-300/60`
                            : 'bg-slate-50 border-slate-200 hover:border-slate-400 hover:bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-sm font-bold inline-flex items-center gap-1.5 ${meta.colorText}`}>
                            <span
                              className={`w-2.5 h-2.5 rounded-xs ${meta.swatchBg} inline-block`}
                              aria-hidden="true"
                            />
                            {meta.name} ({meta.letter})
                          </span>
                          {isSelected && (
                            <span className="font-mono-num text-[11px] font-bold text-slate-700">
                              {termIndex === 0 ? 'Top' : 'Bottom'}
                            </span>
                          )}
                        </div>
                        <div className="font-mono-num text-xs text-slate-600 mt-1">
                          Target: <strong className="text-slate-900">{targetVal ?? '—'}</strong>
                          {problem.unknown !== 'angle' && (
                            <span className="text-slate-400"> · Ref: {refVal}</span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Terms List (Numerator / Denominator) + Swap & Clear */}
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-700">
                    Active Terms ({activeTerms.length} / 2 selected)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={activeTerms.length < 2}
                      onClick={handleSwapTerms}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:border-teal-600 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                    >
                      <ArrowUpDown className="w-3 h-3 text-teal-700" />
                      Swap Top / Bottom
                    </button>
                    <button
                      type="button"
                      disabled={activeTerms.length === 0 && !selectedRatio}
                      onClick={handleClearBuilder}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-300 bg-white text-xs font-semibold text-slate-600 hover:text-slate-900 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Clear
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[0, 1].map((slotIdx) => {
                    const side = activeTerms[slotIdx];
                    const slotLabel = slotIdx === 0 ? 'Term 1 · Numerator (Top)' : 'Term 2 · Denominator (Bottom)';
                    if (!side) {
                      return (
                        <div
                          key={slotIdx}
                          className="rounded-lg border border-dashed border-slate-300 bg-white/70 px-3.5 py-2.5 text-xs text-slate-400"
                        >
                          <div className="font-semibold text-slate-500">{slotLabel}</div>
                          <div className="mt-0.5">Click a triangle side above to fill</div>
                        </div>
                      );
                    }
                    const meta = SIDE_META[side];
                    const termVal = getTargetTerm(problem, side);
                    return (
                      <div
                        key={slotIdx}
                        className={`rounded-lg border bg-white px-3.5 py-2.5 flex items-center justify-between gap-2 ${meta.colorBorder}`}
                      >
                        <div className="min-w-0">
                          <div className="text-[11px] font-semibold text-slate-500">{slotLabel}</div>
                          <div className="text-sm font-bold text-slate-900 flex items-center gap-1.5 mt-0.5">
                            <span className={meta.colorText}>
                              {meta.name} ({meta.letter})
                            </span>
                            <span className="text-slate-400">=</span>
                            <span className="font-mono-num">{termVal ?? 'unlabeled'}</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleToggleSideTerm(side)}
                          aria-label={`Remove ${meta.name} from active terms`}
                          className="w-7 h-7 rounded-md grid place-items-center text-slate-400 hover:text-slate-800 hover:bg-slate-100 shrink-0"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Select Ratio (sin, cos, tan) */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-600">
                  Select Ratio to Complete the Equation:
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {(['sin', 'cos', 'tan'] as TrigRatioType[]).map((r) => {
                    const rm = RATIO_META[r];
                    const isPicked = selectedRatio === r;
                    const [s1, s2] = rm.expectedSides;
                    return (
                      <button
                        key={r}
                        type="button"
                        aria-pressed={isPicked}
                        onClick={() => handleSelectRatio(r)}
                        className={`px-3.5 py-2.5 rounded-xl border text-left transition-all ${
                          isPicked
                            ? 'bg-teal-700 text-white border-teal-700 shadow-xs'
                            : 'bg-white text-slate-800 border-slate-300 hover:border-teal-600'
                        }`}
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-serif-display text-base font-bold">
                            {rm.fnName}
                          </span>
                          <span
                            className={`font-mono-num text-xs font-semibold ${
                              isPicked ? 'text-teal-100' : 'text-slate-500'
                            }`}
                          >
                            {SIDE_META[s1].letter} / {SIDE_META[s2].letter}
                          </span>
                        </div>
                        <div
                          className={`text-[11px] mt-0.5 ${
                            isPicked ? 'text-teal-100' : 'text-slate-500'
                          }`}
                        >
                          {rm.fullName}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Live Constructed Equation Showcase + Check Equation CTA */}
              <div
                className={`rounded-xl border p-4 md:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 transition-colors ${
                  equationConstructed
                    ? 'bg-emerald-50/70 border-emerald-400'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex-1 flex flex-col items-center sm:items-start min-w-0">
                  <span className="text-[11px] font-semibold text-slate-500 mb-1">
                    {equationConstructed ? 'Verified Equation' : 'Your Constructed Equation Preview'}
                  </span>
                  <div className="text-2xl md:text-[1.7rem] text-slate-900 overflow-x-auto max-w-full py-0.5">
                    <MathDisplay expr={liveConstructedLatex} />
                  </div>
                </div>

                {equationConstructed ? (
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold whitespace-nowrap shrink-0">
                    <Check className="w-4 h-4" />
                    Equation Ready
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleCheckEquation}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Check className="w-4 h-4" />
                    Check Equation
                  </button>
                )}
              </div>

              {constructFeedback && (
                <div
                  role="status"
                  className={`rounded-xl px-4 py-3 text-xs md:text-sm leading-relaxed border ${
                    constructFeedback.status === 'correct'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : constructFeedback.status === 'hint'
                        ? 'bg-slate-100 border-slate-200 text-slate-800'
                        : 'bg-amber-50 border-amber-300 text-amber-950'
                  }`}
                >
                  <RichMathText text={constructFeedback.message} />
                </div>
              )}
            </div>
          </div>

          {/* Right: Solve & Check + Step-by-Step Scaffolding */}
          <div className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif-display text-lg font-bold text-slate-900">
                  Solve &amp; Check
                </h2>
                <span className="text-xs font-medium text-slate-500">
                  {unknownBadgeText(problem.unknown)}
                </span>
              </div>

              {!equationConstructed && (
                <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 leading-relaxed">
                  Click the triangle sides and choose <strong>sin</strong>, <strong>cos</strong>, or{' '}
                  <strong>tan</strong> on the left to construct your equation first — or enter your
                  numerical solution directly below.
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
                  Construct your equation on the left first, then click{' '}
                  <strong>Reveal Next Step</strong> to scaffold the algebra one line at a time.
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
