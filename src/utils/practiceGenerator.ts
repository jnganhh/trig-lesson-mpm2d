import {
  RightTriangleDiagram,
  TriangleOrientation,
  TrigRatioType,
  UnknownTarget,
} from '../types';

export type PracticeMode = 'similar' | 'trig';
export type AnglePool = 'friendly' | 'any';

export interface PracticeConfig {
  mode: PracticeMode;
  ratioFilter: 'mixed' | TrigRatioType;
  unknownFilter: 'mixed' | UnknownTarget;
  anglePool: AnglePool;
  orientation: TriangleOrientation | 'random';
}

export interface ReferenceBankEntry {
  angle: number;
  opp: number;
  adj: number;
  hyp: number;
}

export interface EquationSetupOption {
  id: string;
  latex: string;
  isCorrect: boolean;
  feedback: string;
}

export interface PracticeProblem {
  id: string;
  mode: PracticeMode;
  ratio: TrigRatioType;
  unknown: UnknownTarget;
  angleDeg: number;
  knownSideValue: number;
  knownSide2Value?: number; // used when unknown === 'angle'
  exactAnswer: number;
  unit: string;
  orientation: TriangleOrientation;
  /** LaTeX equation presented to the student (in trig mode, or proportion prompt in similar mode) */
  equationLatex: string;
  /** Guided setup equation choices (correct equation + 2 pedagogical distractors) */
  equationOptions: EquationSetupOption[];
  /** Plain-language prompt */
  prompt: string;
  /** Target triangle diagram for the student */
  diagram: RightTriangleDiagram;
  /** Reference similar right triangle (for Similar Triangles exploration & conceptual bridge) */
  referenceTriangle: {
    angleDeg: number;
    opp: number;
    adj: number;
    hyp: number;
    diagram: RightTriangleDiagram;
  };
  /** When unknown === 'angle' in Similar Triangles mode, students match against a mini bank of 4 reference triangles */
  referenceBank?: ReferenceBankEntry[];
  /** Step-by-step scaffolding */
  steps: { label: string; latex: string; note?: string }[];
  /** Common wrong value (e.g. multiplying instead of dividing when x is in denominator) for diagnostic feedback */
  commonTrapValue?: number;
  commonTrapMessage?: string;
}

const FRIENDLY_ANGLES = [30, 37, 45, 53, 60];
const ORIENTATIONS: TriangleOrientation[] = ['standard', 'mirrored', 'rotated90', 'inverted'];
const RATIOS: TrigRatioType[] = ['sin', 'cos', 'tan'];
const UNKNOWNS: UnknownTarget[] = ['numerator', 'denominator', 'angle'];

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function roundTo(n: number, decimals: number): number {
  const f = Math.pow(10, decimals);
  return Math.round(n * f) / f;
}

function ratioValue(ratio: TrigRatioType, deg: number): number {
  const rad = (deg * Math.PI) / 180;
  if (ratio === 'sin') return Math.sin(rad);
  if (ratio === 'cos') return Math.cos(rad);
  return Math.tan(rad);
}

function ratioNameFull(ratio: TrigRatioType): string {
  if (ratio === 'sin') return '\\sin';
  if (ratio === 'cos') return '\\cos';
  return '\\tan';
}

function sidePairLabels(ratio: TrigRatioType): { num: 'O' | 'A'; den: 'H' | 'A'; numWord: string; denWord: string } {
  if (ratio === 'sin') return { num: 'O', den: 'H', numWord: 'Opposite (O)', denWord: 'Hypotenuse (H)' };
  if (ratio === 'cos') return { num: 'A', den: 'H', numWord: 'Adjacent (A)', denWord: 'Hypotenuse (H)' };
  return { num: 'O', den: 'A', numWord: 'Opposite (O)', denWord: 'Adjacent (A)' };
}

