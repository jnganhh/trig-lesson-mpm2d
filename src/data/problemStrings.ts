import { CategoryId, ProblemString } from '../types';

export interface CategoryMeta {
  id: CategoryId;
  stageNum: string;
  stageTag: string;
  label: string;
  shortLabel: string;
  description: string;
  accentText: string;
}

export const STAGE_PROGRESSION: CategoryMeta[] = [
  {
    id: 'algebra',
    stageNum: 'Stage 1',
    stageTag: 'Algebra',
    label: 'Algebra Foundations',
    shortLabel: 'Proportional Reasoning',
    description: 'Scale factors, friendly decimals, and unknowns in the denominator',
    accentText: 'text-amber-700',
  },
  {
    id: 'similar',
    stageNum: 'Stage 2',
    stageTag: 'Geometry',
    label: 'Similar Triangles',
    shortLabel: 'Similar Triangles',
    description: 'Nested slopes, corresponding sides, and algebraic expressions',
    accentText: 'text-teal-700',
  },
  {
    id: 'trig',
    stageNum: 'Stage 3',
    stageTag: 'Discovery',
    label: 'Trig Ratios',
    shortLabel: 'Primary Trig Ratios',
    description: 'Anchor angles (30°, 37°, 45°) lock in constant side ratios',
    accentText: 'text-indigo-700',
  },
  {
    id: 'solving',
    stageNum: 'Stage 4',
    stageTag: 'Synthesis',
    label: 'Solving & Extensions',
    shortLabel: 'Algebraic Solving',
    description: 'Multiply vs. divide fluently and geometric-mean altitudes',
    accentText: 'text-rose-700',
  },
];

export function getCategoryMeta(cat: CategoryId): CategoryMeta {
  return STAGE_PROGRESSION.find((c) => c.id === cat) ?? STAGE_PROGRESSION[0];
}

