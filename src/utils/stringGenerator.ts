import { ProblemString } from '../types';

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickDifferent<T>(arr: T[], prev?: T): T {
  const pool = prev !== undefined && arr.length > 1 ? arr.filter((x) => x !== prev) : arr;
  return pick(pool);
}

/**
 * Generates a mathematically coherent, clean-number classroom variant of any built-in problem string,
 * preserving the exact pedagogical scaffolding while giving fresh numbers for another class or practice round.
 */
export function generateStringVariant(base: ProblemString, variantNum: number): ProblemString {
  const nextVariant = variantNum + 1;

  switch (base.id) {
    case 'scaling-constant-ratios': {
      // Friendly base ratios with clean terminating decimals
      const ratioConfigs = [
        { num: 3, den: 5, dec: '0.6', decVal: 0.6, angleApprox: '31^\\circ', s1: 2, s2: 4, s3: 3, sFinal: 4 },
        { num: 4, den: 5, dec: '0.8', decVal: 0.8, angleApprox: '39^\\circ', s1: 2, s2: 5, s3: 3, sFinal: 3 },
        { num: 2, den: 5, dec: '0.4', decVal: 0.4, angleApprox: '22^\\circ', s1: 3, s2: 5, s3: 4, sFinal: 3 },
        { num: 3, den: 4, dec: '0.75', decVal: 0.75, angleApprox: '37^\\circ', s1: 3, s2: 6, s3: 4, sFinal: 4 },
      ];
      const cfg = ratioConfigs[(nextVariant - 1) % ratioConfigs.length];
      const n1 = cfg.num * cfg.s1;
      const d1 = cfg.den * cfg.s1;
      const n2 = cfg.num * cfg.s2;
      const d2 = cfg.den * cfg.s2;
      const halfN2 = n2 / 2;
      const halfD2 = d2 / 2;
      const p100 = Math.round(cfg.decVal * 100);
      const finalDen = cfg.den * cfg.sFinal;
      const finalNum = cfg.num * cfg.sFinal;

      return {
        ...base,
        variantNumber: nextVariant,
        bigIdea: `Students build flexible proportional reasoning—scaling between ratios, halving and doubling, and using the constant ${cfg.dec} multiplier—rather than relying blindly on cross-multiplication.`,
        problems: [
          {
            prompt: 'Solve for $x$ mentally:',
            expr: `\\dfrac{${cfg.num}}{${cfg.den}} = \\dfrac{${n1}}{x}`,
            answer: `$x = ${d1}$`,
            strategy: `Multiply both numerator and denominator by $${cfg.s1}$ ($\\times ${cfg.s1}$ scale factor).`,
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
            strategy: `Scale factor of $\\times ${cfg.s2}$ ($${cfg.den} \\times ${cfg.s2} = ${d2}$, so $${cfg.num} \\times ${cfg.s2} = ${n2}$).`,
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
            strategy: `Rewrite $${cfg.dec}$ as $\\frac{${cfg.num}}{${cfg.den}}$ and scale by $\\times ${cfg.sFinal}$, or multiply $${finalDen} \\times ${cfg.dec} = ${finalNum}$.`,
            teacherMove: `Connect forward: "Soon, $${cfg.dec}$ will be written as $\\tan(${cfg.angleApprox})$. You already know how to solve it!"`,
          },
        ],
      };
    }

    case 'denominator-unknowns': {
      const a = pick([12, 16, 18, 20, 24]);
      const q1 = a % 6 === 0 ? 6 : 4;
      const ans1 = a / q1;
      const b = pick([6, 8, 10, 14]);
      const c = pick([9, 11, 13, 15]);
      const decPair = pick([
        { num: 12, dec: 0.6, ans: 20, label: '\\cos(53^\\circ)' },
        { num: 16, dec: 0.8, ans: 20, label: '\\sin(53^\\circ)' },
        { num: 9, dec: 0.75, ans: 12, label: '\\tan(37^\\circ)' },
        { num: 6, dec: 0.6, ans: 10, label: '\\sin(37^\\circ)' },
      ]);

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
            teacherMove: `If a student says "${a / 2}", test $\\frac{${a}}{${a / 2}} = 2 \\neq 0.5$ together on the board.`,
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
      // Pythagorean triples for crisp mental hypotenuse scaling
      const triples = [
        { opp: 3, adj: 4, hyp: 5, dec: '0.75', ratio: 0.75 },
        { opp: 4, adj: 3, hyp: 5, dec: '1.\\overline{3}', ratio: 1.25 },
        { opp: 5, adj: 12, hyp: 13, dec: '\\frac{5}{12}', ratio: 0.52 },
        { opp: 6, adj: 8, hyp: 10, dec: '0.75', ratio: 0.75 },
      ];
      const t = triples[nextVariant % triples.length];
      const k2 = 2;
      const k3 = 3;
      const k4 = 5;
      const extraX = t.adj * (k2 - 1);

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
            strategy: `Horizontal leg doubled ($${t.adj} \\to ${t.adj * k2}$), so vertical leg doubles ($${t.opp} \\to ${t.opp * k2}$).`,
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
            prompt: `Careful! The outer base is split into $${t.adj}\\text{ cm}$ and $x$, with outer vertical leg $${t.opp * k2}\\text{ cm}$. Find $x$:`,
            expr: `\\dfrac{${t.opp}}{${t.adj}} = \\dfrac{${t.opp * k2}}{${t.adj} + x}`,
            answer: `$x = ${extraX}\\text{ cm}$`,
            strategy: `Full base must be $${t.adj * k2}\\text{ cm}$, so $${t.adj} + x = ${t.adj * k2} \\Rightarrow x = ${extraX}\\text{ cm}$.`,
            teacherMove: `Catch students who answer $${t.adj * k2}$ by tracing the whole bottom leg vs. the outer segment $x$.`,
            diagram: {
              type: 'nestedTriangles',
              innerAdj: String(t.adj),
              innerOpp: String(t.opp),
              outerExtraAdj: 'x',
              outerOpp: String(t.opp * k2),
            },
          },
        ],
      };
    }

    case 'rotated-algebraic-similarity': {
      const s1 = pick([3, 4, 5]);
      const s2 = s1 + pick([2, 3]);
      const k1 = pick([2, 3]);
      const r1 = pick([4, 5, 6]);
      const r2 = r1 + pick([5, 6, 7]);
      const rk = pick([2, 3]);
      const fBase = pick([
        { a: 6, b: 8, a2: 9, b2: 12 },
        { a: 4, b: 10, a2: 6, b2: 15 },
        { a: 8, b: 12, a2: 12, b2: 18 },
      ]);
      const xVal = pick([3, 4, 5, 6]);
      const addC = pick([2, 3, 4]);
      const algA = pick([4, 5, 6]);
      const algB2 = 2 * (xVal + addC);
      const gapScale = pick([2, 3]);
      const numRatio = 3;
      const denRatio = 5;
      const gapAdd = (denRatio - numRatio) * gapScale;
      const gapAns = numRatio * gapScale;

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
            prompt: 'Fractional scale factor ($\\times 1.5$) — rotated similar triangles. Find $x$:',
            expr: `\\dfrac{${fBase.a}}{${fBase.b}} = \\dfrac{${fBase.a2}}{x}`,
            answer: `$x = ${fBase.b2}\\text{ cm}$`,
            strategy: `$${fBase.a} \\to ${fBase.a2}$ is $\\times 1.5$ (add half), so $${fBase.b} + ${fBase.b / 2} = ${fBase.b2}$.`,
            teacherMove: 'Highlight the "add half" mental strategy alongside reducing the ratio first.',
            diagram: {
              type: 'similarPair',
              rotated: true,
              t1: { a: String(fBase.a), b: String(fBase.b) },
              t2: { a: String(fBase.a2), b: 'x' },
            },
          },
          {
            prompt: 'Algebraic side length: scale factor is $\\times 2$. Solve for $x$:',
            expr: `\\dfrac{${algA}}{x + ${addC}} = \\dfrac{${algA * 2}}{${algB2}}`,
            answer: `$x = ${xVal}$`,
            strategy: `Since $${algA} \\times 2 = ${algA * 2}$, we know $x + ${addC} = ${algB2 / 2} \\Rightarrow x = ${xVal}$.`,
            teacherMove: 'Compare scaling reasoning ($x + c = \\text{half}$) with cross-multiplying.',
            diagram: {
              type: 'similarPair',
              rotated: false,
              t1: { a: String(algA), b: `x + ${addC}` },
              t2: { a: String(algA * 2), b: String(algB2) },
            },
          },
          {
            prompt: 'Classic Nested-Triangle Algebra Equation — solve for $x$:',
            expr: `\\dfrac{x}{x + ${gapAdd}} = \\dfrac{${numRatio}}{${denRatio}}`,
            answer: `$x = ${gapAns}$`,
            strategy: `Gap between denominator and numerator is $${gapAdd}$; in $\\frac{3}{5}$ the gap is $2$ parts, so $1$ part $= ${gapScale} \\Rightarrow x = ${gapAns}$.`,
            teacherMove: 'Compare algebraic distribution ($5x = 3x + 3 \\cdot ' + gapAdd + '$) with part-gap scaling.',
          },
        ],
      };
    }

    case 'discovering-tangent': {
      const a45 = pick([6, 7, 8, 9]);
      const big45 = pick([14, 19, 23, 28]);
      const scale37A = pick([3, 4, 6, 7]);
      const adj37A = 4 * scale37A;
      const opp37A = 3 * scale37A;
      const scale37B = pick([2, 3, 4]);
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
            prompt: 'For $37^\\circ$, $\\tan(37^\\circ) \\approx 0.75$. If adjacent $= 8\\text{ m}$, find opposite:',
            expr: '0.75 = \\dfrac{x}{8}',
            answer: '$x = 6\\text{ m}$',
            strategy: '$0.75 = \\frac{3}{4} = \\frac{6}{8}$, so opposite is $6\\text{ m}$.',
            teacherMove: 'Link back to the $3\\text{–}4\\text{–}5$ triangle scaled by $\\times 2$.',
            diagram: {
              type: 'rightTriangle',
              angle: '37°',
              adj: '8 m',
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
            prompt: 'Prediction check (no calculator): For a $70^\\circ$ angle, is $\\tan(70^\\circ)$ less than $1$, equal to $1$, or greater than $1$?',
            expr: '\\tan(70^\\circ) \\; < 1,\\; = 1,\\; \\text{or } > 1 \\;?',
            answer: 'Greater than $1$ ($\\tan 70^\\circ \\approx 2.75$)',
            strategy: '$70^\\circ > 45^\\circ$, so the opposite side is much taller than the adjacent leg.',
            teacherMove: 'Sketch $37^\\circ$, $45^\\circ$, and $70^\\circ$ sharing the same base to visualize tangent growth.',
            diagram: {
              type: 'rightTriangle',
              angle: '70°',
              adj: '1 m',
              opp: '?',
              visualRatio: 1.35,
              highlight: 'opp',
            },
          },
        ],
      };
    }

    case 'sine-cosine-anchor': {
      const h1 = pick([8, 12, 14, 16]);
      const h2 = pick([18, 22, 26, 30]);
      const opp3 = pick([7, 8, 11, 13]);
      const xAns = pick([4, 5, 6, 7]);
      const addK = pick([2, 4, 6]);
      const algOpp = (2 * xAns + addK) / 2;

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
            teacherMove: `Ask: "Why is $h = ${opp3 / 2}\\text{ cm}$ geometrically impossible?"`,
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
            prompt: `Algebra connection: In a $30^\\circ$ right triangle, opposite $= ${algOpp}\\text{ cm}$ and hypotenuse $= 2x + ${addK}$. Solve for $x$:`,
            expr: `0.5 = \\dfrac{${algOpp}}{2x + ${addK}}`,
            answer: `$x = ${xAns}$`,
            strategy: `Hypotenuse must be double $${algOpp}$: $2x + ${addK} = ${algOpp * 2} \\Rightarrow 2x = ${2 * xAns} \\Rightarrow x = ${xAns}$.`,
            teacherMove: 'Point out how geometric reasoning skips distributing $0.5(2x + ' + addK + ')$.',
            diagram: {
              type: 'rightTriangle',
              angle: '30°',
              hyp: `2x + ${addK}`,
              opp: `${algOpp} cm`,
              visualRatio: 0.58,
              highlight: 'hyp',
            },
          },
          {
            prompt: 'Conceptual check: Could a right triangle ever have $\\cos(\\theta) = 1.4$? Explain why or why not:',
            expr: '\\text{Can } \\cos(\\theta) = 1.4 \\;?',
            answer: 'No — adjacent is always shorter than hypotenuse, so $\\cos(\\theta) < 1$.',
            strategy: 'If $\\text{adj}/\\text{hyp} = 1.4$, a leg would be longer than the hypotenuse.',
            teacherMove: 'Contrast with tangent, which can be greater than $1$ whenever $\\theta > 45^\\circ$.',
          },
        ],
      };
    }

    case 'friendly-trig-solving': {
      // Alternate between 53° (sin≈0.8, cos≈0.6) and 37° (sin≈0.6, cos≈0.8)
      const use37 = nextVariant % 2 === 0;
      const ang = use37 ? '37' : '53';
      const sinV = use37 ? 0.6 : 0.8;
      const cosV = use37 ? 0.8 : 0.6;
      const hBase = pick([10, 15, 20]);
      const hScale = pick([25, 30, 35]);
      const oppDenScale = pick([2, 3, 4]);
      const oppKnown = Math.round(10 * sinV * oppDenScale);
      const hypFromOpp = 10 * oppDenScale;
      const adjDenScale = pick([2, 3, 4]);
      const adjKnown = Math.round(10 * cosV * adjDenScale);
      const hypFromAdj = 10 * adjDenScale;
      const synHyp = use37 ? 20 : 15; // 20*0.6=12 or 15*0.8=12
      const synX = 3; // 4x = 12 => x = 3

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
            prompt: `Algebra Synthesis: Angle $= ${ang}^\\circ$, opposite $= 4x$, hypotenuse $= ${synHyp}\\text{ m}$. Find $x$:`,
            expr: `${sinV} = \\dfrac{4x}{${synHyp}}`,
            answer: `$x = ${synX}$`,
            strategy: `$4x = ${synHyp} \\times ${sinV} = 12 \\Rightarrow x = ${synX}$.`,
            teacherMove: 'Point out that replacing the trig ratio with its decimal turns this into a Grade 9 linear equation.',
            diagram: {
              type: 'rightTriangle',
              angle: `${ang}°`,
              hyp: `${synHyp} m`,
              opp: '4x',
              visualRatio: use37 ? 0.75 : 1.2,
              highlight: 'opp',
            },
          },
        ],
      };
    }

    case 'geometric-mean-altitude': {
      const pairs = [
        [
          { a: 4, b: 9, h: 6 },
          { a: 2, b: 18, h: 6 },
          { a: 3, b: 27, h: 9 },
          { a: 9, b: 16, h: 12 },
          { a: 4, b: 16, h: 8 },
        ],
        [
          { a: 2, b: 8, h: 4 },
          { a: 4, b: 25, h: 10 },
          { a: 5, b: 20, h: 10 },
          { a: 4, b: 9, h: 6 },
          { a: 3, b: 12, h: 6 },
        ],
      ];
      const set = pairs[nextVariant % pairs.length];
      const [p1, p2, p3, p4, p5] = set;

      return {
        ...base,
        variantNumber: nextVariant,
        problems: [
          {
            prompt: 'Solve for positive $x$:',
            expr: `\\dfrac{${p1.a}}{x} = \\dfrac{x}{${p1.b}} \\quad (x > 0)`,
            answer: `$x = ${p1.h}$`,
            strategy: `$x^2 = ${p1.a} \\times ${p1.b} = ${p1.h * p1.h} \\Rightarrow x = ${p1.h}$.`,
            teacherMove: `Contrast geometric mean ($${p1.h}$) with arithmetic mean ($${(p1.a + p1.b) / 2}$).`,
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
