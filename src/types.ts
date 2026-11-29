export type CategoryId = 'algebra' | 'similar' | 'trig' | 'solving';

export type ViewName = 'library' | 'detail' | 'explorer' | 'practice' | 'saved';

export type TrigRatioType = 'sin' | 'cos' | 'tan';

export type RatioFocus = 'all' | TrigRatioType;

export type TriangleOrientation = 'standard' | 'mirrored' | 'rotated90' | 'inverted';

export type UnknownTarget = 'numerator' | 'denominator' | 'angle';

export interface RightTriangleDiagram {
  type: 'rightTriangle';
  angle?: string;
  anglePos?: 'bottom' | 'top';
  opp?: string;
  adj?: string;
  hyp?: string;
  visualRatio?: number;
  highlight?: 'opp' | 'adj' | 'hyp';
  orientation?: TriangleOrientation;
  colorCodeSides?: boolean;
  focusRatio?: RatioFocus;
}

export interface NestedTrianglesDiagram {
  type: 'nestedTriangles';
  innerOpp?: string;
  outerOpp?: string;
  innerAdj?: string;
  outerExtraAdj?: string;
  outerFullAdj?: string;
}

export interface SimilarPairDiagram {
  type: 'similarPair';
  rotated?: boolean;
  t1: { a?: string; b?: string };
  t2: { a?: string; b?: string };
}

export interface AltitudeTriangleDiagram {
  type: 'altitudeTriangle';
  seg1?: string;
  seg2?: string;
  alt?: string;
}

export interface RatioTableDiagram {
  type: 'ratioTable';
  row1?: string;
  row2?: string;
  cols: [string, string][];
}

export type DiagramSpec =
  | RightTriangleDiagram
  | NestedTrianglesDiagram
  | SimilarPairDiagram
  | AltitudeTriangleDiagram
  | RatioTableDiagram;

export interface ProblemStep {
  prompt?: string;
  /** Expression string: supports standard LaTeX or shorthand like frac(3,4), deg, theta */
  expr: string;
  /** Clean display answer (can contain inline math wrapped in $...$) */
  answer: string;
  strategy?: string;
  teacherMove?: string;
  diagram?: DiagramSpec | null;
}

export interface ProblemString {
  id: string;
  title: string;
  category: CategoryId;
  duration: string;
  noCalc: boolean;
  gradeLevel?: string;
  standards: string[];
  algebraFocus?: string;
  bigIdea: string;
  misconceptions?: string[];
  closureQuestion?: string;
  nextId?: string;
  isCustom?: boolean;
  variantNumber?: number;
  problems: ProblemStep[];
}