export const DEFAULT_STRINGS: ProblemString[] = [
  {
    id: 'scaling-constant-ratios',
    title: 'Scaling Proportions & Decimal Ratios',
    category: 'algebra',
    duration: '10–12 min',
    noCalc: true,
    gradeLevel: 'Grade 9 MTH1W / Grade 10 MPM2D',
    standards: ['MTH1W B3.3', 'MTH1W C1.5', 'MPM2D A1.1'],
    algebraFocus: 'Multiplicative scaling vs. constant decimal multiplier',
    bigIdea:
      'Students build flexible proportional reasoning—scaling between ratios, halving and doubling, and using the constant 0.75 multiplier—rather than relying blindly on cross-multiplication.',
    misconceptions: [
      'Additive thinking (seeing 3 to 6 as "+3" and adding 3 to 4 to get 7).',
      'Treating 0.75 = x/12 as a completely different kind of equation from 3/4 = x/12.',
    ],
    closureQuestion:
      'Why is 0.75 = x/12 asking about the exact same relationship as 3/4 = x/12? How does this connect to scaling a triangle?',
    nextId: 'denominator-unknowns',
    problems: [
      {
        prompt: 'Solve for $x$ mentally:',
        expr: '\\dfrac{3}{4} = \\dfrac{6}{x}',
        answer: '$x = 8$',
        strategy: 'Double both numerator and denominator ($\\times 2$ scale factor between ratios).',
        teacherMove:
          'Model this in a ratio table on the board. Ask: "Why doesn’t adding 3 to the bottom keep the ratio equal?"',
        diagram: {
          type: 'ratioTable',
          row1: 'Num',
          row2: 'Den',
          cols: [
            ['3', '4'],
            ['6', 'x'],
          ],
        },
      },
      {
        prompt: 'Solve for $x$:',
        expr: '\\dfrac{3}{4} = \\dfrac{x}{20}',
        answer: '$x = 15$',
        strategy: 'Scale factor of $\\times 5$ ($4 \\times 5 = 20$, so $3 \\times 5 = 15$).',
        teacherMove:
          'Add $(15, 20)$ to the same ratio table and keep the table growing throughout the string.',
      },
      {
        prompt: 'Solve for $x$:',
        expr: '\\dfrac{3}{4} = \\dfrac{15}{x}',
        answer: '$x = 20$',
        strategy: 'Directly reuses Problem 2—numerator and denominator roles stay matched.',
        teacherMove:
          'Pause and highlight students who look back at Problem 2 instead of recalculating from scratch.',
      },
      {
        prompt: 'Use your previous work to find $x$:',
        expr: '\\dfrac{3}{4} = \\dfrac{7.5}{x}',
        answer: '$x = 10$',
        strategy: '$7.5$ is half of $15$ (from Problem 3), so $x$ must be half of $20$, giving $10$.',
        teacherMove:
          'Highlight how halving turns an intimidating decimal into effortless mental maths. Draw a $\\div 2$ arrow from $15/20$.',
        diagram: {
          type: 'ratioTable',
          row1: 'Num',
          row2: 'Den',
          cols: [
            ['3', '4'],
            ['15', '20'],
            ['7.5', 'x'],
          ],
        },
      },
      {
        prompt: 'Now scale to $100$:',
        expr: '\\dfrac{3}{4} = \\dfrac{x}{100}',
        answer: '$x = 75$ (ratio equals $0.75$)',
        strategy: 'Scale Problem 4 by $\\times 10$ ($7.5 \\times 10 = 75$) or scale the base ratio by $\\times 25$.',
        teacherMove:
          'Ask: "What decimal equals $75/100$? And $3/4$? And $15/20$?" Establish that every equivalent ratio collapses to $0.75$.',
      },
      {
        prompt: 'Bridge to Trig Equations — solve for $x$:',
        expr: '0.75 = \\dfrac{x}{12}',
        answer: '$x = 9$',
        strategy: 'Rewrite $0.75$ as $\\frac{3}{4}$ and scale by $\\times 3$ to get $\\frac{9}{12}$, or multiply $12 \\times 0.75 = 9$.',
        teacherMove:
          'Tell students explicitly: "Next week, $0.75$ will be called $\\tan(37^\\circ)$. You already know how to solve trig equations!"',
      },
    ],
  },
  {
    id: 'denominator-unknowns',
    title: 'Conquering Unknowns in the Denominator',
    category: 'algebra',
    duration: '10–12 min',
    noCalc: true,
    gradeLevel: 'Grade 9 MTH1W / Grade 10 MPM2D',
    standards: ['MTH1W C1.5', 'MPM2D A2.2'],
    algebraFocus: 'Solving a/x = r fluently without multiplying by mistake',
    bigIdea:
      'The most common algebraic error in trigonometry is multiplying when x is in the denominator (turning 10/x = 0.5 into x = 5). This string builds number sense around dividing by decimals less than 1.',
    misconceptions: [
      'Multiplying 10 × 0.5 = 5 because students expect multiplication to be the default step.',
      'Assuming division always produces a smaller number (forgetting that dividing by 0.5 doubles a quantity).',
    ],
    closureQuestion:
      'When solving 10/x = 0.5, how can you tell immediately that x must be larger than 10 before doing any algebra?',
    nextId: 'nested-right-triangles',
    problems: [
      {
        prompt: 'Solve for $x$:',
        expr: '\\dfrac{12}{x} = 6',
        answer: '$x = 2$',
        strategy: 'Intuitive meaning of division: "12 divided by what equals 6?"',
        teacherMove:
          'Ask students to read the equation aloud as a question before reaching for an algorithm.',
      },
      {
        prompt: 'Solve for $x$:',
        expr: '\\dfrac{12}{x} = 2',
        answer: '$x = 6$',
        strategy: 'Notice the factor-pair swap with Problem 1 ($2$ and $6$ trade places).',
        teacherMove:
          'Ask: "What just happened between #1 and #2? Does swapping the denominator and the quotient always work? Why?" (Multiply both sides by $x$, then divide by $2$.)',
      },
      {
        prompt: 'Look closely at the decimal — solve for $x$:',
        expr: '\\dfrac{12}{x} = 0.5',
        answer: '$x = 24$',
        strategy: '$12$ is half ($0.5$) of $24$. Or: $0.5$ is $\\frac{1}{4}$ of $2$ (from #2), so $x$ must be $4\\times$ larger than $6$.',
        teacherMove:
          'If a student says "6", test it together: "What is $12 \\div 6$? That gives $2$, not $0.5$." Let the reasonableness check do the teaching.',
      },
      {
        prompt: 'Solve for $x$:',
        expr: '\\dfrac{10}{x} = 0.5',
        answer: '$x = 20$',
        strategy: '$10$ is $0.5$ (half) of $20$. Algebraically: $x = 10 \\div 0.5 = 20$.',
        teacherMove:
          'Connect to a trig preview: "In a $30^\\circ$ right triangle, $\\text{opp}/\\text{hyp} = 0.5$. If the opposite side is $10\\text{ cm}$, the hypotenuse must be longer—$20\\text{ cm}$!"',
      },
      {
        prompt: 'Use Problem 4 to solve:',
        expr: '\\dfrac{10}{x} = 0.25',
        answer: '$x = 40$',
        strategy: 'The ratio was cut in half ($0.5 \\to 0.25$), so the denominator must double ($20 \\to 40$).',
        teacherMove:
          'Emphasise inverse covariance: a smaller quotient requires dividing by a larger denominator.',
      },
      {
        prompt: 'Generalise with a quick mental check:',
        expr: '\\dfrac{7}{x} = 0.5',
        answer: '$x = 14$',
        strategy: '$x = 7 \\div 0.5 = 14$.',
        teacherMove: 'Have students write a general rule: if $\\frac{a}{x} = r$, then $x = \\frac{a}{r}$.',
      },
      {
        prompt: 'Trig Readiness Challenge:',
        expr: '\\dfrac{8}{x} = 0.8',
        answer: '$x = 10$',
        strategy: '$8 \\div 10 = 0.8$, or cleanly $x = 8 \\div 0.8 = 10$.',
        teacherMove:
          'Note that $0.8 \\approx \\sin(53^\\circ)$—students just solved a denominator-unknown sine equation mentally.',
      },
    ],
  },
  {
    id: 'nested-right-triangles',
    title: 'Nested Right Triangles & Constant Slope',
    category: 'similar',
    duration: '12–15 min',
    noCalc: true,
    gradeLevel: 'Grade 9 MTH1W / Grade 10 MPM2D',
    standards: ['MTH1W C4.2', 'MTH1W E1.2', 'MPM2D A1.2'],
    algebraFocus: 'Constant slope ratio, linear expressions (0.75w), and segment addition (4 + x)',
    bigIdea:
      'Right triangles nested inside the same acute angle are similar by AA similarity, locking their vertical-to-horizontal ratio into a constant—the direct geometric birth of tangent.',
    misconceptions: [
      'In Problem 6, using only the outer segment x instead of the full triangle leg (4 + x).',
      'Thinking the acute angle increases when the triangle is enlarged.',
    ],
    closureQuestion:
      'Why did vertical/horizontal stay 0.75 in every nested triangle? What geometric change would alter that number?',
    nextId: 'rotated-algebraic-similarity',
    problems: [
      {
        prompt: 'A right triangle has horizontal leg $4\\text{ cm}$ and vertical leg $3\\text{ cm}$. What is the ratio vertical / horizontal?',
        expr: '\\dfrac{\\text{vertical}}{\\text{horizontal}} = \\;?',
        answer: '$\\dfrac{3}{4} = 0.75$',
        strategy: 'Direct ratio from the base $3\\text{–}4\\text{–}5$ right triangle.',
        teacherMove:
          'Ask: "In Grade 9 linear relations, what did we call vertical change divided by horizontal change?" (Slope!)',
        diagram: { type: 'rightTriangle', adj: '4 cm', opp: '3 cm', angle: 'θ', visualRatio: 0.75 },
      },
      {
        prompt: 'A larger right triangle shares the exact same angle $\\theta$. Its horizontal leg is $8\\text{ cm}$. Find vertical leg $y$:',
        expr: '\\dfrac{3}{4} = \\dfrac{y}{8}',
        answer: '$y = 6\\text{ cm}$',
        strategy: 'Base doubled ($4 \\to 8$), so height doubles ($3 \\to 6$). Check: $6/8 = 0.75$.',
        teacherMove:
          'Ask: "How do we know these two triangles are similar?" (Shared angle $\\theta$ and both contain a $90^\\circ$ angle $\\Rightarrow$ AA similarity.)',
        diagram: {
          type: 'nestedTriangles',
          innerAdj: '4',
          innerOpp: '3',
          outerFullAdj: '8 cm',
          outerOpp: 'y',
        },
      },
      {
        prompt: 'Stretch the triangle further: full horizontal leg is $12\\text{ cm}$. Find vertical leg $y$ and hypotenuse $h$:',
        expr: 'y = \\;?, \\quad h = \\;?',
        answer: '$y = 9\\text{ cm},\\; h = 15\\text{ cm}$',
        strategy: '$\\times 3$ scale factor of the $3\\text{–}4\\text{–}5$ triangle (or $12 \\times 0.75 = 9$, then Pythagorean theorem).',
        teacherMove:
          'Point out that scaling the $3\\text{–}4\\text{–}5$ hypotenuse ($5 \\times 3 = 15$) is far faster than computing $\\sqrt{9^2 + 12^2}$.',
        diagram: {
          type: 'nestedTriangles',
          innerAdj: '4',
          innerOpp: '3',
          outerFullAdj: '12 cm',
          outerOpp: 'y',
        },
      },
      {
        prompt: 'Work backward: the vertical leg is $15\\text{ cm}$. Find the full horizontal leg $x$:',
        expr: '\\dfrac{3}{4} = \\dfrac{15}{x}',
        answer: '$x = 20\\text{ cm}$',
        strategy: 'Height scaled by $\\times 5$ ($3 \\to 15$), so base scales by $\\times 5$ ($4 \\to 20$).',
        teacherMove:
          'Connect back to Problems 2 and 3: $15 = 6 + 9$, so the horizontal leg is $8 + 12 = 20\\text{ cm}$.',
        diagram: {
          type: 'nestedTriangles',
          innerAdj: '4',
          innerOpp: '3',
          outerFullAdj: 'x',
          outerOpp: '15 cm',
        },
      },
      {
        prompt: 'Generalise algebraically: if the horizontal leg is $w$, write an expression for the vertical leg:',
        expr: '\\text{vertical} = \\;?',
        answer: '$0.75w$ or $\\dfrac{3}{4}w$',
        strategy: 'Every nested triangle satisfies $\\frac{y}{w} = 0.75 \\Rightarrow y = 0.75w$.',
        teacherMove:
          'Highlight that the equation of the hypotenuse ray through the origin is literally $y = 0.75x$.',
        diagram: {
          type: 'nestedTriangles',
          innerAdj: '4',
          innerOpp: '3',
          outerFullAdj: 'w',
          outerOpp: '?',
        },
      },
      {
        prompt: 'Careful! The outer base is split into $4\\text{ cm}$ and $x$. Find $x$:',
        expr: '\\dfrac{3}{4} = \\dfrac{6}{4 + x}',
        answer: '$x = 4\\text{ cm}$',
        strategy: 'The full base must be $8\\text{ cm}$ (since $6/8 = 3/4$), and $4 + x = 8$ gives $x = 4\\text{ cm}$.',
        teacherMove:
          'Watch for students who answer $x = 8$. Ask: "Is $8$ the whole bottom side of the large triangle, or just the outer segment $x$?"',
        diagram: {
          type: 'nestedTriangles',
          innerAdj: '4',
          innerOpp: '3',
          outerExtraAdj: 'x',
          outerOpp: '6',
        },
      },
    ],
  },
  {
    id: 'rotated-algebraic-similarity',
    title: 'Rotated Similar Triangles & Algebraic Sides',
    category: 'similar',
    duration: '12–15 min',
    noCalc: true,
    gradeLevel: 'Grade 10 MPM2D',
    standards: ['MPM2D A1.1', 'MPM2D A1.2', 'MTH1W C1.5'],
    algebraFocus: 'Matching corresponding parts & solving proportions with binomials (x + 3)',
    bigIdea:
      'Orientation does not change similarity—students must match corresponding sides across equal angles before setting up algebraic proportions, including equations with variables on both sides.',
    misconceptions: [
      'Matching "bottom to bottom" even after one triangle has been rotated 90°.',
      'Forgetting to distribute when solving x/(x + 4) = 3/5 (writing 3x + 4 instead of 3x + 12).',
    ],
    closureQuestion:
      'What is your strategy for making sure you match the right sides when a similar triangle is flipped or rotated?',
    nextId: 'discovering-tangent',
    problems: [
      {
        prompt: 'Both triangles are similar (same orientation, sides in $\\text{cm}$). Find $x$:',
        expr: '\\dfrac{4}{6} = \\dfrac{8}{x}',
        answer: '$x = 12\\text{ cm}$',
        strategy: 'Scale factor $\\times 2$ between triangles ($4 \\to 8$, so $6 \\to 12$).',
        teacherMove: 'Establish the baseline before introducing any rotation.',
        diagram: {
          type: 'similarPair',
          rotated: false,
          t1: { a: '4', b: '6' },
          t2: { a: '8', b: 'x' },
        },
      },
      {
        prompt: 'Now the second triangle is rotated! Use the marked angle to match sides and find $x$:',
        expr: '\\dfrac{5}{12} = \\dfrac{10}{x}',
        answer: '$x = 24\\text{ cm}$',
        strategy: 'Side $5$ is opposite the marked angle and corresponds to $10$ ($\\times 2$). Side $12$ is adjacent and corresponds to $x = 24$.',
        teacherMove:
          'Ask students to describe sides relative to the marked angle ("across from the angle" vs. "next to the angle")—planting opposite/adjacent vocabulary early.',
        diagram: {
          type: 'similarPair',
          rotated: true,
          t1: { a: '5', b: '12' },
          t2: { a: '10', b: 'x' },
        },
      },
      {
        prompt: 'Fractional scale factor — rotated similar triangles. Find $x$:',
        expr: '\\dfrac{6}{8} = \\dfrac{9}{x}',
        answer: '$x = 12\\text{ cm}$',
        strategy: '$6 \\to 9$ is $\\times 1.5$ (add half of $6$), so $8 + 4 = 12$. Or simplify $\\frac{6}{8} = \\frac{3}{4} = \\frac{9}{12}$.',
        teacherMove:
          'Highlight the "add half" mental strategy ($\\times 1.5$) alongside simplifying the within-triangle ratio $6/8 \\to 3/4$.',
        diagram: {
          type: 'similarPair',
          rotated: true,
          t1: { a: '6', b: '8' },
          t2: { a: '9', b: 'x' },
        },
      },
      {
        prompt: 'Algebraic side length: scale factor is $\\times 2$. Solve for $x$:',
        expr: '\\dfrac{5}{x + 3} = \\dfrac{10}{14}',
        answer: '$x = 4$',
        strategy: 'Since $5 \\times 2 = 10$, the side $(x + 3)$ doubles to $14$, so $x + 3 = 7 \\Rightarrow x = 4$.',
        teacherMove:
          'Notice how proportional reasoning avoids expanding $10(x + 3) = 70$. Compare both approaches side by side on the board.',
        diagram: {
          type: 'similarPair',
          rotated: false,
          t1: { a: '5', b: 'x + 3' },
          t2: { a: '10', b: '14' },
        },
      },
      {
        prompt: 'Classic Nested-Triangle Algebra Equation — solve for $x$:',
        expr: '\\dfrac{x}{x + 4} = \\dfrac{3}{5}',
        answer: '$x = 6$',
        strategy:
          'The difference between denominator and numerator is $4$; in $\\frac{3}{5}$ the difference is $2$ parts ($5 - 3 = 2$). Scale $\\frac{3}{5}$ by $\\times 2$ to get $\\frac{6}{10}$, so $x = 6$. Algebraically: $5x = 3(x + 4) \\Rightarrow 2x = 12 \\Rightarrow x = 6$.',
        teacherMove:
          'Show both algebraic distribution and the "gap scaling" insight: if $2$ parts equal $4$, then $1$ part is $2$, so $3$ parts equal $6$.',
      },
    ],
  },
  {
    id: 'discovering-tangent',
    title: 'Discovering Tangent: The "Slope Angle" String',
    category: 'trig',
    duration: '12–15 min',
    noCalc: true,
    gradeLevel: 'Grade 10 MPM2D',
    standards: ['MPM2D A2.1', 'MPM2D A2.2'],
    algebraFocus: 'Evaluating & inverting linear ratios opp/adj = tan(θ)',
    bigIdea:
      'Tangent is simply the slope ratio (opposite ÷ adjacent) of a right triangle. Using 45° (ratio = 1) and 37° (ratio ≈ 0.75) lets students build intuition for how tan(θ) grows with the angle.',
    misconceptions: [
      'Assuming tan(60°) is double tan(30°) (proportional thinking applied to angles instead of side ratios).',
      'Confusing opposite and adjacent legs when a triangle changes orientation.',
    ],
    closureQuestion:
      'Why is tan(45°) equal to 1 for every 45° right triangle? What happens to tan(θ) as θ approaches 90°?',
    nextId: 'sine-cosine-anchor',
    problems: [
      {
        prompt: 'A right triangle has a $45^\\circ$ angle and adjacent leg $5\\text{ m}$. Find the opposite leg and the ratio $\\text{opp} / \\text{adj}$:',
        expr: '\\tan(45^\\circ) = \\dfrac{\\text{opp}}{\\text{adj}} = \\;?',
        answer: '$\\text{opp} = 5\\text{ m};\\; \\tan(45^\\circ) = \\frac{5}{5} = 1$',
        strategy: 'The other acute angle is also $45^\\circ$, forming an isosceles right triangle with equal legs.',
        teacherMove: 'Ask: "How do we know the two legs must be equal without measuring?"',
        diagram: {
          type: 'rightTriangle',
          angle: '45°',
          adj: '5 m',
          opp: '?',
          visualRatio: 1.0,
          highlight: 'opp',
        },
      },
      {
        prompt: 'Same $45^\\circ$ angle, much larger triangle: adjacent leg $= 17\\text{ m}$. What is the opposite leg?',
        expr: '\\tan(45^\\circ) = \\dfrac{x}{17} = 1',
        answer: '$x = 17\\text{ m}$',
        strategy: 'All $45^\\circ\\text{–}45^\\circ\\text{–}90^\\circ$ triangles are similar, so $\\text{opp}/\\text{adj}$ remains locked at $1$.',
        teacherMove:
          'Introduce $\\tan(45^\\circ) = 1$ explicitly as shorthand for "in any $45^\\circ$ right triangle, $\\text{opp}/\\text{adj} = 1$."',
        diagram: {
          type: 'rightTriangle',
          angle: '45°',
          adj: '17 m',
          opp: 'x',
          visualRatio: 1.0,
          highlight: 'opp',
        },
      },
      {
        prompt: 'For a $37^\\circ$ angle, mathematicians measured $\\tan(37^\\circ) \\approx 0.75$. If adjacent $= 4\\text{ m}$, find opposite:',
        expr: '0.75 = \\dfrac{x}{4}',
        answer: '$x = 3\\text{ m}$',
        strategy: '$0.75 = \\frac{3}{4}$, so opposite is $3\\text{ m}$ (our familiar $3\\text{–}4\\text{–}5$ triangle returns!).',
        teacherMove:
          'Connect directly back to Nested Right Triangles: "Remember our $3\\text{–}4\\text{–}5$ slope? That angle was approximately $37^\\circ$!"',
        diagram: {
          type: 'rightTriangle',
          angle: '37°',
          adj: '4 m',
          opp: 'x',
          visualRatio: 0.75,
          highlight: 'opp',
        },
      },
      {
        prompt: 'Same $37^\\circ$ angle ($\\tan 37^\\circ \\approx 0.75$). Adjacent $= 20\\text{ m}$. Find opposite $x$:',
        expr: '0.75 = \\dfrac{x}{20}',
        answer: '$x = 15\\text{ m}$',
        strategy: 'Scale the $3\\text{–}4$ legs by $\\times 5$ ($4 \\to 20$, so $3 \\to 15$), or compute $20 \\times 0.75 = 15$.',
        teacherMove:
          'Ask students to compare using similarity ($\\times 5$) versus writing the trig equation ($x = 20 \\cdot \\tan 37^\\circ$).',
        diagram: {
          type: 'rightTriangle',
          angle: '37°',
          adj: '20 m',
          opp: 'x',
          visualRatio: 0.75,
          highlight: 'opp',
        },
      },
      {
        prompt: 'Flip the unknown! Same $37^\\circ$ angle ($\\tan 37^\\circ \\approx 0.75$), opposite $= 6\\text{ m}$. Find adjacent $x$:',
        expr: '0.75 = \\dfrac{6}{x}',
        answer: '$x = 8\\text{ m}$',
        strategy: 'From Problem 3, opposite doubled ($3 \\to 6$), so adjacent doubles ($4 \\to 8$). Algebraically: $x = 6 \\div 0.75 = 8$.',
        teacherMove:
          'Reasonableness check: "Should adjacent be longer or shorter than $6\\text{ m}$ for a $37^\\circ$ angle? Why?" ($37^\\circ < 45^\\circ$, so opposite $<$ adjacent.)',
        diagram: {
          type: 'rightTriangle',
          angle: '37°',
          adj: 'x',
          opp: '6 m',
          visualRatio: 0.75,
          highlight: 'adj',
        },
      },
      {
        prompt: 'Prediction check (no calculator): For a $60^\\circ$ angle, will $\\tan(60^\\circ)$ be less than $1$, equal to $1$, or greater than $1$?',
        expr: '\\tan(60^\\circ) \\; < 1,\\; = 1,\\; \\text{or } > 1 \\;?',
        answer: 'Greater than $1$ ($\\tan 60^\\circ \\approx 1.73$)',
        strategy: 'Since $60^\\circ > 45^\\circ$, the opposite side grows taller than the adjacent side, so $\\text{opp}/\\text{adj} > 1$.',
        teacherMove:
          'Sketch $37^\\circ$, $45^\\circ$, and $60^\\circ$ triangles on the same horizontal base of $1\\text{ m}$ so students see the opposite wall rising past $1$.',
        diagram: {
          type: 'rightTriangle',
          angle: '60°',
          adj: '1 m',
          opp: '?',
          visualRatio: 1.35,
          highlight: 'opp',
        },
      },
    ],
  },
  {
    id: 'sine-cosine-anchor',
    title: 'Sine & Cosine: The Half-Equilateral Anchor',
    category: 'trig',
    duration: '12–15 min',
    noCalc: true,
    gradeLevel: 'Grade 10 MPM2D',
    standards: ['MPM2D A2.1', 'MPM2D A2.2'],
    algebraFocus: 'Solving linear equations from sin(30°) = 0.5 & discovering cofunctions',
    bigIdea:
      'Slicing an equilateral triangle in half gives students an unforgettable mental anchor: sin(30°) = 0.5. From this single fact, they discover cos(60°) = sin(30°) and why sine and cosine can never exceed 1.',
    misconceptions: [
      'Viewing sine and cosine as unrelated calculator buttons rather than the same ratio seen from complementary acute angles.',
      'Accepting impossible answers such as hypotenuse = 4.5 cm when opposite = 9 cm.',
    ],
    closureQuestion:
      'Why is sin(30°) always equal to cos(60°)? What angle makes cos(θ) equal to sin(25°)?',
    nextId: 'friendly-trig-solving',
    problems: [
      {
        prompt: 'Cut an equilateral triangle of side $10\\text{ cm}$ in half to form a $30^\\circ\\text{–}60^\\circ\\text{–}90^\\circ$ triangle. What is the side opposite $30^\\circ$?',
        expr: '\\sin(30^\\circ) = \\dfrac{\\text{opp}}{\\text{hyp}} = \\;?',
        answer: '$\\text{opp} = 5\\text{ cm};\\; \\sin(30^\\circ) = \\frac{5}{10} = 0.5$',
        strategy: 'The base of $10\\text{ cm}$ splits evenly in half, so the short leg opposite $30^\\circ$ is always half the hypotenuse.',
        teacherMove:
          'Draw the mirror half of the equilateral triangle with dashed lines so students literally see why opposite is half of hypotenuse.',
        diagram: {
          type: 'rightTriangle',
          angle: '30°',
          hyp: '10 cm',
          opp: '?',
          visualRatio: 0.58,
          highlight: 'opp',
        },
      },
      {
        prompt: 'Scale it up: a $30^\\circ$ right triangle has hypotenuse $24\\text{ cm}$. Find the opposite leg $x$:',
        expr: '\\sin(30^\\circ) = \\dfrac{x}{24} = 0.5',
        answer: '$x = 12\\text{ cm}$',
        strategy: 'Half of $24$ is $12$ (or $24 \\times 0.5 = 12$).',
        teacherMove: 'Keep the pace brisk here so the $0.5$ ratio becomes automatic.',
        diagram: {
          type: 'rightTriangle',
          angle: '30°',
          hyp: '24 cm',
          opp: 'x',
          visualRatio: 0.58,
          highlight: 'opp',
        },
      },
      {
        prompt: 'Reverse direction: a $30^\\circ$ right triangle has opposite leg $9\\text{ cm}$. Find hypotenuse $h$:',
        expr: '0.5 = \\dfrac{9}{h}',
        answer: '$h = 18\\text{ cm}$',
        strategy: 'Opposite is half the hypotenuse, so hypotenuse is double the opposite ($9 \\times 2 = 18$, or $9 \\div 0.5 = 18$).',
        teacherMove:
          'Ask: "If someone got $h = 4.5\\text{ cm}$, how would you convince them immediately that $4.5\\text{ cm}$ is impossible?" (The hypotenuse must be the longest side.)',
        diagram: {
          type: 'rightTriangle',
          angle: '30°',
          hyp: 'h',
          opp: '9 cm',
          visualRatio: 0.58,
          highlight: 'hyp',
        },
      },
      {
        prompt: 'Switch corners! Look from the $60^\\circ$ angle of our first triangle ($\\text{hyp} = 10\\text{ cm}$). What is $\\text{adjacent} / \\text{hypotenuse}$?',
        expr: '\\cos(60^\\circ) = \\dfrac{\\text{adj}}{\\text{hyp}} = \\;?',
        answer: '$\\dfrac{5}{10} = 0.5$ (Notice: $\\cos 60^\\circ = \\sin 30^\\circ$!)',
        strategy: 'The side opposite $30^\\circ$ is the exact same segment adjacent to $60^\\circ$.',
        teacherMove:
          'Pause for the "Aha!" moment. Ask: "So what must $\\cos(70^\\circ)$ equal in terms of sine?" ($\\sin 20^\\circ$.)',
        diagram: {
          type: 'rightTriangle',
          angle: '60°',
          anglePos: 'top',
          hyp: '10 cm',
          opp: '5 cm',
          visualRatio: 0.58,
          highlight: 'opp',
        },
      },
      {
        prompt: 'Algebra connection: In a $30^\\circ$ right triangle, opposite $= 7\\text{ cm}$ and hypotenuse $= 2x + 4$. Solve for $x$:',
        expr: '0.5 = \\dfrac{7}{2x + 4}',
        answer: '$x = 5$',
        strategy: 'Hypotenuse must be double $7$, so $2x + 4 = 14 \\Rightarrow 2x = 10 \\Rightarrow x = 5$.',
        teacherMove:
          'Notice how geometric reasoning ($2x + 4 = 14$) bypasses messy decimal distribution.',
        diagram: {
          type: 'rightTriangle',
          angle: '30°',
          hyp: '2x + 4',
          opp: '7 cm',
          visualRatio: 0.58,
          highlight: 'hyp',
        },
      },
      {
        prompt: 'Conceptual check: Could a right triangle ever have $\\sin(\\theta) = 1.2$? Explain why or why not:',
        expr: '\\text{Can } \\sin(\\theta) = 1.2 \\;?',
        answer: 'No — in a right triangle, $\\text{opp} < \\text{hyp}$, so $\\sin(\\theta) = \\frac{\\text{opp}}{\\text{hyp}}$ is always strictly less than $1$.',
        strategy: 'If $\\text{opp}/\\text{hyp} = 1.2$, the opposite leg would have to exceed the hypotenuse, which is impossible.',
        teacherMove:
          'Contrast with tangent from the previous string: "Wait—can $\\tan(\\theta) = 1.2$? Yes! Why can tangent exceed $1$ while sine and cosine cannot?"',
      },
    ],
  },
  {
    id: 'friendly-trig-solving',
    title: 'Choosing the Ratio & Solving Algebraically (53° String)',
    category: 'solving',
    duration: '12–15 min',
    noCalc: true,
    gradeLevel: 'Grade 10 MPM2D',
    standards: ['MPM2D A2.2', 'MPM2D A3.1'],
    algebraFocus: 'Deciding between x = h·r vs. x = o/r without calculator friction',
    bigIdea:
      'Using the friendly 53° triangle (sin 53° ≈ 0.8, cos 53° ≈ 0.6), students practise the complete trigonometric workflow—selecting the ratio, writing the equation, and choosing multiply vs. divide—mentally.',
    misconceptions: [
      'Selecting sine when the given leg is adjacent rather than opposite.',
      'Multiplying 16 × 0.8 instead of dividing 16 ÷ 0.8 when the hypotenuse is the unknown.',
    ],
    closureQuestion:
      'Look back at Problems 1–5. When did we multiply by the trig decimal, and when did we divide by it? What was the visual clue in the triangle?',
    nextId: 'geometric-mean-altitude',
    problems: [
      {
        prompt: 'Given $\\sin(53^\\circ) \\approx 0.8$ and $\\cos(53^\\circ) \\approx 0.6$. Choose the ratio and find opposite leg $x$:',
        expr: '\\sin(53^\\circ) = \\dfrac{x}{10} \\approx 0.8',
        answer: '$x = 8\\text{ m}$',
        strategy: 'Opposite and Hypotenuse $\\Rightarrow$ Sine. Multiply $10 \\times 0.8 = 8\\text{ m}$.',
        teacherMove:
          'Write "Given: $\\sin 53^\\circ \\approx 0.8,\\; \\cos 53^\\circ \\approx 0.6$" at the top of the board for the whole string.',
        diagram: {
          type: 'rightTriangle',
          angle: '53°',
          hyp: '10 m',
          opp: 'x',
          visualRatio: 1.2,
          highlight: 'opp',
        },
      },
      {
        prompt: 'Same triangle ($\\text{hyp} = 10\\text{ m}$, angle $= 53^\\circ$). Now find the adjacent leg $y$:',
        expr: '\\cos(53^\\circ) = \\dfrac{y}{10} \\approx 0.6',
        answer: '$y = 6\\text{ m}$',
        strategy: 'Adjacent and Hypotenuse $\\Rightarrow$ Cosine. $10 \\times 0.6 = 6\\text{ m}$ (a $6\\text{–}8\\text{–}10$ right triangle!).',
        teacherMove:
          'Ask: "Check with the Pythagorean theorem: does $6^2 + 8^2 = 10^2$? Yes—and that also previews $0.6^2 + 0.8^2 = 1$!"',
        diagram: {
          type: 'rightTriangle',
          angle: '53°',
          hyp: '10 m',
          adj: 'y',
          visualRatio: 1.2,
          highlight: 'adj',
        },
      },
      {
        prompt: 'Scale up: angle $= 53^\\circ$, hypotenuse $= 25\\text{ m}$. Find opposite leg $x$:',
        expr: '0.8 = \\dfrac{x}{25}',
        answer: '$x = 20\\text{ m}$',
        strategy: '$25 \\times 0.8 = 20$ (or decompose $25 = 10 + 10 + 5$, so $\\text{opp} = 8 + 8 + 4 = 20$).',
        teacherMove: 'Celebrate decomposing $25$ into $10 + 10 + 5$ using Problem 1.',
        diagram: {
          type: 'rightTriangle',
          angle: '53°',
          hyp: '25 m',
          opp: 'x',
          visualRatio: 1.2,
          highlight: 'opp',
        },
      },
      {
        prompt: 'Watch where the unknown moved! Angle $= 53^\\circ$, opposite $= 16\\text{ m}$. Find hypotenuse $h$:',
        expr: '0.8 = \\dfrac{16}{h}',
        answer: '$h = 20\\text{ m}$',
        strategy: 'Opposite doubled from #1 ($8 \\to 16$), so hypotenuse doubles ($10 \\to 20$). Algebraically: $h = 16 \\div 0.8 = 20$.',
        teacherMove:
          'Pause here! Ask: "Why did we divide by $0.8$ this time instead of multiplying?"',
        diagram: {
          type: 'rightTriangle',
          angle: '53°',
          hyp: 'h',
          opp: '16 m',
          visualRatio: 1.2,
          highlight: 'hyp',
        },
      },
      {
        prompt: 'Angle $= 53^\\circ$, adjacent $= 18\\text{ m}$. Choose the ratio and find hypotenuse $h$:',
        expr: '0.6 = \\dfrac{18}{h}',
        answer: '$h = 30\\text{ m}$',
        strategy: 'Adjacent & Hypotenuse $\\Rightarrow$ Cosine. Adjacent tripled from #2 ($6 \\to 18$), so hypotenuse triples ($10 \\to 30$). Algebraically: $h = 18 \\div 0.6 = 30$.',
        teacherMove:
          'Every student now has an immediate visual check: "$h$ must be longer than $18\\text{ m}$."',
        diagram: {
          type: 'rightTriangle',
          angle: '53°',
          hyp: 'h',
          adj: '18 m',
          visualRatio: 1.2,
          highlight: 'hyp',
        },
      },
      {
        prompt: 'Algebra Synthesis: Angle $= 53^\\circ$, opposite $= 4x$, hypotenuse $= 15\\text{ m}$. Find $x$:',
        expr: '0.8 = \\dfrac{4x}{15}',
        answer: '$x = 3$',
        strategy: '$4x = 15 \\times 0.8 = 12 \\Rightarrow x = 3$.',
        teacherMove:
          'Highlight that once the trig ratio is replaced by a decimal, it reduces directly to a Grade 9 linear equation.',
        diagram: {
          type: 'rightTriangle',
          angle: '53°',
          hyp: '15 m',
          opp: '4x',
          visualRatio: 1.2,
          highlight: 'opp',
        },
      },
    ],
  },
  {
    id: 'geometric-mean-altitude',
    title: 'Geometric Mean & Right Triangle Altitudes',
    category: 'solving',
    duration: '12–15 min',
    noCalc: true,
    gradeLevel: 'Grade 10 MPM2D (Enrichment)',
    standards: ['MPM2D A1.2', 'MPM2D B3.1'],
    algebraFocus: 'Quadratic proportions (a/x = x/b → x² = ab)',
    bigIdea:
      'Students solve simple geometric-mean proportions algebraically first, then discover that drawing the altitude to the hypotenuse of a right triangle creates two similar triangles governed by that exact equation.',
    misconceptions: [
      'Averaging the two segments using the arithmetic mean ((4 + 9)/2 = 6.5) instead of multiplying and taking the square root.',
      'Placing the altitude in both numerators instead of recognizing its role as long leg of one triangle and short leg of the other.',
    ],
    closureQuestion:
      'Why does the altitude h appear in the denominator of one fraction and the numerator of the other?',
    nextId: 'scaling-constant-ratios',
    problems: [
      {
        prompt: 'Solve for positive $x$:',
        expr: '\\dfrac{4}{x} = \\dfrac{x}{9} \\quad (x > 0)',
        answer: '$x = 6$',
        strategy: '$x^2 = 4 \\times 9 = 36 \\Rightarrow x = 6$. Notice: $4 \\to 6$ is $\\times 1.5$ and $6 \\to 9$ is also $\\times 1.5$!',
        teacherMove:
          'Highlight that $6$ is the "multiplicative middle" (geometric mean) between $4$ and $9$, compared to $6.5$ (arithmetic mean).',
      },
      {
        prompt: 'Solve for positive $x$:',
        expr: '\\dfrac{2}{x} = \\dfrac{x}{8} \\quad (x > 0)',
        answer: '$x = 4$',
        strategy: '$x^2 = 16 \\Rightarrow x = 4$ ($2 \\times 2 = 4$, and $4 \\times 2 = 8$).',
        teacherMove: 'Point out the doubling sequence: $2 \\to 4 \\to 8$.',
      },
      {
        prompt: 'Solve for positive $x$:',
        expr: '\\dfrac{3}{x} = \\dfrac{x}{12} \\quad (x > 0)',
        answer: '$x = 6$',
        strategy: '$x^2 = 36 \\Rightarrow x = 6$ ($3 \\times 2 = 6$, and $6 \\times 2 = 12$).',
        teacherMove:
          'Ask: "Both $(4, 9)$ and $(3, 12)$ gave $x = 6$! Why?" (They share the same product, $36$.)',
      },
      {
        prompt: 'Now look at the altitude $h$ drawn to the hypotenuse (segments $4\\text{ cm}$ and $9\\text{ cm}$). Find $h$:',
        expr: '\\dfrac{\\text{short leg}}{\\text{long leg}}: \\quad \\dfrac{4}{h} = \\dfrac{h}{9}',
        answer: '$h = 6\\text{ cm}$',
        strategy:
          'The two inner right triangles are similar by AA. In the left triangle, $h$ is the long leg; in the right triangle, $h$ is the short leg $\\Rightarrow \\frac{4}{h} = \\frac{h}{9} \\Rightarrow h = 6\\text{ cm}$.',
        teacherMove:
          'Sketch the two inner triangles pulled apart side by side so students see $h$ switching roles from long leg to short leg.',
        diagram: { type: 'altitudeTriangle', seg1: '4 cm', seg2: '9 cm', alt: 'h' },
      },
      {
        prompt: 'An altitude splits the hypotenuse into $4\\text{ cm}$ and $16\\text{ cm}$. Find altitude $h$:',
        expr: '\\dfrac{4}{h} = \\dfrac{h}{16}',
        answer: '$h = 8\\text{ cm}$',
        strategy: '$h^2 = 64 \\Rightarrow h = 8$, or $\\sqrt{4} \\times \\sqrt{16} = 2 \\times 4 = 8\\text{ cm}$.',
        teacherMove:
          'Highlight the radical factoring shortcut $\\sqrt{4 \\cdot 16} = \\sqrt{4} \\cdot \\sqrt{16} = 2 \\cdot 4 = 8$—a major algebra time-saver.',
        diagram: { type: 'altitudeTriangle', seg1: '4 cm', seg2: '16 cm', alt: 'h' },
      },
      {
        prompt: 'Work backward! The altitude is $6\\text{ cm}$ and one hypotenuse segment is $3\\text{ cm}$. Find the other segment $y$:',
        expr: '\\dfrac{3}{6} = \\dfrac{6}{y}',
        answer: '$y = 12\\text{ cm}$',
        strategy: 'Directly reverses Problem 3. Scale factor from $3$ to $6$ is $\\times 2$, so $6 \\times 2 = 12\\text{ cm}$.',
        teacherMove:
          'Ask: "Notice you didn’t even need square roots here—the ratio $\\frac{3}{6} = \\frac{1}{2}$ made it a pure mental proportion!"',
        diagram: { type: 'altitudeTriangle', seg1: '3 cm', seg2: 'y', alt: '6 cm' },
      },
    ],
  },
];
