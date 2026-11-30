import { ProblemString } from '../types';

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickDifferent<T>(arr: T[], prev?: T): T {
  const pool = prev !== undefined && arr.length > 1 ? arr.filter((x) => x !== prev) : arr;
  return pick(pool);
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Shuffle-bag (deck) state per key so discrete pools cycle through every item
 * in random order before repeating, and never repeat the same item back-to-back.
 */
const shuffleBags = new Map<string, { queue: number[]; lastIdx: number | null }>();

function drawFromBag<T>(bagKey: string, items: T[]): T {
  if (items.length === 0) {
    throw new Error(`Empty pool for bag: ${bagKey}`);
  }
  if (items.length === 1) return items[0];

  let state = shuffleBags.get(bagKey);
  if (!state) {
    state = { queue: [], lastIdx: null };
    shuffleBags.set(bagKey, state);
  }

  if (state.queue.length === 0) {
    const indices = shuffle(items.map((_, idx) => idx));
    // Avoid immediate repeat across reshuffle boundary
    if (state.lastIdx !== null && indices[0] === state.lastIdx && indices.length > 1) {
      const swapWith = 1 + Math.floor(Math.random() * (indices.length - 1));
      [indices[0], indices[swapWith]] = [indices[swapWith], indices[0]];
    }
    state.queue = indices;
  }

  const nextIdx = state.queue.shift()!;
  state.lastIdx = nextIdx;
  return items[nextIdx];
}

/**
 * Tracks recent generated signatures per string ID so consecutive clicks
 * produce genuinely distinct number combinations.
 */
const recentSignatures = new Map<string, string[]>();
const MAX_RECENT_SIGNATURES = 10;

function isRecentSignature(stringId: string, sig: string): boolean {
  const list = recentSignatures.get(stringId);
  return list ? list.includes(sig) : false;
}

function recordSignature(stringId: string, sig: string): void {
  const list = recentSignatures.get(stringId) ?? [];
  list.push(sig);
  if (list.length > MAX_RECENT_SIGNATURES) {
    list.shift();
  }
  recentSignatures.set(stringId, list);
}

function generateFresh<T>(
  stringId: string,
  builder: () => { sig: string; value: T },
  maxAttempts = 20
): T {
  let result = builder();
  for (let i = 1; i < maxAttempts; i++) {
    if (!isRecentSignature(stringId, result.sig)) {
      break;
    }
    result = builder();
  }
  recordSignature(stringId, result.sig);
  return result.value;
}

function getNonTrivialDivisors(n: number): number[] {
  const divs: number[] = [];
  for (let d = 2; d <= n / 2; d++) {
    if (n % d === 0 && d !== n / d) {
      divs.push(d);
    }
  }
  return divs;
}

/**
 * Generates a mathematically coherent, clean-number classroom variant of any built-in problem string,
 * preserving the exact pedagogical scaffolding while giving fresh numbers for another class or practice round.
 */
export function generateStringVariant(base: ProblemString, variantNum: number): ProblemString {
  const nextVariant = variantNum + 1;

  switch (base.id) {
    case 'scaling-constant-ratios': {
      // Friendly base ratios with clean terminating decimals (100 % den === 0)
      const ratioPool = [
        { num: 1, den: 4, dec: '0.25', decVal: 0.25, angleApprox: '14^\\circ' },
        { num: 3, den: 4, dec: '0.75', decVal: 0.75, angleApprox: '37^\\circ' },
        { num: 1, den: 5, dec: '0.2', decVal: 0.2, angleApprox: '11^\\circ' },
        { num: 2, den: 5, dec: '0.4', decVal: 0.4, angleApprox: '22^\\circ' },
        { num: 3, den: 5, dec: '0.6', decVal: 0.6, angleApprox: '31^\\circ' },
        { num: 4, den: 5, dec: '0.8', decVal: 0.8, angleApprox: '39^\\circ' },
        { num: 3, den: 10, dec: '0.3', decVal: 0.3, angleApprox: '17^\\circ' },
        { num: 7, den: 10, dec: '0.7', decVal: 0.7, angleApprox: '35^\\circ' },
        { num: 9, den: 10, dec: '0.9', decVal: 0.9, angleApprox: '42^\\circ' },
        { num: 3, den: 20, dec: '0.15', decVal: 0.15, angleApprox: '9^\\circ' },
        { num: 7, den: 20, dec: '0.35', decVal: 0.35, angleApprox: '19^\\circ' },
        { num: 9, den: 20, dec: '0.45', decVal: 0.45, angleApprox: '24^\\circ' },
        { num: 11, den: 20, dec: '0.55', decVal: 0.55, angleApprox: '29^\\circ' },
        { num: 13, den: 20, dec: '0.65', decVal: 0.65, angleApprox: '33^\\circ' },
        { num: 17, den: 20, dec: '0.85', decVal: 0.85, angleApprox: '40^\\circ' },
      ];

      const { cfg, s1, s2, sFinal } = generateFresh(base.id, () => {
        const pickedCfg = drawFromBag('scaling-ratio', ratioPool);
        const pickedS1 = pick([2, 3, 4, 5]);
        const pickedS2 = pickDifferent([4, 6, 8, 10], pickedS1);
        const pickedSFinal = pick(
          [2, 3, 4, 5, 6, 7, 8].filter((s) => s !== pickedS1 && s !== pickedS2)
        );
        return {
          sig: `${pickedCfg.num}/${pickedCfg.den}-${pickedS1}-${pickedS2}-${pickedSFinal}`,
          value: { cfg: pickedCfg, s1: pickedS1, s2: pickedS2, sFinal: pickedSFinal },
        };
      });

      const n1 = cfg.num * s1;
      const d1 = cfg.den * s1;
      const n2 = cfg.num * s2;
      const d2 = cfg.den * s2;
      const halfN2 = n2 / 2;
      const halfD2 = d2 / 2;
      const p100 = Math.round(cfg.decVal * 100);
      const finalDen = cfg.den * sFinal;
      const finalNum = cfg.num * sFinal;

      return {
        ...base,
        variantNumber: nextVariant,
        bigIdea: `Students build flexible proportional reasoning—scaling between ratios, halving and doubling, and using the constant ${cfg.dec} multiplier—rather than relying blindly on cross-multiplication.`,
        problems: [
          {
            prompt: 'Solve for $x$ mentally:',
            expr: `\\dfrac{${cfg.num}}{${cfg.den}} = \\dfrac{${n1}}{x}`,
            answer: `$x = ${d1}$`,
            strategy: `Multiply both numerator and denominator by $${s1}$ ($\\times ${s1}$ scale factor).`,
            teacherMove: `Model this in a ratio table. Ask: "Why doesn’t adding ${n1 - cfg.num} to the bottom keep the ratio equivalent?"`,
            diagram: {
              type: 'ratioTable',
              row1: 'Num',
              row2: 'Den',
              cols: [
                [String(cfg.num), String(cfg.den)],
                [String(n1), 'x'],
              ],
            },
          },
          {
            prompt: 'Solve for $x$:',
            expr: `\\dfrac{${cfg.num}}{${cfg.den}} = \\dfrac{x}{${d2}}`,
            answer: `$x = ${n2}$`,
            strategy: `Scale factor of $\\times ${s2}$ ($${cfg.den} \\times ${s2} = ${d2}$, so $${cfg.num} \\times ${s2} = ${n2}$).`,
            teacherMove: `Add $(${n2}, ${d2})$ to the growing ratio table on the board.`,
          },
          {
            prompt: 'Solve for $x$:',
            expr: `\\dfrac{${cfg.num}}{${cfg.den}} = \\dfrac{${n2}}{x}`,
            answer: `$x = ${d2}$`,
            strategy: 'Directly reuses Problem 2—numerator and denominator positions stay matched.',
            teacherMove: 'Celebrate students who look back at Problem 2 rather than recalculating.',
          },
          {
            prompt: 'Use Problem 3 to find $x$:',
            expr: `\\dfrac{${cfg.num}}{${cfg.den}} = \\dfrac{${halfN2}}{x}`,
            answer: `$x = ${halfD2}$`,
            strategy: `$${halfN2}$ is half of $${n2}$, so $x$ must be half of $${d2}$, giving $${halfD2}$.`,
            teacherMove: `Draw a $\\div 2$ arrow from $(${n2}, ${d2})$ to show how halving makes decimals effortless.`,
            diagram: {
              type: 'ratioTable',
              row1: 'Num',
              row2: 'Den',
              cols: [
                [String(cfg.num), String(cfg.den)],
                [String(n2), String(d2)],
                [String(halfN2), 'x'],
              ],
            },
          },
          {
            prompt: 'Now scale to $100$:',
            expr: `\\dfrac{${cfg.num}}{${cfg.den}} = \\dfrac{x}{100}`,
            answer: `$x = ${p100}$ (ratio equals $${cfg.dec}$)`,
            strategy: `Scale the base ratio by $\\times ${100 / cfg.den}$ to reach denominator $100$.`,
            teacherMove: `Establish that every ratio in the table reduces to the same decimal: $${cfg.dec}$.`,
          },
          {
            prompt: 'Bridge to Trig Equations — solve for $x$:',
            expr: `${cfg.dec} = \\dfrac{x}{${finalDen}}`,
            answer: `$x = ${finalNum}$`,
            strategy: `Rewrite $${cfg.dec}$ as $\\frac{${cfg.num}}{${cfg.den}}$ and scale by $\\times ${sFinal}$, or multiply $${finalDen} \\times ${cfg.dec} = ${finalNum}$.`,
            teacherMove: `Connect forward: "Soon, $${cfg.dec}$ will be written as $\\tan(${cfg.angleApprox})$. You already know how to solve it!"`,
          },
        ],
      };
    }

    case 'denominator-unknowns': {
      const decSpecs = [
        { dec: 0.2, step: 5, label: '\\sin(12^\\circ)' },
        { dec: 0.25, step: 4, label: '\\tan(14^\\circ)' },
        { dec: 0.3, step: 10, label: '\\sin(17^\\circ)' },
        { dec: 0.4, step: 5, label: '\\sin(24^\\circ)' },
        { dec: 0.6, step: 5, label: '\\sin(37^\\circ)' },
        { dec: 0.7, step: 10, label: '\\tan(35^\\circ)' },
        { dec: 0.75, step: 4, label: '\\tan(37^\\circ)' },
        { dec: 0.8, step: 5, label: '\\sin(53^\\circ)' },
      ];

      const { a, q1, ans1, b, c, decPair } = generateFresh(base.id, () => {
        const pickedA = drawFromBag('denom-a', [12, 14, 15, 18, 20, 21, 24, 28, 30, 32, 36, 40, 42, 45, 48]);
        const divs = getNonTrivialDivisors(pickedA);
        const pickedQ1 = pick(divs);
        const pickedAns1 = pickedA / pickedQ1;
        const pickedB = pick(
          [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18].filter((n) => n !== pickedA)
        );
        const pickedC = pick(
          [7, 9, 11, 13, 15, 17, 19, 21, 23, 25].filter((n) => n !== pickedA && n !== pickedB)
        );
        const spec = drawFromBag('denom-dec', decSpecs);
        const mult = pick([2, 3, 4, 5, 6]);
        const ans = spec.step * mult;
        const num = Math.round(ans * spec.dec);
        return {
          sig: `${pickedA}-${pickedQ1}-${pickedB}-${pickedC}-${spec.dec}-${ans}`,
          value: {
            a: pickedA,
            q1: pickedQ1,
            ans1: pickedAns1,
            b: pickedB,
            c: pickedC,
            decPair: { num, dec: spec.dec, ans, label: spec.label },
          },
        };
      });

      const halfA = a % 2 === 0 ? String(a / 2) : (a / 2).toFixed(1);

      return {
        ...base,
        variantNumber: nextVariant,
        problems: [
          {
            prompt: 'Solve for $x$:',
            expr: `\\dfrac{${a}}{x} = ${q1}`,
            answer: `$x = ${ans1}$`,
            strategy: `Intuitive division: "${a} divided by what equals ${q1}?"`,
            teacherMove: 'Have students read the equation aloud as a division question first.',
          },
          {
            prompt: 'Solve for $x$:',
            expr: `\\dfrac{${a}}{x} = ${ans1}`,
            answer: `$x = ${q1}$`,
            strategy: `Factor-pair swap with Problem 1 ($${q1}$ and $${ans1}$ trade places).`,
            teacherMove: 'Ask why swapping the denominator and quotient always preserves equality.',
          },
          {
            prompt: 'Look closely at the decimal — solve for $x$:',
            expr: `\\dfrac{${a}}{x} = 0.5`,
            answer: `$x = ${a * 2}$`,
            strategy: `$${a}$ is half ($0.5$) of $${a * 2}$.`,
            teacherMove: `If a student says "${halfA}", test $\\frac{${a}}{${halfA}} = 2 \\neq 0.5$ together on the board.`,
          },
          {
            prompt: 'Solve for $x$:',
            expr: `\\dfrac{${b}}{x} = 0.5`,
            answer: `$x = ${b * 2}$`,
            strategy: `$${b}$ is half of $${b * 2}$, or $x = ${b} \\div 0.5 = ${b * 2}$.`,
            teacherMove: `Connect to a $30^\\circ$ triangle: if opposite is $${b}\\text{ cm}$, hypotenuse must be $${b * 2}\\text{ cm}$.`,
          },
          {
            prompt: 'Use Problem 4 to solve:',
            expr: `\\dfrac{${b}}{x} = 0.25`,
            answer: `$x = ${b * 4}$`,
            strategy: `Quotient halved ($0.5 \\to 0.25$), so denominator doubles ($${b * 2} \\to ${b * 4}$).`,
            teacherMove: 'Highlight inverse covariance: dividing by a larger denominator makes the ratio smaller.',
          },
          {
            prompt: 'Generalise with a quick mental check:',
            expr: `\\dfrac{${c}}{x} = 0.5`,
            answer: `$x = ${c * 2}$`,
            strategy: `$x = ${c} \\div 0.5 = ${c * 2}$.`,
            teacherMove: 'Reinforce the general structure: $\\frac{a}{x} = r \\Rightarrow x = \\frac{a}{r}$.',
          },
          {
            prompt: 'Trig Readiness Challenge:',
            expr: `\\dfrac{${decPair.num}}{x} = ${decPair.dec}`,
            answer: `$x = ${decPair.ans}$`,
            strategy: `$x = ${decPair.num} \\div ${decPair.dec} = ${decPair.ans}$.`,
            teacherMove: `Note that $${decPair.dec} \\approx ${decPair.label}$—students just solved a denominator trig equation mentally!`,
          },
        ],
      };
    }

    case 'nested-right-triangles': {
      // Pythagorean triples (both orientations) for crisp mental hypotenuse scaling
      const triples = [
        { opp: 3, adj: 4, hyp: 5, ratio: 0.75 },
        { opp: 4, adj: 3, hyp: 5, ratio: 1.25 },
        { opp: 5, adj: 12, hyp: 13, ratio: 0.52 },
        { opp: 12, adj: 5, hyp: 13, ratio: 1.35 },
        { opp: 8, adj: 15, hyp: 17, ratio: 0.58 },
        { opp: 15, adj: 8, hyp: 17, ratio: 1.3 },
        { opp: 7, adj: 24, hyp: 25, ratio: 0.45 },
        { opp: 6, adj: 8, hyp: 10, ratio: 0.75 },
        { opp: 8, adj: 6, hyp: 10, ratio: 1.25 },
        { opp: 9, adj: 12, hyp: 15, ratio: 0.75 },
        { opp: 12, adj: 9, hyp: 15, ratio: 1.25 },
      ];

      const { t, k2, k3, k4, k6 } = generateFresh(base.id, () => {
        const pickedT = drawFromBag('nested-triple', triples);
        const pickedK2 = pick([2, 3, 4]);
        const pickedK3 = pick([3, 4, 5, 6].filter((k) => k > pickedK2));
        const pickedK4 = pickedK2 + pickedK3;
        const pickedK6 = pick([2, 3, 4]);
        return {
          sig: `${pickedT.opp}-${pickedT.adj}-${pickedK2}-${pickedK3}-${pickedK6}`,
          value: { t: pickedT, k2: pickedK2, k3: pickedK3, k4: pickedK4, k6: pickedK6 },
        };
      });

      const extraX = t.adj * (k6 - 1);

      return {
        ...base,
        variantNumber: nextVariant,
        problems: [
          {
            prompt: `A right triangle has horizontal leg $${t.adj}\\text{ cm}$ and vertical leg $${t.opp}\\text{ cm}$. What is the ratio vertical / horizontal?`,
            expr: '\\dfrac{\\text{vertical}}{\\text{horizontal}} = \\;?',
            answer: `$\\dfrac{${t.opp}}{${t.adj}}$`,
            strategy: `Direct leg ratio from the $${t.opp}\\text{–}${t.adj}\\text{–}${t.hyp}$ right triangle.`,
            teacherMove: 'Connect vertical/horizontal directly to Grade 9 slope.',
            diagram: {
              type: 'rightTriangle',
              adj: `${t.adj} cm`,
              opp: `${t.opp} cm`,
              angle: 'θ',
              visualRatio: t.ratio,
            },
          },
          {
            prompt: `A larger nested right triangle shares angle $\\theta$. Its horizontal leg is $${t.adj * k2}\\text{ cm}$. Find vertical leg $y$:`,
            expr: `\\dfrac{${t.opp}}{${t.adj}} = \\dfrac{y}{${t.adj * k2}}`,
            answer: `$y = ${t.opp * k2}\\text{ cm}$`,
            strategy: `Horizontal leg scaled by $\\times ${k2}$ ($${t.adj} \\to ${t.adj * k2}$), so vertical leg scales by $\\times ${k2}$ ($${t.opp} \\to ${t.opp * k2}$).`,
            teacherMove: 'Confirm AA similarity: shared acute angle $\\theta$ plus two $90^\\circ$ angles.',
            diagram: {
              type: 'nestedTriangles',
              innerAdj: String(t.adj),
              innerOpp: String(t.opp),
              outerFullAdj: `${t.adj * k2} cm`,
              outerOpp: 'y',
            },
          },
          {
            prompt: `Stretch further: full horizontal leg is $${t.adj * k3}\\text{ cm}$. Find vertical leg $y$ and hypotenuse $h$:`,
            expr: 'y = \\;?, \\quad h = \\;?',
            answer: `$y = ${t.opp * k3}\\text{ cm},\\; h = ${t.hyp * k3}\\text{ cm}$`,
            strategy: `$\\times ${k3}$ scale factor on the $${t.opp}\\text{–}${t.adj}\\text{–}${t.hyp}$ triple.`,
            teacherMove: `Scaling the base hypotenuse ($${t.hyp} \\times ${k3} = ${t.hyp * k3}$) avoids squaring large numbers.`,
            diagram: {
              type: 'nestedTriangles',
              innerAdj: String(t.adj),
              innerOpp: String(t.opp),
              outerFullAdj: `${t.adj * k3} cm`,
              outerOpp: 'y',
            },
          },
          {
            prompt: `Work backward: the vertical leg is $${t.opp * k4}\\text{ cm}$. Find the full horizontal leg $x$:`,
            expr: `\\dfrac{${t.opp}}{${t.adj}} = \\dfrac{${t.opp * k4}}{x}`,
            answer: `$x = ${t.adj * k4}\\text{ cm}$`,
            strategy: `Vertical scaled by $\\times ${k4}$ ($${t.opp} \\to ${t.opp * k4}$), so base scales by $\\times ${k4}$ ($${t.adj} \\to ${t.adj * k4}$).`,
            teacherMove: `Notice $${t.opp * k4} = ${t.opp * k2} + ${t.opp * k3}$, so you can add the bases from Problems 2 and 3!`,
            diagram: {
              type: 'nestedTriangles',
              innerAdj: String(t.adj),
              innerOpp: String(t.opp),
              outerFullAdj: 'x',
              outerOpp: `${t.opp * k4} cm`,
            },
          },
          {
            prompt: 'Generalise algebraically: if the horizontal leg is $w$, write an expression for the vertical leg:',
            expr: '\\text{vertical} = \\;?',
            answer: `$\\dfrac{${t.opp}}{${t.adj}}w$`,
            strategy: `Constant ratio within every nested triangle: $\\frac{y}{w} = \\frac{${t.opp}}{${t.adj}} \\Rightarrow y = \\frac{${t.opp}}{${t.adj}}w$.`,
            teacherMove: `Link to linear relations: the hypotenuse lies on the line $y = \\frac{${t.opp}}{${t.adj}}x$.`,
            diagram: {
              type: 'nestedTriangles',
              innerAdj: String(t.adj),
              innerOpp: String(t.opp),
              outerFullAdj: 'w',
              outerOpp: '?',
            },
          },
          {
            prompt: `Careful! The outer base is split into $${t.adj}\\text{ cm}$ and $x$, with outer vertical leg $${t.opp * k6}\\text{ cm}$. Find $x$:`,
            expr: `\\dfrac{${t.opp}}{${t.adj}} = \\dfrac{${t.opp * k6}}{${t.adj} + x}`,
            answer: `$x = ${extraX}\\text{ cm}$`,
            strategy: `Full base must be $${t.adj * k6}\\text{ cm}$, so $${t.adj} + x = ${t.adj * k6} \\Rightarrow x = ${extraX}\\text{ cm}$.`,
            teacherMove: `Catch students who answer $${t.adj * k6}$ by tracing the whole bottom leg vs. the outer segment $x$.`,
            diagram: {
              type: 'nestedTriangles',
              innerAdj: String(t.adj),
              innerOpp: String(t.opp),
              outerExtraAdj: 'x',
              outerOpp: String(t.opp * k6),
            },
          },
        ],
      };
    }

    case 'rotated-algebraic-similarity': {
      const gapRatios = [
        { num: 2, den: 5 },
        { num: 3, den: 5 },
        { num: 2, den: 7 },
        { num: 3, den: 7 },
        { num: 4, den: 7 },
        { num: 3, den: 8 },
        { num: 5, den: 8 },
        { num: 4, den: 9 },
        { num: 5, den: 9 },
      ];

      const {
        s1,
        s2,
        k1,
        r1,
        r2,
        rk,
        fBase,
        fMult,
        xVal,
        addC,
        algA,
        algScale,
        algB2,
        gapScale,
        numRatio,
        denRatio,
        gapAdd,
        gapAns,
      } = generateFresh(base.id, () => {
        const pickedS1 = pick([2, 3, 4, 5, 6, 7]);
        const pickedS2 = pickedS1 + pick([2, 3, 4, 5]);
        const pickedK1 = pick([2, 3, 4, 5]);

        const pickedR1 = pick([3, 4, 5, 6, 7, 8]);
        const pickedR2 = pickedR1 + pick([3, 4, 5, 6, 7, 8]);
        const pickedRk = pick([2, 3, 4, 5]);

        const pickedFMult = pick([1.5, 2.5]);
        const fa = pick([4, 6, 8, 10, 12]);
        const fb = pick([6, 8, 10, 12, 14, 16].filter((n) => n > fa));
        const pickedFBase = {
          a: fa,
          b: fb,
          a2: Math.round(fa * pickedFMult),
          b2: Math.round(fb * pickedFMult),
        };

        const pickedXVal = pick([2, 3, 4, 5, 6, 7, 8, 9]);
        const pickedAddC = pick([2, 3, 4, 5, 6, 7]);
        const pickedAlgA = pick([3, 4, 5, 6, 7, 8]);
        const pickedAlgScale = pick([2, 3, 4]);
        const pickedAlgB2 = pickedAlgScale * (pickedXVal + pickedAddC);

        const pickedGapRatio = drawFromBag('rotated-gap-ratio', gapRatios);
        const pickedGapScale = pick([2, 3, 4, 5]);
        const pickedGapAdd = (pickedGapRatio.den - pickedGapRatio.num) * pickedGapScale;
        const pickedGapAns = pickedGapRatio.num * pickedGapScale;

        return {
          sig: `${pickedS1}-${pickedK1}-${pickedR1}-${pickedFMult}-${fa}-${pickedXVal}-${pickedAlgScale}-${pickedGapRatio.num}/${pickedGapRatio.den}-${pickedGapScale}`,
          value: {
            s1: pickedS1,
            s2: pickedS2,
            k1: pickedK1,
            r1: pickedR1,
            r2: pickedR2,
            rk: pickedRk,
            fBase: pickedFBase,
            fMult: pickedFMult,
            xVal: pickedXVal,
            addC: pickedAddC,
            algA: pickedAlgA,
            algScale: pickedAlgScale,
            algB2: pickedAlgB2,
            gapScale: pickedGapScale,
            numRatio: pickedGapRatio.num,
            denRatio: pickedGapRatio.den,
            gapAdd: pickedGapAdd,
            gapAns: pickedGapAns,
          },
        };
      });

      const gapParts = denRatio - numRatio;
      const fracHint =
        fMult === 1.5
          ? `$${fBase.a} \\to ${fBase.a2}$ is $\\times 1.5$ (add half), so $${fBase.b} + ${fBase.b / 2} = ${fBase.b2}$.`
          : `$${fBase.a} \\to ${fBase.a2}$ is $\\times 2.5$ (double and add half), so $${fBase.b * 2} + ${fBase.b / 2} = ${fBase.b2}$.`;

      return {
        ...base,
        variantNumber: nextVariant,
        problems: [
          {
            prompt: 'Both triangles are similar (same orientation, sides in $\\text{cm}$). Find $x$:',
            expr: `\\dfrac{${s1}}{${s2}} = \\dfrac{${s1 * k1}}{x}`,
            answer: `$x = ${s2 * k1}\\text{ cm}$`,
            strategy: `Scale factor $\\times ${k1}$ between triangles ($${s1} \\to ${s1 * k1}$, so $${s2} \\to ${s2 * k1}$).`,
            teacherMove: 'Establish corresponding side scaling before introducing rotation.',
            diagram: {
              type: 'similarPair',
              rotated: false,
              t1: { a: String(s1), b: String(s2) },
              t2: { a: String(s1 * k1), b: 'x' },
            },
          },
          {
            prompt: 'Now the second triangle is rotated! Use the marked angle to match sides and find $x$:',
            expr: `\\dfrac{${r1}}{${r2}} = \\dfrac{${r1 * rk}}{x}`,
            answer: `$x = ${r2 * rk}\\text{ cm}$`,
            strategy: `Opposite the marked angle: $${r1} \\to ${r1 * rk}$ ($\\times ${rk}$). Adjacent side: $${r2} \\times ${rk} = ${r2 * rk}$.`,
            teacherMove: 'Ask students to name sides relative to the marked angle (across vs. next to).',
            diagram: {
              type: 'similarPair',
              rotated: true,
              t1: { a: String(r1), b: String(r2) },
              t2: { a: String(r1 * rk), b: 'x' },
            },
          },
          {
            prompt: `Fractional scale factor ($\\times ${fMult}$) — rotated similar triangles. Find $x$:`,
            expr: `\\dfrac{${fBase.a}}{${fBase.b}} = \\dfrac{${fBase.a2}}{x}`,
            answer: `$x = ${fBase.b2}\\text{ cm}$`,
            strategy: fracHint,
            teacherMove: 'Highlight mental fraction scaling alongside reducing the ratio first.',
            diagram: {
              type: 'similarPair',
              rotated: true,
              t1: { a: String(fBase.a), b: String(fBase.b) },
              t2: { a: String(fBase.a2), b: 'x' },
            },
          },
          {
            prompt: `Algebraic side length: scale factor is $\\times ${algScale}$. Solve for $x$:`,
            expr: `\\dfrac{${algA}}{x + ${addC}} = \\dfrac{${algA * algScale}}{${algB2}}`,
            answer: `$x = ${xVal}$`,
            strategy: `Since $${algA} \\times ${algScale} = ${algA * algScale}$, we know $x + ${addC} = ${algB2 / algScale} \\Rightarrow x = ${xVal}$.`,
            teacherMove: `Compare scaling reasoning ($x + ${addC} = ${algB2} \\div ${algScale}$) with cross-multiplying.`,
            diagram: {
              type: 'similarPair',
              rotated: false,
              t1: { a: String(algA), b: `x + ${addC}` },
              t2: { a: String(algA * algScale), b: String(algB2) },
            },
          },
          {
            prompt: 'Classic Nested-Triangle Algebra Equation — solve for $x$:',
            expr: `\\dfrac{x}{x + ${gapAdd}} = \\dfrac{${numRatio}}{${denRatio}}`,
            answer: `$x = ${gapAns}$`,
            strategy: `Gap between denominator and numerator is $${gapAdd}$; in $\\frac{${numRatio}}{${denRatio}}$ the gap is $${gapParts}$ parts, so $1$ part $= ${gapScale} \\Rightarrow x = ${gapAns}$.`,
            teacherMove: `Compare algebraic distribution ($${denRatio}x = ${numRatio}x + ${numRatio} \\cdot ${gapAdd}$) with part-gap scaling.`,
          },
        ],
      };
    }

    case 'discovering-tangent': {
      const steepAngles = [
        { deg: 60, approx: '1.73', ratio: 1.25 },
        { deg: 65, approx: '2.14', ratio: 1.3 },
        { deg: 70, approx: '2.75', ratio: 1.35 },
        { deg: 75, approx: '3.73', ratio: 1.4 },
        { deg: 80, approx: '5.67', ratio: 1.45 },
      ];

      const { a45, big45, scale37Init, scale37A, scale37B, steep } = generateFresh(base.id, () => {
        const pickedA45 = pick([4, 5, 6, 7, 8, 9, 10, 11, 12]);
        const pickedBig45 = pick([14, 16, 18, 19, 21, 23, 25, 27, 28, 32, 35]);
        const pickedInit = pick([2, 3, 4, 5]);
        const pickedA = pick([3, 4, 5, 6, 7, 8, 9].filter((s) => s !== pickedInit));
        const pickedB = pick([2, 3, 4, 5, 6, 7].filter((s) => s !== pickedInit && s !== pickedA));
        const pickedSteep = drawFromBag('tangent-steep', steepAngles);
        return {
          sig: `${pickedA45}-${pickedBig45}-${pickedInit}-${pickedA}-${pickedB}-${pickedSteep.deg}`,
          value: {
            a45: pickedA45,
            big45: pickedBig45,
            scale37Init: pickedInit,
            scale37A: pickedA,
            scale37B: pickedB,
            steep: pickedSteep,
          },
        };
      });

      const adj37Init = 4 * scale37Init;
      const opp37Init = 3 * scale37Init;
      const adj37A = 4 * scale37A;
      const opp37A = 3 * scale37A;
      const opp37B = 3 * scale37B;
      const adj37B = 4 * scale37B;

      return {
        ...base,
        variantNumber: nextVariant,
        problems: [
          {
            prompt: `A right triangle has a $45^\\circ$ angle and adjacent leg $${a45}\\text{ m}$. Find the opposite leg and $\\text{opp}/\\text{adj}$:`,
            expr: '\\tan(45^\\circ) = \\dfrac{\\text{opp}}{\\text{adj}} = \\;?',
            answer: `$\\text{opp} = ${a45}\\text{ m};\\; \\tan(45^\\circ) = 1$`,
            strategy: 'Both acute angles are $45^\\circ$, forming an isosceles right triangle with equal legs.',
            teacherMove: 'Ask students how we know the legs are equal purely from angle properties.',
            diagram: {
              type: 'rightTriangle',
              angle: '45°',
              adj: `${a45} m`,
              opp: '?',
              visualRatio: 1.0,
              highlight: 'opp',
            },
          },
          {
            prompt: `Same $45^\\circ$ angle, larger triangle: adjacent leg $= ${big45}\\text{ m}$. What is the opposite leg?`,
            expr: `\\tan(45^\\circ) = \\dfrac{x}{${big45}} = 1`,
            answer: `$x = ${big45}\\text{ m}$`,
            strategy: 'All $45^\\circ$ right triangles are similar, locking $\\text{opp}/\\text{adj} = 1$.',
            teacherMove: 'Reinforce that $\\tan(45^\\circ) = 1$ holds regardless of triangle size.',
            diagram: {
              type: 'rightTriangle',
              angle: '45°',
              adj: `${big45} m`,
              opp: 'x',
              visualRatio: 1.0,
              highlight: 'opp',
            },
          },
          {
            prompt: `For $37^\\circ$, $\\tan(37^\\circ) \\approx 0.75$. If adjacent $= ${adj37Init}\\text{ m}$, find opposite:`,
            expr: `0.75 = \\dfrac{x}{${adj37Init}}`,
            answer: `$x = ${opp37Init}\\text{ m}$`,
            strategy: `$0.75 = \\frac{3}{4} = \\frac{${opp37Init}}{${adj37Init}}$, so opposite is $${opp37Init}\\text{ m}$.`,
            teacherMove: `Link back to the $3\\text{–}4\\text{–}5$ triangle scaled by $\\times ${scale37Init}$.`,
            diagram: {
              type: 'rightTriangle',
              angle: '37°',
              adj: `${adj37Init} m`,
              opp: 'x',
              visualRatio: 0.75,
              highlight: 'opp',
            },
          },
          {
            prompt: `Same $37^\\circ$ angle ($\\tan 37^\\circ \\approx 0.75$). Adjacent $= ${adj37A}\\text{ m}$. Find opposite $x$:`,
            expr: `0.75 = \\dfrac{x}{${adj37A}}`,
            answer: `$x = ${opp37A}\\text{ m}$`,
            strategy: `Scale the $3\\text{–}4$ base by $\\times ${scale37A}$, or multiply $${adj37A} \\times 0.75 = ${opp37A}$.`,
            teacherMove: 'Compare scaling a similar triangle with solving the equation algebraically.',
            diagram: {
              type: 'rightTriangle',
              angle: '37°',
              adj: `${adj37A} m`,
              opp: 'x',
              visualRatio: 0.75,
              highlight: 'opp',
            },
          },
          {
            prompt: `Flip the unknown! Same $37^\\circ$ angle ($\\tan 37^\\circ \\approx 0.75$), opposite $= ${opp37B}\\text{ m}$. Find adjacent $x$:`,
            expr: `0.75 = \\dfrac{${opp37B}}{x}`,
            answer: `$x = ${adj37B}\\text{ m}$`,
            strategy: `Since $\\frac{3}{4} = \\frac{${opp37B}}{${adj37B}}$, adjacent $= ${adj37B}\\text{ m}$ (or $${opp37B} \\div 0.75 = ${adj37B}$).`,
            teacherMove: `Reasonableness check: for $37^\\circ < 45^\\circ$, should adjacent be longer than $${opp37B}\\text{ m}$?`,
            diagram: {
              type: 'rightTriangle',
              angle: '37°',
              adj: 'x',
              opp: `${opp37B} m`,
              visualRatio: 0.75,
              highlight: 'adj',
            },
          },
          {
            prompt: `Prediction check (no calculator): For a $${steep.deg}^\\circ$ angle, is $\\tan(${steep.deg}^\\circ)$ less than $1$, equal to $1$, or greater than $1$?`,
            expr: `\\tan(${steep.deg}^\\circ) \\; < 1,\\; = 1,\\; \\text{or } > 1 \\;?`,
            answer: `Greater than $1$ ($\\tan ${steep.deg}^\\circ \\approx ${steep.approx}$)`,
            strategy: `$${steep.deg}^\\circ > 45^\\circ$, so the opposite side is much taller than the adjacent leg.`,
            teacherMove: `Sketch $37^\\circ$, $45^\\circ$, and $${steep.deg}^\\circ$ sharing the same base to visualize tangent growth.`,
            diagram: {
              type: 'rightTriangle',
              angle: `${steep.deg}°`,
              adj: '1 m',
              opp: '?',
              visualRatio: steep.ratio,
              highlight: 'opp',
            },
          },
        ],
      };
    }

    case 'sine-cosine-anchor': {
      const { h1, h2, opp3, coeff, xAns, addK, algOpp, badCos } = generateFresh(base.id, () => {
        const pickedH1 = pick([6, 8, 10, 12, 14, 16, 18, 20]);
        const pickedH2 = pick(
          [18, 22, 24, 26, 28, 30, 34, 36, 38, 42, 46].filter((n) => n !== pickedH1)
        );
        const pickedOpp3 = pick([5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 17, 19]);
        const pickedCoeff = pick([2, 3, 4]);
        const pickedXAns = pick([3, 4, 5, 6, 7, 8, 9, 10]);
        // Ensure coeff * xAns + addK is even so algOpp is a clean integer
        const parity = (pickedCoeff * pickedXAns) % 2;
        const pickedAddK = parity === 0 ? pick([2, 4, 6, 8]) : pick([1, 3, 5, 7]);
        const pickedAlgOpp = (pickedCoeff * pickedXAns + pickedAddK) / 2;
        const pickedBadCos = pick([1.2, 1.3, 1.4, 1.5, 1.6, 1.8]);
        return {
          sig: `${pickedH1}-${pickedH2}-${pickedOpp3}-${pickedCoeff}-${pickedXAns}-${pickedAddK}`,
          value: {
            h1: pickedH1,
            h2: pickedH2,
            opp3: pickedOpp3,
            coeff: pickedCoeff,
            xAns: pickedXAns,
            addK: pickedAddK,
            algOpp: pickedAlgOpp,
            badCos: pickedBadCos,
          },
        };
      });

      const halfOpp3 = opp3 % 2 === 0 ? String(opp3 / 2) : (opp3 / 2).toFixed(1);

      return {
        ...base,
        variantNumber: nextVariant,
        problems: [
          {
            prompt: `Cut an equilateral triangle of side $${h1}\\text{ cm}$ in half to form a $30^\\circ\\text{–}60^\\circ\\text{–}90^\\circ$ triangle. Find the side opposite $30^\\circ$:`,
            expr: '\\sin(30^\\circ) = \\dfrac{\\text{opp}}{\\text{hyp}} = \\;?',
            answer: `$\\text{opp} = ${h1 / 2}\\text{ cm};\\; \\sin(30^\\circ) = 0.5$`,
            strategy: `Half of $${h1}\\text{ cm}$ is $${h1 / 2}\\text{ cm}$, so $\\frac{\\text{opp}}{\\text{hyp}} = \\frac{${h1 / 2}}{${h1}} = 0.5$.`,
            teacherMove: 'Sketch the dashed mirror half to prove why opposite is always half the hypotenuse.',
            diagram: {
              type: 'rightTriangle',
              angle: '30°',
              hyp: `${h1} cm`,
              opp: '?',
              visualRatio: 0.58,
              highlight: 'opp',
            },
          },
          {
            prompt: `Scale it up: a $30^\\circ$ right triangle has hypotenuse $${h2}\\text{ cm}$. Find opposite leg $x$:`,
            expr: `\\sin(30^\\circ) = \\dfrac{x}{${h2}} = 0.5`,
            answer: `$x = ${h2 / 2}\\text{ cm}$`,
            strategy: `Half of $${h2}$ is $${h2 / 2}$.`,
            teacherMove: 'Keep the pace brisk to lock in the $0.5$ ratio mentally.',
            diagram: {
              type: 'rightTriangle',
              angle: '30°',
              hyp: `${h2} cm`,
              opp: 'x',
              visualRatio: 0.58,
              highlight: 'opp',
            },
          },
          {
            prompt: `Reverse direction: a $30^\\circ$ right triangle has opposite leg $${opp3}\\text{ cm}$. Find hypotenuse $h$:`,
            expr: `0.5 = \\dfrac{${opp3}}{h}`,
            answer: `$h = ${opp3 * 2}\\text{ cm}$`,
            strategy: `Hypotenuse is double the opposite leg ($${opp3} \\times 2 = ${opp3 * 2}$, or $${opp3} \\div 0.5 = ${opp3 * 2}$).`,
            teacherMove: `Ask: "Why is $h = ${halfOpp3}\\text{ cm}$ geometrically impossible?"`,
            diagram: {
              type: 'rightTriangle',
              angle: '30°',
              hyp: 'h',
              opp: `${opp3} cm`,
              visualRatio: 0.58,
              highlight: 'hyp',
            },
          },
          {
            prompt: `Switch corners! Look from the $60^\\circ$ angle of Problem 1 ($\\text{hyp} = ${h1}\\text{ cm}$). What is $\\text{adj}/\\text{hyp}$?`,
            expr: '\\cos(60^\\circ) = \\dfrac{\\text{adj}}{\\text{hyp}} = \\;?',
            answer: `$\\dfrac{${h1 / 2}}{${h1}} = 0.5$ ($\\cos 60^\\circ = \\sin 30^\\circ$)`,
            strategy: 'The leg opposite $30^\\circ$ is the exact same leg adjacent to $60^\\circ$.',
            teacherMove: 'Ask: "So what angle makes $\\cos(\\theta) = \\sin(20^\\circ)$?" ($70^\\circ$.)',
            diagram: {
              type: 'rightTriangle',
              angle: '60°',
              anglePos: 'top',
              hyp: `${h1} cm`,
              opp: `${h1 / 2} cm`,
              visualRatio: 0.58,
              highlight: 'opp',
            },
          },
          {
            prompt: `Algebra connection: In a $30^\\circ$ right triangle, opposite $= ${algOpp}\\text{ cm}$ and hypotenuse $= ${coeff}x + ${addK}$. Solve for $x$:`,
            expr: `0.5 = \\dfrac{${algOpp}}{${coeff}x + ${addK}}`,
            answer: `$x = ${xAns}$`,
            strategy: `Hypotenuse must be double $${algOpp}$: $${coeff}x + ${addK} = ${algOpp * 2} \\Rightarrow ${coeff}x = ${coeff * xAns} \\Rightarrow x = ${xAns}$.`,
            teacherMove: `Point out how geometric reasoning skips distributing $0.5(${coeff}x + ${addK})$.`,
            diagram: {
              type: 'rightTriangle',
              angle: '30°',
              hyp: `${coeff}x + ${addK}`,
              opp: `${algOpp} cm`,
              visualRatio: 0.58,
              highlight: 'hyp',
            },
          },
          {
            prompt: `Conceptual check: Could a right triangle ever have $\\cos(\\theta) = ${badCos}$? Explain why or why not:`,
            expr: `\\text{Can } \\cos(\\theta) = ${badCos} \\;?`,
            answer: 'No — adjacent is always shorter than hypotenuse, so $\\cos(\\theta) < 1$.',
            strategy: `If $\\text{adj}/\\text{hyp} = ${badCos}$, a leg would be longer than the hypotenuse.`,
            teacherMove: 'Contrast with tangent, which can be greater than $1$ whenever $\\theta > 45^\\circ$.',
          },
        ],
      };
    }

    case 'friendly-trig-solving': {
      const {
        use37,
        ang,
        sinV,
        cosV,
        hBase,
        hScale,
        oppKnown,
        hypFromOpp,
        adjKnown,
        hypFromAdj,
        synCoeff,
        synHyp,
        synX,
        synProd,
      } = generateFresh(base.id, () => {
        const pickedUse37 = drawFromBag('friendly-trig-angle', [true, false]);
        const pickedAng = pickedUse37 ? '37' : '53';
        const pickedSinV = pickedUse37 ? 0.6 : 0.8;
        const pickedCosV = pickedUse37 ? 0.8 : 0.6;
        const pickedHBase = pick([5, 10, 15, 20, 25]);
        const pickedHScale = pick(
          [25, 30, 35, 40, 45, 50, 55, 60].filter((h) => h !== pickedHBase)
        );
        const oppMult = pick([2, 3, 4, 5, 6, 7, 8]);
        const pickedHypFromOpp = 5 * oppMult;
        const pickedOppKnown = Math.round(pickedHypFromOpp * pickedSinV);

        const adjMult = pick([2, 3, 4, 5, 6, 7, 8].filter((m) => m !== oppMult));
        const pickedHypFromAdj = 5 * adjMult;
        const pickedAdjKnown = Math.round(pickedHypFromAdj * pickedCosV);

        // Build clean synCoeff * x = synHyp * sinV
        // For sinV = 0.6 = 3/5, synHyp multiple of 5 gives synProd multiple of 3
        // For sinV = 0.8 = 4/5, synHyp multiple of 5 gives synProd multiple of 4
        const synOptions = pickedUse37
          ? [
              { coeff: 2, x: 3, hyp: 10 },
              { coeff: 3, x: 2, hyp: 10 },
              { coeff: 3, x: 3, hyp: 15 },
              { coeff: 4, x: 3, hyp: 20 },
              { coeff: 2, x: 6, hyp: 20 },
              { coeff: 3, x: 5, hyp: 25 },
              { coeff: 5, x: 3, hyp: 25 },
              { coeff: 3, x: 6, hyp: 30 },
              { coeff: 6, x: 3, hyp: 30 },
              { coeff: 4, x: 6, hyp: 40 },
            ]
          : [
              { coeff: 2, x: 4, hyp: 10 },
              { coeff: 4, x: 2, hyp: 10 },
              { coeff: 3, x: 4, hyp: 15 },
              { coeff: 4, x: 3, hyp: 15 },
              { coeff: 4, x: 4, hyp: 20 },
              { coeff: 2, x: 8, hyp: 20 },
              { coeff: 5, x: 4, hyp: 25 },
              { coeff: 4, x: 5, hyp: 25 },
              { coeff: 4, x: 6, hyp: 30 },
              { coeff: 6, x: 4, hyp: 30 },
            ];
        const syn = pick(synOptions);

        return {
          sig: `${pickedAng}-${pickedHBase}-${pickedHScale}-${pickedHypFromOpp}-${pickedHypFromAdj}-${syn.coeff}x-${syn.hyp}`,
          value: {
            use37: pickedUse37,
            ang: pickedAng,
            sinV: pickedSinV,
            cosV: pickedCosV,
            hBase: pickedHBase,
            hScale: pickedHScale,
            oppKnown: pickedOppKnown,
            hypFromOpp: pickedHypFromOpp,
            adjKnown: pickedAdjKnown,
            hypFromAdj: pickedHypFromAdj,
            synCoeff: syn.coeff,
            synHyp: syn.hyp,
            synX: syn.x,
            synProd: syn.coeff * syn.x,
          },
        };
      });

      return {
        ...base,
        variantNumber: nextVariant,
        title: `Choosing the Ratio & Solving Algebraically (${ang}° String)`,
        problems: [
          {
            prompt: `Given $\\sin(${ang}^\\circ) \\approx ${sinV}$ and $\\cos(${ang}^\\circ) \\approx ${cosV}$. Choose the ratio and find opposite leg $x$:`,
            expr: `\\sin(${ang}^\\circ) = \\dfrac{x}{${hBase}} \\approx ${sinV}`,
            answer: `$x = ${Math.round(hBase * sinV)}\\text{ m}$`,
            strategy: `Opp and Hyp $\\Rightarrow$ Sine. Multiply $${hBase} \\times ${sinV} = ${Math.round(hBase * sinV)}\\text{ m}$.`,
            teacherMove: `Keep "Given: $\\sin ${ang}^\\circ \\approx ${sinV},\\; \\cos ${ang}^\\circ \\approx ${cosV}$" posted at the top of the board.`,
            diagram: {
              type: 'rightTriangle',
              angle: `${ang}°`,
              hyp: `${hBase} m`,
              opp: 'x',
              visualRatio: use37 ? 0.75 : 1.2,
              highlight: 'opp',
            },
          },
          {
            prompt: `Same triangle ($\\text{hyp} = ${hBase}\\text{ m}$, angle $= ${ang}^\\circ$). Find adjacent leg $y$:`,
            expr: `\\cos(${ang}^\\circ) = \\dfrac{y}{${hBase}} \\approx ${cosV}`,
            answer: `$y = ${Math.round(hBase * cosV)}\\text{ m}$`,
            strategy: `Adj and Hyp $\\Rightarrow$ Cosine. $${hBase} \\times ${cosV} = ${Math.round(hBase * cosV)}\\text{ m}$.`,
            teacherMove: 'Verify with Pythagorean theorem to reinforce $0.6^2 + 0.8^2 = 1$.',
            diagram: {
              type: 'rightTriangle',
              angle: `${ang}°`,
              hyp: `${hBase} m`,
              adj: 'y',
              visualRatio: use37 ? 0.75 : 1.2,
              highlight: 'adj',
            },
          },
          {
            prompt: `Scale up: angle $= ${ang}^\\circ$, hypotenuse $= ${hScale}\\text{ m}$. Find opposite leg $x$:`,
            expr: `${sinV} = \\dfrac{x}{${hScale}}`,
            answer: `$x = ${Math.round(hScale * sinV)}\\text{ m}$`,
            strategy: `$${hScale} \\times ${sinV} = ${Math.round(hScale * sinV)}\\text{ m}$.`,
            teacherMove: 'Invite mental decomposition (e.g., splitting into groups of 10 and 5).',
            diagram: {
              type: 'rightTriangle',
              angle: `${ang}°`,
              hyp: `${hScale} m`,
              opp: 'x',
              visualRatio: use37 ? 0.75 : 1.2,
              highlight: 'opp',
            },
          },
          {
            prompt: `Unknown moved to denominator! Angle $= ${ang}^\\circ$, opposite $= ${oppKnown}\\text{ m}$. Find hypotenuse $h$:`,
            expr: `${sinV} = \\dfrac{${oppKnown}}{h}`,
            answer: `$h = ${hypFromOpp}\\text{ m}$`,
            strategy: `Divide $${oppKnown} \\div ${sinV} = ${hypFromOpp}\\text{ m}$ (or scale from the base triangle).`,
            teacherMove: `Pause and ask: "Why did we divide by $${sinV}$ here instead of multiplying?"`,
            diagram: {
              type: 'rightTriangle',
              angle: `${ang}°`,
              hyp: 'h',
              opp: `${oppKnown} m`,
              visualRatio: use37 ? 0.75 : 1.2,
              highlight: 'hyp',
            },
          },
          {
            prompt: `Angle $= ${ang}^\\circ$, adjacent $= ${adjKnown}\\text{ m}$. Choose the ratio and find hypotenuse $h$:`,
            expr: `${cosV} = \\dfrac{${adjKnown}}{h}`,
            answer: `$h = ${hypFromAdj}\\text{ m}$`,
            strategy: `Adj & Hyp $\\Rightarrow$ Cosine. $h = ${adjKnown} \\div ${cosV} = ${hypFromAdj}\\text{ m}$.`,
            teacherMove: `Sanity check: hypotenuse must be longer than $${adjKnown}\\text{ m}$.`,
            diagram: {
              type: 'rightTriangle',
              angle: `${ang}°`,
              hyp: 'h',
              adj: `${adjKnown} m`,
              visualRatio: use37 ? 0.75 : 1.2,
              highlight: 'hyp',
            },
          },
          {
            prompt: `Algebra Synthesis: Angle $= ${ang}^\\circ$, opposite $= ${synCoeff}x$, hypotenuse $= ${synHyp}\\text{ m}$. Find $x$:`,
            expr: `${sinV} = \\dfrac{${synCoeff}x}{${synHyp}}`,
            answer: `$x = ${synX}$`,
            strategy: `$${synCoeff}x = ${synHyp} \\times ${sinV} = ${synProd} \\Rightarrow x = ${synX}$.`,
            teacherMove: 'Point out that replacing the trig ratio with its decimal turns this into a Grade 9 linear equation.',
            diagram: {
              type: 'rightTriangle',
              angle: `${ang}°`,
              hyp: `${synHyp} m`,
              opp: `${synCoeff}x`,
              visualRatio: use37 ? 0.75 : 1.2,
              highlight: 'opp',
            },
          },
        ],
      };
    }

    case 'geometric-mean-altitude': {
      // Clean integer geometric mean triples (a * b = h^2, a < b)
      const allTriples = [
        { a: 1, b: 4, h: 2 },
        { a: 1, b: 9, h: 3 },
        { a: 1, b: 16, h: 4 },
        { a: 2, b: 8, h: 4 },
        { a: 2, b: 18, h: 6 },
        { a: 2, b: 32, h: 8 },
        { a: 3, b: 12, h: 6 },
        { a: 3, b: 27, h: 9 },
        { a: 4, b: 9, h: 6 },
        { a: 4, b: 16, h: 8 },
        { a: 4, b: 25, h: 10 },
        { a: 4, b: 36, h: 12 },
        { a: 5, b: 20, h: 10 },
        { a: 5, b: 45, h: 15 },
        { a: 6, b: 24, h: 12 },
        { a: 8, b: 18, h: 12 },
        { a: 9, b: 16, h: 12 },
        { a: 9, b: 25, h: 15 },
        { a: 9, b: 36, h: 18 },
        { a: 16, b: 25, h: 20 },
      ];

      // Both a and b are perfect squares (for sqrt(a) * sqrt(b) strategy)
      const perfectSquareTriples = allTriples.filter(
        (t) => Number.isInteger(Math.sqrt(t.a)) && Number.isInteger(Math.sqrt(t.b)) && t.a > 1
      );

      // h / a is a clean integer (for proportional scaling backward strategy)
      const integerScaleTriples = allTriples.filter((t) => t.h % t.a === 0 && t.a > 1);

      const { p1, p2, p3, p4, p5 } = generateFresh(base.id, () => {
        const pickedP1 = drawFromBag('geom-p1', allTriples.filter((t) => t.a >= 2 && t.b <= 27));
        const remaining = shuffle(allTriples.filter((t) => t.a !== pickedP1.a || t.b !== pickedP1.b));
        const pickedP2 = remaining[0];
        const pickedP3 = remaining[1];
        const pickedP4 = pick(
          perfectSquareTriples.filter(
            (t) =>
              (t.a !== pickedP1.a || t.b !== pickedP1.b) &&
              (t.a !== pickedP2.a || t.b !== pickedP2.b)
          )
        );
        const pickedP5 = pick(
          integerScaleTriples.filter(
            (t) =>
              (t.a !== pickedP1.a || t.b !== pickedP1.b) &&
              (t.a !== pickedP4.a || t.b !== pickedP4.b)
          )
        );
        return {
          sig: `${pickedP1.a}-${pickedP1.b}|${pickedP2.a}-${pickedP2.b}|${pickedP3.a}-${pickedP3.b}|${pickedP4.a}-${pickedP4.b}|${pickedP5.a}-${pickedP5.b}`,
          value: { p1: pickedP1, p2: pickedP2, p3: pickedP3, p4: pickedP4, p5: pickedP5 },
        };
      });

      const arithMean1 = (p1.a + p1.b) % 2 === 0 ? String((p1.a + p1.b) / 2) : ((p1.a + p1.b) / 2).toFixed(1);

      return {
        ...base,
        variantNumber: nextVariant,
        problems: [
          {
            prompt: 'Solve for positive $x$:',
            expr: `\\dfrac{${p1.a}}{x} = \\dfrac{x}{${p1.b}} \\quad (x > 0)`,
            answer: `$x = ${p1.h}$`,
            strategy: `$x^2 = ${p1.a} \\times ${p1.b} = ${p1.h * p1.h} \\Rightarrow x = ${p1.h}$.`,
            teacherMove: `Contrast geometric mean ($${p1.h}$) with arithmetic mean ($${arithMean1}$).`,
          },
          {
            prompt: 'Solve for positive $x$:',
            expr: `\\dfrac{${p2.a}}{x} = \\dfrac{x}{${p2.b}} \\quad (x > 0)`,
            answer: `$x = ${p2.h}$`,
            strategy: `$x^2 = ${p2.a * p2.b} \\Rightarrow x = ${p2.h}$.`,
            teacherMove: 'Point out the constant multiplicative jump from left to middle to right.',
          },
          {
            prompt: 'Solve for positive $x$:',
            expr: `\\dfrac{${p3.a}}{x} = \\dfrac{x}{${p3.b}} \\quad (x > 0)`,
            answer: `$x = ${p3.h}$`,
            strategy: `$x^2 = ${p3.a * p3.b} \\Rightarrow x = ${p3.h}$.`,
            teacherMove: 'Ask students to factor perfect squares before multiplying when possible.',
          },
          {
            prompt: `Altitude $h$ splits the hypotenuse into $${p1.a}\\text{ cm}$ and $${p1.b}\\text{ cm}$. Find $h$:`,
            expr: `\\dfrac{\\text{short leg}}{\\text{long leg}}: \\quad \\dfrac{${p1.a}}{h} = \\dfrac{h}{${p1.b}}`,
            answer: `$h = ${p1.h}\\text{ cm}$`,
            strategy: `Similar inner right triangles give $\\frac{${p1.a}}{h} = \\frac{h}{${p1.b}} \\Rightarrow h = ${p1.h}\\text{ cm}$.`,
            teacherMove: 'Draw the two inner triangles separated so students see $h$ switch from long leg to short leg.',
            diagram: { type: 'altitudeTriangle', seg1: `${p1.a} cm`, seg2: `${p1.b} cm`, alt: 'h' },
          },
          {
            prompt: `Altitude $h$ splits the hypotenuse into $${p4.a}\\text{ cm}$ and $${p4.b}\\text{ cm}$. Find $h$:`,
            expr: `\\dfrac{${p4.a}}{h} = \\dfrac{h}{${p4.b}}`,
            answer: `$h = ${p4.h}\\text{ cm}$`,
            strategy: `$h = \\sqrt{${p4.a}} \\times \\sqrt{${p4.b}} = ${Math.sqrt(p4.a)} \\times ${Math.sqrt(p4.b)} = ${p4.h}\\text{ cm}$.`,
            teacherMove: 'Highlight taking square roots of each factor before multiplying!',
            diagram: { type: 'altitudeTriangle', seg1: `${p4.a} cm`, seg2: `${p4.b} cm`, alt: 'h' },
          },
          {
            prompt: `Work backward! The altitude is $${p5.h}\\text{ cm}$ and one hypotenuse segment is $${p5.a}\\text{ cm}$. Find segment $y$:`,
            expr: `\\dfrac{${p5.a}}{${p5.h}} = \\dfrac{${p5.h}}{y}`,
            answer: `$y = ${p5.b}\\text{ cm}$`,
            strategy: `Scale factor from $${p5.a}$ to $${p5.h}$ is $\\times ${p5.h / p5.a}$, so $y = ${p5.h} \\times ${p5.h / p5.a} = ${p5.b}\\text{ cm}$.`,
            teacherMove: 'No square root required—pure proportional scaling solves it mentally!',
            diagram: { type: 'altitudeTriangle', seg1: `${p5.a} cm`, seg2: 'y', alt: `${p5.h} cm` },
          },
        ],
      };
    }

    default:
      return base;
  }
}

export { pickDifferent };
