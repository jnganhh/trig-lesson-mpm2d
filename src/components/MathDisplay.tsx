import React from 'react';
import katex from 'katex';
import { ProblemString } from '../types';

/**
 * Converts friendly custom-builder shorthand (e.g. frac(3,4), deg, theta, approx)
 * into clean LaTeX while passing standard LaTeX through untouched.
 */
export function normalizeToLatex(raw: string): string {
  let s = raw.trim();
  // Convert custom shorthand frac(a,b) -> \dfrac{a}{b}
  s = s.replace(/frac\(([^,]+),([^)]+)\)/g, (_, num, den) => {
    return `\\dfrac{${num.trim()}}{${den.trim()}}`;
  });

  // Replace shorthand tokens only when not already preceded by a backslash
  s = s
    .replace(/(?<!\\)\bdeg\b/g, '^\\circ')
    .replace(/(?<!\\)\btheta\b/g, '\\theta')
    .replace(/(?<!\\)\bapprox\b/g, '\\approx')
    .replace(/(?<!\\)\bsim\b/g, '\\sim')
    .replace(/(?<!\\)\bangle\b/g, '\\angle ')
    .replace(/(?<!\\)\btri\b/g, '\\triangle ')
    .replace(/(?<!\\)\bcdot\b/g, '\\cdot')
    .replace(/(?<!\\)\btimes\b/g, '\\times');

  return s;
}

/**
 * Converts an expression or inline-$ string to readable plain text for clipboard copy.
 */
export function toPlainMath(raw: string): string {
  return raw
    .replace(/\$/g, '')
    .replace(/\\dfrac\{([^}]+)\}\{([^}]+)\}/g, '($1)/($2)')
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1)/($2)')
    .replace(/frac\(([^,]+),([^)]+)\)/g, '($1)/($2)')
    .replace(/\\text\{([^}]+)\}/g, '$1')
    .replace(/\^\\circ/g, '°')
    .replace(/\\deg\b|\bdeg\b/g, '°')
    .replace(/\\theta\b|\btheta\b/g, 'θ')
    .replace(/\\approx\b|\bapprox\b/g, '≈')
    .replace(/\\sim\b|\bsim\b/g, '∼')
    .replace(/\\angle\b|\bangle\b/g, '∠')
    .replace(/\\triangle\b|\btri\b/g, '△')
    .replace(/\\cdot\b|\bcdot\b/g, '·')
    .replace(/\\times\b|\btimes\b/g, '×')
    .replace(/\\div\b/g, '÷')
    .replace(/\\Rightarrow\b/g, '⇒')
    .replace(/\\to\b/g, '→')
    .replace(/\\sqrt\{([^}]+)\}/g, '√($1)')
    .replace(/\\sin/g, 'sin')
    .replace(/\\cos/g, 'cos')
    .replace(/\\tan/g, 'tan')
    .replace(/\\quad|\\;|\\,/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Generates clean, copy-ready LaTeX for worksheets or handouts.
 */
export function exportStringToLatex(str: ProblemString): string {
  const lines: string[] = [
    `% Problem String: ${str.title}`,
    `% Curriculum Expectations: ${str.standards.join(', ')}`,
    `\\section*{${str.title}}`,
    `\\textit{Big Idea: ${str.bigIdea}}`,
    '',
    '\\begin{enumerate}',
  ];

  str.problems.forEach((p) => {
    const promptPart = p.prompt ? `${p.prompt} ` : '';
    const mathLatex = normalizeToLatex(p.expr);
    lines.push(`  \\item ${promptPart}\\[ ${mathLatex} \\]`);
    if (p.answer) {
      lines.push(`  % Answer: ${p.answer}`);
    }
  });

  lines.push('\\end{enumerate}');

  if (str.closureQuestion) {
    lines.push('');
    lines.push(`\\paragraph{Closure Prompt:} ${str.closureQuestion}`);
  }

  return lines.join('\n');
}

interface MathDisplayProps {
  expr: string;
  displayMode?: boolean;
  className?: string;
}

/**
 * Renders a standalone mathematical expression via KaTeX.
 */
export const MathDisplay: React.FC<MathDisplayProps> = ({
  expr,
  displayMode = false,
  className = '',
}) => {
  const html = React.useMemo(() => {
    const latex = normalizeToLatex(expr);
    try {
      return katex.renderToString(latex, {
        displayMode,
        throwOnError: false,
        strict: false,
        trust: false,
      });
    } catch {
      return katex.renderToString(`\\text{${expr.replace(/[\\{}]/g, '')}}`, {
        displayMode,
        throwOnError: false,
      });
    }
  }, [expr, displayMode]);

  return (
    <span
      className={`inline-block align-middle ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

interface RichMathTextProps {
  text: string;
  className?: string;
}

/**
 * Renders prose containing inline $...$ KaTeX segments cleanly without exposing raw LaTeX.
 */
export const RichMathText: React.FC<RichMathTextProps> = ({ text, className = '' }) => {
  const parts = React.useMemo(() => text.split(/(\$[^$]+\$)/g), [text]);

  return (
    <span className={className}>
      {parts.map((part, i) => {
        if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
          return <MathDisplay key={i} expr={part.slice(1, -1)} />;
        }
        return <React.Fragment key={i}>{part}</React.Fragment>;
      })}
    </span>
  );
};