function shuffleOptions(options: EquationSetupOption[]): EquationSetupOption[] {
  const copy = [...options];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildEquationOptions(params: {
  mode: PracticeMode;
  ratio: TrigRatioType;
  unknown: UnknownTarget;
  angleDeg: number;
  equationLatex: string;
  knownVal: number;
  knownVal2?: number;
  refSides: { opp: number; adj: number; hyp: number };
  refNum: number;
  refDen: number;
}): EquationSetupOption[] {
  const {
    mode,
    ratio,
    unknown,
    angleDeg,
    equationLatex,
    knownVal,
    knownVal2,
    refSides,
    refNum,
    refDen,
  } = params;
  const pair = sidePairLabels(ratio);
  const trigFn = ratioNameFull(ratio);
  const otherTrigFn = ratio === 'sin' ? '\\cos' : ratio === 'cos' ? '\\sin' : '\\sin';
  const unusedRefVal =
    ratio === 'sin' ? refSides.adj : ratio === 'cos' ? refSides.opp : refSides.hyp;
  const unusedSideWord =
    ratio === 'sin' ? 'Adjacent (A)' : ratio === 'cos' ? 'Opposite (O)' : 'Hypotenuse (H)';

  const options: EquationSetupOption[] = [
    {
      id: 'correct',
      latex: equationLatex,
      isCorrect: true,
      feedback: `Spot on! Both sides match ${pair.numWord} over ${pair.denWord} consistently.`,
    },
  ];

  const addUnique = (id: string, latex: string, feedback: string) => {
    if (!options.some((o) => o.latex === latex)) {
      options.push({ id, latex, isCorrect: false, feedback });
    }
  };

  if (unknown === 'numerator') {
    if (mode === 'trig') {
      addUnique(
        'inverted',
        `\\dfrac{${knownVal}}{x} = ${trigFn}(${angleDeg}^\\circ)`,
        `Check numerator and denominator: ${pair.numWord} is $x$, and ${pair.denWord} is $${knownVal}\\text{ cm}$, so $x$ belongs on top.`
      );
      addUnique(
        'wrong-fn',
        `\\dfrac{x}{${knownVal}} = ${otherTrigFn}(${angleDeg}^\\circ)`,
        `Look at the ratio name again: ${pair.numWord} over ${pair.denWord} corresponds to $${trigFn}(${angleDeg}^\\circ)$.`
      );
    } else {
      addUnique(
        'inverted',
        `\\dfrac{${knownVal}}{x} = \\dfrac{${refNum}}{${refDen}}`,
        `Watch corresponding order! In the reference triangle, ${pair.numWord} ($${refNum}$) is on top and ${pair.denWord} ($${refDen}$) is on the bottom — keep $x$ (${pair.num}) on top too.`
      );
      const swapAlt =
        unusedRefVal !== refNum
          ? `\\dfrac{x}{${knownVal}} = \\dfrac{${unusedRefVal}}{${refDen}}`
          : `\\dfrac{x}{${knownVal}} = \\dfrac{${refNum}}{${refSides.hyp}}`;
      addUnique(
        'wrong-ref',
        swapAlt,
        `Check the reference triangle! $${unusedRefVal}\\text{ cm}$ is the ${unusedSideWord}, not the ${pair.numWord}.`
      );
    }
  } else if (unknown === 'denominator') {
    if (mode === 'trig') {
      addUnique(
        'inverted',
        `\\dfrac{x}{${knownVal}} = ${trigFn}(${angleDeg}^\\circ)`,
        `Careful — ${pair.numWord} is $${knownVal}\\text{ cm}$ and ${pair.denWord} is $x$, so $x$ belongs in the denominator!`
      );
      addUnique(
        'wrong-fn',
        `\\dfrac{${knownVal}}{x} = ${otherTrigFn}(${angleDeg}^\\circ)`,
        `Double-check the trig ratio: ${pair.numWord} divided by ${pair.denWord} is $${trigFn}(${angleDeg}^\\circ)$.`
      );
    } else {
      addUnique(
        'inverted',
        `\\dfrac{x}{${knownVal}} = \\dfrac{${refNum}}{${refDen}}`,
        `Check corresponding sides: ${pair.numWord} ($${knownVal}\\text{ cm}$) matches $${refNum}\\text{ cm}$ in the numerator, and ${pair.denWord} ($x$) belongs in the denominator.`
      );
      const swapAlt =
        unusedRefVal !== refDen
          ? `\\dfrac{${knownVal}}{x} = \\dfrac{${refNum}}{${unusedRefVal}}`
          : `\\dfrac{${knownVal}}{x} = \\dfrac{${refSides.hyp}}{${refDen}}`;
      addUnique(
        'wrong-ref',
        swapAlt,
        `Check the reference triangle carefully — match ${pair.numWord} to $${refNum}\\text{ cm}$ and ${pair.denWord} to $${refDen}\\text{ cm}$.`
      );
    }
  } else {
    // unknown === 'angle'
    const numVal = knownVal;
    const denVal = knownVal2 ?? refDen;
    if (mode === 'trig') {
      addUnique(
        'inverted',
        `${trigFn}(\\theta) = \\dfrac{${denVal}}{${numVal}}`,
        `Check numerator and denominator: $${trigFn}(\\theta) = \\frac{\\text{${pair.num}}}{\\text{${pair.den}}}$, so $${numVal}\\text{ cm}$ goes on top.`
      );
      addUnique(
        'wrong-fn',
        `${otherTrigFn}(\\theta) = \\dfrac{${numVal}}{${denVal}}`,
        `The given sides are ${pair.numWord} and ${pair.denWord}, which define $${trigFn}(\\theta)$.`
      );
    } else {
      addUnique(
        'inverted',
        `\\dfrac{\\text{${pair.num}}}{\\text{${pair.den}}} = \\dfrac{${denVal}}{${numVal}} \\;\\Rightarrow\\; \\theta = \\;?`,
        `Careful — ${pair.numWord} is $${numVal}\\text{ cm}$ and ${pair.denWord} is $${denVal}\\text{ cm}$, so put $${numVal}$ in the numerator.`
      );
      addUnique(
        'wrong-sum',
        `\\dfrac{\\text{${pair.num}}}{\\text{${pair.den}}} = \\dfrac{${numVal}}{${roundTo(numVal + denVal, 1)}} \\;\\Rightarrow\\; \\theta = \\;?`,
        `Compare the two side lengths directly ($${numVal}\\text{ cm}$ divided by $${denVal}\\text{ cm}$) rather than adding them.`
      );
    }
  }

  // Fallback safeguard so there are always 3 distinct options even for symmetric 45° triangles
  if (options.length < 3) {
    addUnique(
      'fallback',
      mode === 'trig'
        ? `x \\cdot ${knownVal} = ${trigFn}(${angleDeg}^\\circ)`
        : `\\dfrac{x}{${refDen}} = \\dfrac{${refNum}}{${knownVal}}`,
      `Check how each triangle's ${pair.numWord} and ${pair.denWord} line up as matching ratios.`
    );
  }

  return shuffleOptions(options);
}

/**
 * Builds clean reference triangle dimensions for a given angle.
 * Uses classic triples / clean unit-10 triangles so students in Similar Triangles mode
 * can reason cleanly without trig functions.
 */
function buildReferenceSides(angleDeg: number): { opp: number; adj: number; hyp: number } {
  if (angleDeg === 30) return { opp: 5, adj: 8.66, hyp: 10 };
  if (angleDeg === 37) return { opp: 3, adj: 4, hyp: 5 };
  if (angleDeg === 45) return { opp: 1, adj: 1, hyp: 1.41 };
  if (angleDeg === 53) return { opp: 4, adj: 3, hyp: 5 };
  if (angleDeg === 60) return { opp: 8.66, adj: 5, hyp: 10 };

  const rad = (angleDeg * Math.PI) / 180;
  return {
    opp: roundTo(10 * Math.sin(rad), 2),
    adj: roundTo(10 * Math.cos(rad), 2),
    hyp: 10,
  };
}

export function generatePracticeProblem(config: PracticeConfig): PracticeProblem {
  const ratio: TrigRatioType =
    config.ratioFilter === 'mixed' ? pick(RATIOS) : config.ratioFilter;
  const unknown: UnknownTarget =
    config.unknownFilter === 'mixed' ? pick(UNKNOWNS) : config.unknownFilter;
  const orientation: TriangleOrientation =
    config.orientation === 'random' ? pick(ORIENTATIONS) : config.orientation;

  const angleDeg =
    config.anglePool === 'friendly'
      ? pick(FRIENDLY_ANGLES)
      : randInt(18, 72);

  const refSides = buildReferenceSides(angleDeg);
  const rad = (angleDeg * Math.PI) / 180;
  const visualRatio = Math.min(Math.max(Math.tan(rad), 0.45), 1.35);

  const rVal = ratioValue(ratio, angleDeg);
  const pair = sidePairLabels(ratio);
  const trigFn = ratioNameFull(ratio);

  // Choose clean known numbers (including small numbers like 1, 2, 5, 8, 12 matching teacher examples 1/x = sin 30, x/2 = sin 48)
  const smallAndMedium = [1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20];
  const refNum = pair.num === 'O' ? refSides.opp : refSides.adj;
  const refDen = pair.den === 'H' ? refSides.hyp : refSides.adj;

  // Reference triangle diagram
  const refDiagram: RightTriangleDiagram = {
    type: 'rightTriangle',
    angle: `${angleDeg}°`,
    opp: `${refSides.opp} cm`,
    adj: `${refSides.adj} cm`,
    hyp: `${refSides.hyp} cm`,
    visualRatio,
    orientation: 'standard',
    colorCodeSides: true,
    focusRatio: ratio,
  };

  if (unknown === 'numerator') {
    // Form: x / knownDen = sin(theta)   (e.g. x/2 = sin 48°)
    const knownDen =
      config.mode === 'similar' && config.anglePool === 'friendly'
        ? roundTo(refDen * pick([2, 3, 4, 5, 2.5]), 1)
        : pick(smallAndMedium);

    const exact = knownDen * (config.mode === 'similar' ? refNum / refDen : rVal);
    const rounded = roundTo(exact, 2);
    const trapVal = roundTo(knownDen / rVal, 2);

    const diagram: RightTriangleDiagram = {
      type: 'rightTriangle',
      angle: `${angleDeg}°`,
      opp: pair.num === 'O' ? 'x' : undefined,
      adj: pair.num === 'A' ? 'x' : pair.den === 'A' ? `${knownDen} cm` : undefined,
      hyp: pair.den === 'H' ? `${knownDen} cm` : undefined,
      visualRatio,
      orientation,
      colorCodeSides: true,
      focusRatio: ratio,
    };

    const equationLatex =
      config.mode === 'trig'
        ? `\\dfrac{x}{${knownDen}} = ${trigFn}(${angleDeg}^\\circ)`
        : `\\dfrac{x}{${knownDen}} = \\dfrac{${refNum}}{${refDen}}`;

    const prompt =
      config.mode === 'trig'
        ? `Solve for $x$ (round to 2 decimal places if needed):`
        : `These two right triangles are similar (both have a $${angleDeg}^\\circ$ angle). Use the reference triangle to find $x$ (no trig buttons needed!):`;

    const steps =
      config.mode === 'trig'
        ? [
            {
              label: 'Identify sides relative to angle',
              latex: `\\dfrac{\\text{${pair.num}}}{\\text{${pair.den}}} = \\dfrac{x}{${knownDen}} = ${trigFn}(${angleDeg}^\\circ)`,
              note: `${pair.numWord} is unknown ($x$); ${pair.denWord} is $${knownDen}\\text{ cm}$.`,
            },
            {
              label: 'Connect to similar unit ratio',
              latex: `${trigFn}(${angleDeg}^\\circ) \\approx ${rVal.toFixed(4)}`,
              note: `In every $${angleDeg}^\\circ$ right triangle, $\\text{${pair.num}} / \\text{${pair.den}} \\approx ${rVal.toFixed(4)}$.`,
            },
            {
              label: 'Multiply both sides by the denominator',
              latex: `x = ${knownDen} \\times ${trigFn}(${angleDeg}^\\circ) \\approx ${rounded}\\text{ cm}`,
            },
          ]
        : [
            {
              label: 'Match corresponding sides (O, A, H)',
              latex: `\\dfrac{\\text{${pair.num}}}{\\text{${pair.den}}} = \\dfrac{x}{${knownDen}} = \\dfrac{${refNum}}{${refDen}}`,
              note: `Compare ${pair.numWord} over ${pair.denWord} in both similar triangles.`,
            },
            {
              label: 'Find the scale factor (or constant ratio)',
              latex: `k = \\dfrac{${knownDen}}{${refDen}} = ${roundTo(knownDen / refDen, 3)}`,
              note: `The target triangle is $${roundTo(knownDen / refDen, 2)}\\times$ as large as the reference triangle.`,
            },
            {
              label: 'Scale the corresponding side',
              latex: `x = ${refNum} \\times ${roundTo(knownDen / refDen, 3)} = ${rounded}\\text{ cm}`,
            },
          ];

    const equationOptions = buildEquationOptions({
      mode: config.mode,
      ratio,
      unknown,
      angleDeg,
      equationLatex,
      knownVal: knownDen,
      refSides,
      refNum,
      refDen,
    });

    return {
      id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      mode: config.mode,
      ratio,
      unknown,
      angleDeg,
      knownSideValue: knownDen,
      exactAnswer: rounded,
      unit: 'cm',
      orientation,
      equationLatex,
      equationOptions,
      prompt,
      diagram,
      referenceTriangle: { angleDeg, ...refSides, diagram: refDiagram },
      steps,
      commonTrapValue: trapVal,
      commonTrapMessage: `Careful — it looks like you divided instead of multiplying! Since x is in the numerator (x / ${knownDen}), multiply both sides by ${knownDen}.`,
    };
  }

  if (unknown === 'denominator') {
    // Form: knownNum / x = sin(theta)   (e.g. 1/x = sin 30°)
    const knownNum =
      config.mode === 'similar' && config.anglePool === 'friendly'
        ? roundTo(refNum * pick([2, 3, 4, 5, 1.5]), 1)
        : pick(smallAndMedium);

    const exact = knownNum / (config.mode === 'similar' ? refNum / refDen : rVal);
    const rounded = roundTo(exact, 2);
    const trapVal = roundTo(knownNum * rVal, 2);

    const diagram: RightTriangleDiagram = {
      type: 'rightTriangle',
      angle: `${angleDeg}°`,
      opp: pair.num === 'O' ? `${knownNum} cm` : undefined,
      adj: pair.num === 'A' ? `${knownNum} cm` : pair.den === 'A' ? 'x' : undefined,
      hyp: pair.den === 'H' ? 'x' : undefined,
      visualRatio,
      orientation,
      colorCodeSides: true,
      focusRatio: ratio,
    };

    const equationLatex =
      config.mode === 'trig'
        ? `\\dfrac{${knownNum}}{x} = ${trigFn}(${angleDeg}^\\circ)`
        : `\\dfrac{${knownNum}}{x} = \\dfrac{${refNum}}{${refDen}}`;

    const prompt =
      config.mode === 'trig'
        ? `Solve for $x$ (notice $x$ is in the denominator — round to 2 decimal places if needed):`
        : `These two right triangles are similar (both have a $${angleDeg}^\\circ$ angle). Find $x$ using the reference triangle:`;

    const steps =
      config.mode === 'trig'
        ? [
            {
              label: 'Write the ratio equation',
              latex: `\\dfrac{\\text{${pair.num}}}{\\text{${pair.den}}} = \\dfrac{${knownNum}}{x} = ${trigFn}(${angleDeg}^\\circ)`,
              note: `${pair.numWord} is $${knownNum}\\text{ cm}$; ${pair.denWord} is unknown ($x$).`,
            },
            {
              label: 'Multiply both sides by x, then divide by the ratio',
              latex: `${knownNum} = x \\cdot ${trigFn}(${angleDeg}^\\circ) \\;\\Rightarrow\\; x = \\dfrac{${knownNum}}{${trigFn}(${angleDeg}^\\circ)}`,
              note:
                pair.den === 'H'
                  ? `Sanity check: $x$ is the Hypotenuse, so $x$ MUST be longer than $${knownNum}\\text{ cm}$!`
                  : `Dividing by $${rVal.toFixed(4)}$ isolates $x$.`,
            },
            {
              label: 'Compute the final length',
              latex: `x = \\dfrac{${knownNum}}{${rVal.toFixed(4)}} \\approx ${rounded}\\text{ cm}`,
            },
          ]
        : [
            {
              label: 'Set up the similar-triangle proportion',
              latex: `\\dfrac{${knownNum}}{x} = \\dfrac{${refNum}}{${refDen}}`,
              note: `Match ${pair.numWord} to ${pair.numWord} and ${pair.denWord} to ${pair.denWord}.`,
            },
            {
              label: 'Find the scale factor between matching sides',
              latex: `k = \\dfrac{${knownNum}}{${refNum}} = ${roundTo(knownNum / refNum, 3)}`,
              note: `The target triangle is $${roundTo(knownNum / refNum, 2)}\\times$ as large as the reference triangle.`,
            },
            {
              label: 'Multiply the matching reference side by k',
              latex: `x = ${refDen} \\times ${roundTo(knownNum / refNum, 3)} = ${rounded}\\text{ cm}`,
            },
          ];

    const equationOptions = buildEquationOptions({
      mode: config.mode,
      ratio,
      unknown,
      angleDeg,
      equationLatex,
      knownVal: knownNum,
      refSides,
      refNum,
      refDen,
    });

    return {
      id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      mode: config.mode,
      ratio,
      unknown,
      angleDeg,
      knownSideValue: knownNum,
      exactAnswer: rounded,
      unit: 'cm',
      orientation,
      equationLatex,
      equationOptions,
      prompt,
      diagram,
      referenceTriangle: { angleDeg, ...refSides, diagram: refDiagram },
      steps,
      commonTrapValue: trapVal,
      commonTrapMessage: `Watch out — you multiplied ${knownNum} × ${rVal.toFixed(3)}! Because x is in the denominator (${knownNum}/x), divide instead: x = ${knownNum} ÷ ${rVal.toFixed(3)}.`,
    };
  }

  // unknown === 'angle'
  const scaleFactor = pick([2, 3, 4, 5]);
  const scaledNum = roundTo(refNum * scaleFactor, 2);
  const scaledDen = roundTo(refDen * scaleFactor, 2);

  // Build a bank of 4 distinct reference triangles for Similar Triangles mode (angle discovery without inverse trig!)
  const bankAngles = Array.from(
    new Set([
      angleDeg,
      ...(config.anglePool === 'friendly'
        ? FRIENDLY_ANGLES
        : [
            Math.max(15, angleDeg - 14),
            Math.min(75, angleDeg + 12),
            angleDeg > 45 ? 25 : 62,
          ]),
    ])
  )
    .slice(0, 4)
    .sort((a, b) => a - b);

  const referenceBank: ReferenceBankEntry[] = bankAngles.map((deg) => ({
    angle: deg,
    ...buildReferenceSides(deg),
  }));

  const diagram: RightTriangleDiagram = {
    type: 'rightTriangle',
    angle: 'θ',
    opp: pair.num === 'O' ? `${scaledNum} cm` : undefined,
    adj:
      pair.num === 'A'
        ? `${scaledNum} cm`
        : pair.den === 'A'
          ? `${scaledDen} cm`
          : undefined,
    hyp: pair.den === 'H' ? `${scaledDen} cm` : undefined,
    visualRatio,
    orientation,
    colorCodeSides: true,
    focusRatio: ratio,
  };

  const ratioDecimal = roundTo(scaledNum / scaledDen, 3);
  const exactAngle =
    ratio === 'sin'
      ? roundTo((Math.asin(Math.min(1, scaledNum / scaledDen)) * 180) / Math.PI, 1)
      : ratio === 'cos'
        ? roundTo((Math.acos(Math.min(1, scaledNum / scaledDen)) * 180) / Math.PI, 1)
        : roundTo((Math.atan(scaledNum / scaledDen) * 180) / Math.PI, 1);

  const equationLatex =
    config.mode === 'trig'
      ? `${trigFn}(\\theta) = \\dfrac{${scaledNum}}{${scaledDen}}`
      : `\\dfrac{\\text{${pair.num}}}{\\text{${pair.den}}} = \\dfrac{${scaledNum}}{${scaledDen}} \\;\\Rightarrow\\; \\theta = \\;?`;

  const prompt =
    config.mode === 'trig'
      ? `Find the measure of angle $\\theta$ (round to the nearest degree):`
      : `Compute the ratio $\\text{${pair.num}} / \\text{${pair.den}}$ and match it to the Reference Similar Triangle Table below to discover angle $\\theta$ (no inverse trig needed!):`;

  const steps =
    config.mode === 'trig'
      ? [
          {
            label: 'Identify the two given sides',
            latex: `${trigFn}(\\theta) = \\dfrac{\\text{${pair.num}}}{\\text{${pair.den}}} = \\dfrac{${scaledNum}}{${scaledDen}} \\approx ${ratioDecimal}`,
            note: `${pair.numWord} = $${scaledNum}\\text{ cm}$ and ${pair.denWord} = $${scaledDen}\\text{ cm}$.`,
          },
          {
            label: 'Use the inverse trig ratio to recover the angle',
            latex: `\\theta = ${trigFn}^{-1}\\!\\left(\\dfrac{${scaledNum}}{${scaledDen}}\\right) \\approx ${exactAngle}^\\circ`,
            note: `Rounded to the nearest degree: $${Math.round(exactAngle)}^\\circ$.`,
          },
        ]
      : [
          {
            label: 'Compute the side ratio inside the triangle',
            latex: `\\dfrac{\\text{${pair.num}}}{\\text{${pair.den}}} = \\dfrac{${scaledNum}}{${scaledDen}} \\approx ${ratioDecimal}`,
            note: `Notice this simplifies directly to $\\frac{${refNum}}{${refDen}}$ (scale factor $k = ${scaleFactor}$).`,
          },
          {
            label: 'Match to the Reference Similar Triangle Bank',
            latex: `\\text{Reference } ${angleDeg}^\\circ \\text{ triangle has } \\dfrac{${refNum}}{${refDen}} \\approx ${roundTo(refNum / refDen, 3)}`,
            note: `Because the side ratio matches, the triangles are similar, so $\\theta = ${angleDeg}^\\circ$!`,
          },
        ];

  const equationOptions = buildEquationOptions({
    mode: config.mode,
    ratio,
    unknown,
    angleDeg,
    equationLatex,
    knownVal: scaledNum,
    knownVal2: scaledDen,
    refSides,
    refNum,
    refDen,
  });

  return {
    id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    mode: config.mode,
    ratio,
    unknown,
    angleDeg,
    knownSideValue: scaledNum,
    knownSide2Value: scaledDen,
    exactAnswer: Math.round(exactAngle),
    unit: '°',
    orientation,
    equationLatex,
    equationOptions,
    prompt,
    diagram,
    referenceTriangle: { angleDeg, ...refSides, diagram: refDiagram },
    referenceBank,
    steps,
    commonTrapValue: 90 - Math.round(exactAngle),
    commonTrapMessage: `Close! ${90 - Math.round(exactAngle)}° is the OTHER acute angle in the triangle. Double-check which side is Opposite (O) and Adjacent (A) to θ.`,
  };
}

export function generatePracticeSet(config: PracticeConfig, count: number): PracticeProblem[] {
  const list: PracticeProblem[] = [];
  for (let i = 0; i < count; i++) {
    list.push(generatePracticeProblem(config));
  }
  return list;
}

export function exportPracticeSetToLatex(problems: PracticeProblem[], title: string): string {
  const lines: string[] = [
    `% ${title}`,
    `\\section*{${title}}`,
    '\\begin{enumerate}',
  ];

  problems.forEach((p) => {
    lines.push(`  \\item ${p.prompt} \\[ ${p.equationLatex} \\]`);
    lines.push(`  % Answer: ${p.exactAnswer}${p.unit === '°' ? '^\\circ' : ' \\text{ cm}'}`);
  });

  lines.push('\\end{enumerate}');
  return lines.join('\n');
}

export type StringGenUnknownFocus = 'match' | 'numerator' | 'denominator' | 'angle' | 'mixed';

export interface GeneratedFollowUpSet {
  setTitle: string;
  focusSummary: string;
  problems: import('../types').ProblemStep[];
}

/**
 * Pure client-side, deterministic-quality mathematical generator that builds a fresh set of
 * proportional algebra / similar-triangle / trig problems tailored to the active ProblemString.
 */
export function generateStringFollowUpProblems(
  str: import('../types').ProblemString,
  options: {
    count: number;
    unknownFocus: StringGenUnknownFocus;
    anglePool?: AnglePool;
  }
): GeneratedFollowUpSet {
  const count = Math.min(Math.max(options.count || 6, 3), 12);
  const pool: AnglePool = options.anglePool ?? (str.noCalc ? 'friendly' : 'any');
  const isTrigStage = str.category === 'trig' || str.category === 'solving';

  // Determine ratio filter based on active string ID/title
  let ratioFilter: 'mixed' | TrigRatioType = 'mixed';
  if (str.id === 'discovering-tangent' || str.id === 'nested-right-triangles') {
    ratioFilter = 'tan';
  } else if (str.id === 'sine-cosine-anchor') {
    ratioFilter = pick(['sin', 'cos']);
  }

  // Determine default unknown pattern when 'match' is selected
  const resolveUnknown = (idx: number): UnknownTarget => {
    if (options.unknownFocus === 'numerator') return 'numerator';
    if (options.unknownFocus === 'denominator') return 'denominator';
    if (options.unknownFocus === 'angle') return 'angle';
    if (options.unknownFocus === 'mixed') {
      const cycle: UnknownTarget[] = ['numerator', 'denominator', 'angle'];
      return cycle[idx % cycle.length];
    }
    // 'match' active string's pedagogical structure
    if (str.id === 'denominator-unknowns') return 'denominator';
    if (str.id === 'scaling-constant-ratios') return idx % 2 === 0 ? 'numerator' : 'denominator';
    if (idx === count - 1 && isTrigStage) return 'angle';
    return idx < Math.ceil(count / 2) ? 'numerator' : 'denominator';
  };

  const problems: import('../types').ProblemStep[] = [];

  for (let i = 0; i < count; i++) {
    const unknown = resolveUnknown(i);
    const mode: PracticeMode = isTrigStage ? 'trig' : 'similar';
    const effectiveRatio: 'mixed' | TrigRatioType =
      str.id === 'sine-cosine-anchor' ? (i % 2 === 0 ? 'sin' : 'cos') : ratioFilter;

    // For pure algebra strings when unknown !== angle, generate clean proportional / decimal equations
    if (str.category === 'algebra' && options.unknownFocus === 'match') {
      const friendlyDecs = [
        { num: 1, den: 2, dec: '0.5', val: 0.5 },
        { num: 3, den: 4, dec: '0.75', val: 0.75 },
        { num: 3, den: 5, dec: '0.6', val: 0.6 },
        { num: 4, den: 5, dec: '0.8', val: 0.8 },
        { num: 1, den: 4, dec: '0.25', val: 0.25 },
      ];
      const f = friendlyDecs[i % friendlyDecs.length];
      const k = pick([2, 3, 4, 5, 6, 8]);
      const useDecimal = i >= Math.floor(count / 2);

      if (unknown === 'denominator') {
        const top = f.num * k;
        const ans = f.den * k;
        problems.push({
          prompt: useDecimal
            ? 'Solve for $x$ (notice $x$ is in the denominator):'
            : 'Solve the proportion for $x$ mentally:',
          expr: useDecimal
            ? `\\dfrac{${top}}{x} = ${f.dec}`
            : `\\dfrac{${f.num}}{${f.den}} = \\dfrac{${top}}{x}`,
          answer: `$x = ${ans}$`,
          strategy: useDecimal
            ? `Divide $${top} \\div ${f.dec} = ${ans}$ (since $${f.dec} = \\frac{${f.num}}{${f.den}}$).`
            : `Scale both parts by $\\times ${k}$ ($${f.num} \\times ${k} = ${top}$, so $${f.den} \\times ${k} = ${ans}$).`,
          teacherMove: `Sanity check: because the ratio is less than $1$, must $x$ be larger or smaller than $${top}$?`,
          diagram: null,
        });
      } else {
        const bot = f.den * k;
        const ans = f.num * k;
        problems.push({
          prompt: useDecimal ? 'Solve for $x$:' : 'Solve the proportion for $x$ mentally:',
          expr: useDecimal
            ? `\\dfrac{x}{${bot}} = ${f.dec}`
            : `\\dfrac{${f.num}}{${f.den}} = \\dfrac{x}{${bot}}`,
          answer: `$x = ${ans}$`,
          strategy: useDecimal
            ? `Multiply $${bot} \\times ${f.dec} = ${ans}$ (or scale $\\frac{${f.num}}{${f.den}}$ by $\\times ${k}$).`
            : `Scale both parts by $\\times ${k}$ ($${f.den} \\times ${k} = ${bot}$, so $${f.num} \\times ${k} = ${ans}$).`,
          teacherMove: 'Ask students to solve both by scaling the fraction and by multiplying by the decimal.',
          diagram: null,
        });
      }
      continue;
    }

    const generated = generatePracticeProblem({
      mode,
      ratioFilter: effectiveRatio,
      unknownFilter: unknown,
      anglePool: pool,
      orientation: str.id === 'rotated-algebraic-similarity' ? pick(['mirrored', 'rotated90', 'inverted']) : 'random',
    });

    const ansText =
      generated.unknown === 'angle'
        ? `$\\theta \\approx ${generated.exactAnswer}^\\circ$`
        : `$x \\approx ${generated.exactAnswer}\\text{ cm}$`;

    const strategyText = generated.steps
      .map((s) => s.note || `$${s.latex}$`)
      .filter(Boolean)
      .slice(0, 2)
      .join(' ');

    const moveText =
      generated.unknown === 'denominator'
        ? 'Ask before solving: "Will $x$ be larger or smaller than the given side? Why?" Watch for multiplying instead of dividing.'
        : generated.unknown === 'angle'
          ? 'Ask students to identify which two colour-coded sides (O, A, or H) are given before computing the ratio.'
          : 'Invite students to connect this equation to scaling a similar right triangle by the given denominator.';

    problems.push({
      prompt: generated.prompt,
      expr: generated.equationLatex,
      answer: ansText,
      strategy: strategyText,
      teacherMove: moveText,
      diagram: generated.diagram,
    });
  }

  const focusLabelMap: Record<StringGenUnknownFocus, string> = {
    match: 'Matched to String Progression',
    numerator: 'Unknown in Numerator (x/a)',
    denominator: 'Unknown in Denominator (a/x)',
    angle: 'Finding Unknown Angles (θ)',
    mixed: 'Mixed Numerator, Denominator & Angle',
  };

  return {
    setTitle: `${str.title} — Practice Set`,
    focusSummary: `${count} freshly generated problems (${focusLabelMap[options.unknownFocus]} · ${pool === 'friendly' ? 'Friendly anchor angles' : 'Any acute angles 18°–72°'}).`,
    problems,
  };
}

