import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Code2,
  Copy,
  Play,
  Printer,
  Trash2,
} from 'lucide-react';
import { ProblemString } from '../types';
import { getCategoryMeta } from '../data/problemStrings';
import {
  exportStringToLatex,
  MathDisplay,
  RichMathText,
  toPlainMath,
} from './MathDisplay';
import { GeometryDiagram } from './GeometryDiagram';

interface DetailViewProps {
  str: ProblemString;
  nextString?: ProblemString | null;
  isSaved: boolean;
  showAnswers: boolean;
  showMoves: boolean;
  onToggleAnswers: (val: boolean) => void;
  onToggleMoves: (val: boolean) => void;
  onBack: () => void;
  onPresent: () => void;
  onToggleBookmark: () => void;
  onOpenNext: (id: string) => void;
  onDeleteCustom?: () => void;
  onNotify: (msg: string) => void;
}

export const DetailView: React.FC<DetailViewProps> = ({
  str,
  nextString,
  isSaved,
  showAnswers,
  showMoves,
  onToggleAnswers,
  onToggleMoves,
  onBack,
  onPresent,
  onToggleBookmark,
  onOpenNext,
  onDeleteCustom,
  onNotify,
}) => {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [copiedMode, setCopiedMode] = useState<'text' | 'latex' | null>(null);
  const meta = getCategoryMeta(str.category);

  const handleCopyPlainText = async () => {
    const lines = [
      `PROBLEM STRING: ${str.title}`,
      `Curriculum Alignment: ${str.standards.join(', ')}`,
      `Big Idea: ${str.bigIdea}`,
      `Duration: ${str.duration}`,
      '',
      ...str.problems.map((p, i) =>
        [
          `${i + 1}. ${p.prompt ? toPlainMath(p.prompt) + ' ' : ''}${toPlainMath(p.expr)}`,
          `   Answer: ${toPlainMath(p.answer)}`,
          p.teacherMove ? `   Teacher Move: ${toPlainMath(p.teacherMove)}` : '',
        ]
          .filter(Boolean)
          .join('\n')
      ),
      '',
      str.closureQuestion ? `Closure Prompt: ${str.closureQuestion}` : '',
    ];

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedMode('text');
      onNotify('Copied plain-text problem string to clipboard');
      setTimeout(() => setCopiedMode(null), 1800);
    } catch {
      onNotify('Unable to copy automatically — use Print Card instead');
    }
  };

  const handleCopyLatex = async () => {
    const latexDoc = exportStringToLatex(str);
    try {
      await navigator.clipboard.writeText(latexDoc);
      setCopiedMode('latex');
      onNotify('Copied worksheet-ready LaTeX to clipboard');
      setTimeout(() => setCopiedMode(null), 1800);
    } catch {
      onNotify('Unable to copy automatically — use Print Card instead');
    }
  };

  return (
    <div className="space-y-6 print-only-full">
      {/* Header Card */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 md:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-5 border-b border-slate-100 no-print">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            All Strings
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onPresent}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="w-4 h-4 fill-current" />
              Present to Class
            </button>

            <button
              type="button"
              onClick={handleCopyLatex}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              title="Copy worksheet-ready LaTeX"
            >
              {copiedMode === 'latex' ? (
                <Check className="w-4 h-4 text-teal-700" />
              ) : (
                <Code2 className="w-4 h-4 text-slate-500" />
              )}
              Copy LaTeX
            </button>

            <button
              type="button"
              onClick={handleCopyPlainText}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              {copiedMode === 'text' ? (
                <Check className="w-4 h-4 text-teal-700" />
              ) : (
                <Copy className="w-4 h-4 text-slate-500" />
              )}
              Copy Text
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Printer className="w-4 h-4 text-slate-500" />
              Print Card
            </button>

            <button
              type="button"
              onClick={onToggleBookmark}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isSaved
                  ? 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
              {isSaved ? 'Saved' : 'Save to Plan'}
            </button>

            {str.isCustom && onDeleteCustom && (
              confirmingDelete ? (
                <div className="inline-flex items-center gap-1.5 pl-2">
                  <button
                    type="button"
                    onClick={onDeleteCustom}
                    className="px-3 py-2 rounded-lg bg-rose-700 text-white text-xs font-semibold hover:bg-rose-800 whitespace-nowrap"
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(false)}
                    className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-600 hover:bg-slate-50 whitespace-nowrap"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rose-200 text-sm font-semibold text-rose-700 hover:bg-rose-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              )
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-500">
          <span className={`font-semibold ${meta.accentText}`}>{meta.label}</span>
          <span aria-hidden="true">·</span>
          <span>{str.problems.length} problems</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-num">{str.duration}</span>
          {str.noCalc && (
            <>
              <span aria-hidden="true">·</span>
              <span>No calculator needed</span>
            </>
          )}
          {str.gradeLevel && (
            <>
              <span aria-hidden="true">·</span>
              <span>{str.gradeLevel}</span>
            </>
          )}
        </div>

        <h1 className="mt-2 font-serif-display text-2xl md:text-3xl font-bold text-slate-900">
          {str.title}
        </h1>
        <p className="mt-2.5 text-[15px] text-slate-600 leading-relaxed max-w-4xl">
          <strong className="font-semibold text-slate-900">Big Idea:</strong> {str.bigIdea}
        </p>
      </section>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-6 items-start print-stack">
        {/* Left: Sequence of Problems */}
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 no-print">
            <h2 className="font-serif-display text-base font-bold text-slate-900">
              Problem Sequence
            </h2>
            <div className="flex flex-wrap items-center gap-5">
              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showAnswers}
                  onChange={(e) => onToggleAnswers(e.target.checked)}
                  className="w-4 h-4 accent-teal-700 rounded"
                />
                Show Answers &amp; Strategies
              </label>
              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showMoves}
                  onChange={(e) => onToggleMoves(e.target.checked)}
                  className="w-4 h-4 accent-teal-700 rounded"
                />
                Show Teacher Talk Moves
              </label>
            </div>
          </div>

          {str.problems.map((p, idx) => (
            <article
              key={idx}
              className="bg-white border border-slate-200 rounded-xl p-5 md:p-6 print-avoid-break"
            >
              <div className="flex flex-col md:flex-row md:items-center gap-5">
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-teal-50 text-teal-800 border border-teal-200/80 font-mono-num text-sm font-bold grid place-items-center shrink-0 mt-0.5">
                    {idx + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    {p.prompt && (
                      <p className="text-sm text-slate-600 mb-2 leading-relaxed">
                        <RichMathText text={p.prompt} />
                      </p>
                    )}
                    <div className="text-lg md:text-xl text-slate-900 py-1 overflow-x-auto">
                      <MathDisplay expr={p.expr} />
                    </div>
                  </div>
                </div>

                {p.diagram && (
                  <div className="w-full md:w-56 shrink-0 bg-slate-50/80 border border-slate-200/80 rounded-lg p-2.5">
                    <GeometryDiagram spec={p.diagram} />
                  </div>
                )}
              </div>

              {(showAnswers || showMoves) && (
                <div
                  className={`mt-5 pt-4 border-t border-slate-100 grid gap-3.5 ${
                    showAnswers && showMoves ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
                  }`}
                >
                  {showAnswers && (
                    <div className="rounded-lg bg-teal-50/55 border border-teal-200/70 p-3.5 text-sm">
                      <div className="text-xs font-semibold text-teal-800 mb-1">
                        Target Answer &amp; Reasoning
                      </div>
                      <div className="font-semibold text-slate-900">
                        <RichMathText text={p.answer} />
                      </div>
                      {p.strategy && (
                        <p className="mt-1.5 text-slate-700 leading-relaxed">
                          <RichMathText text={p.strategy} />
                        </p>
                      )}
                    </div>
                  )}

                  {showMoves && (
                    <div className="rounded-lg bg-amber-50/60 border border-amber-200/70 p-3.5 text-sm">
                      <div className="text-xs font-semibold text-amber-800 mb-1">
                        Teacher Move / Prompt
                      </div>
                      <p className="text-slate-700 leading-relaxed">
                        <RichMathText
                          text={
                            p.teacherMove ||
                            'Ask students how the previous problem helps them reason through this one.'
                          }
                        />
                      </p>
                    </div>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>

        {/* Right: Teacher Prep Rail */}
        <aside className="space-y-4 lg:sticky lg:top-20">
          {str.algebraFocus && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 print-avoid-break">
              <h3 className="font-serif-display text-base font-bold text-slate-900">
                Algebraic Focus
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{str.algebraFocus}</p>
            </div>
          )}

          {str.standards.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 print-avoid-break">
              <h3 className="font-serif-display text-base font-bold text-slate-900">
                Curriculum Expectations
              </h3>
              <p className="mt-2 font-mono-num text-xs font-medium text-slate-700 leading-relaxed">
                {str.standards.join(' · ')}
              </p>
            </div>
          )}

          {str.misconceptions && str.misconceptions.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 print-avoid-break">
              <h3 className="font-serif-display text-base font-bold text-slate-900">
                Watch Out For
              </h3>
              <ul className="mt-2 space-y-2 text-sm text-slate-600 leading-relaxed list-disc pl-4 marker:text-teal-700">
                {str.misconceptions.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </div>
          )}

          {str.closureQuestion && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 print-avoid-break">
              <h3 className="font-serif-display text-base font-bold text-slate-900">
                Closure / Exit Prompt
              </h3>
              <p className="mt-2 text-sm text-slate-700 italic leading-relaxed">
                “{str.closureQuestion}”
              </p>
            </div>
          )}

          {nextString && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 no-print">
              <h3 className="font-serif-display text-base font-bold text-slate-900 mb-3">
                Recommended Next String
              </h3>
              <button
                type="button"
                onClick={() => onOpenNext(nextString.id)}
                className="w-full text-left p-3.5 rounded-lg border border-slate-200 bg-slate-50 hover:border-teal-600 hover:bg-teal-50/50 transition-colors"
              >
                <div className="text-xs font-semibold text-teal-700 inline-flex items-center gap-1">
                  Next in Progression <ArrowRight className="w-3.5 h-3.5" />
                </div>
                <div className="mt-1 font-semibold text-sm text-slate-900">{nextString.title}</div>
              </button>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
