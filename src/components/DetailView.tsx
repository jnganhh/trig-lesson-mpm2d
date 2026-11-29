import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkPlus,
  Check,
  Code2,
  Copy,
  Loader2,
  Play,
  Printer,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { ProblemStep, ProblemString } from '../types';
import { getCategoryMeta } from '../data/problemStrings';
import {
  exportStringToLatex,
  MathDisplay,
  RichMathText,
  toPlainMath,
} from './MathDisplay';
import { GeometryDiagram } from './GeometryDiagram';

interface GeneratedSet {
  setTitle: string;
  focusSummary: string;
  problems: ProblemStep[];
}

type UnknownFocusOption = 'match' | 'numerator' | 'denominator' | 'angle' | 'mixed';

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
  onPresentCustomSet: (tempString: ProblemString) => void;
  onSaveGeneratedString: (newStr: ProblemString) => void;
  onToggleBookmark: () => void;
  onOpenNext: (id: string) => void;
  onGenerateNew?: () => void;
  onResetOriginal?: () => void;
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
  onPresentCustomSet,
  onSaveGeneratedString,
  onToggleBookmark,
  onOpenNext,
  onGenerateNew,
  onResetOriginal,
  onDeleteCustom,
  onNotify,
}) => {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [copiedMode, setCopiedMode] = useState<'text' | 'latex' | 'ai-latex' | 'ai-text' | null>(
    null
  );

  // AI Generate Problems state
  const [aiPanelOpen, setAiPanelOpen] = useState(false);
  const [aiCount, setAiCount] = useState<number>(6);
  const [aiUnknownFocus, setAiUnknownFocus] = useState<UnknownFocusOption>('mixed');
  const [aiTeacherNote, setAiTeacherNote] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [generatedSet, setGeneratedSet] = useState<GeneratedSet | null>(null);

  // Reset AI panel output when switching to a different string
  useEffect(() => {
    setGeneratedSet(null);
    setAiError(null);
    setAiPanelOpen(false);
    setConfirmingDelete(false);
  }, [str.id]);

  const meta = getCategoryMeta(str.category);

  const buildTempGeneratedString = (set: GeneratedSet): ProblemString => ({
    id: `ai-${Date.now()}`,
    title: set.setTitle,
    category: str.category,
    duration: str.duration,
    noCalc: aiUnknownFocus !== 'angle',
    gradeLevel: str.gradeLevel || 'Ontario Grade 9–10 (MTH1W / MPM2D)',
    standards: str.standards,
    algebraFocus: str.algebraFocus,
    bigIdea: set.focusSummary,
    isCustom: true,
    problems: set.problems,
  });

  const handleGenerateAiProblems = async () => {
    setAiPanelOpen(true);
    setAiLoading(true);
    setAiError(null);

    try {
      const response = await fetch('/api/generate-problems', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: str.title,
          category: meta.label,
          bigIdea: str.bigIdea,
          algebraFocus: str.algebraFocus,
          standards: str.standards,
          gradeLevel: str.gradeLevel,
          sampleExpressions: str.problems.slice(0, 5).map((p) => p.expr),
          count: aiCount,
          unknownFocus: aiUnknownFocus,
          teacherNote: aiTeacherNote,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || `Generation failed (HTTP ${response.status}).`);
      }

      setGeneratedSet({
        setTitle: data.setTitle,
        focusSummary: data.focusSummary,
        problems: data.problems,
      });
      onNotify(`Generated ${data.problems.length} fresh problems`);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not generate problems right now. Please try again.';
      setAiError(msg);
    } finally {
      setAiLoading(false);
    }
  };

  const handleCopyPlainText = async (target: ProblemString, modeKey: 'text' | 'ai-text') => {
    const lines = [
      `PROBLEM STRING: ${target.title}`,
      `Curriculum Alignment: ${target.standards.join(', ')}`,
      `Big Idea: ${target.bigIdea}`,
      `Duration: ${target.duration}`,
      '',
      ...target.problems.map((p, i) =>
        [
          `${i + 1}. ${p.prompt ? toPlainMath(p.prompt) + ' ' : ''}${toPlainMath(p.expr)}`,
          `   Answer: ${toPlainMath(p.answer)}`,
          p.teacherMove ? `   Teacher Move: ${toPlainMath(p.teacherMove)}` : '',
        ]
          .filter(Boolean)
          .join('\n')
      ),
      '',
      target.closureQuestion ? `Closure Prompt: ${target.closureQuestion}` : '',
    ];

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedMode(modeKey);
      onNotify('Copied plain-text problem string to clipboard');
      setTimeout(() => setCopiedMode(null), 1800);
    } catch {
      onNotify('Unable to copy automatically — use Print Card instead');
    }
  };

  const handleCopyLatex = async (target: ProblemString, modeKey: 'latex' | 'ai-latex') => {
    const latexDoc = exportStringToLatex(target);
    try {
      await navigator.clipboard.writeText(latexDoc);
      setCopiedMode(modeKey);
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
              onClick={() => setAiPanelOpen((open) => !open)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                aiPanelOpen
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                  : 'border-indigo-300 bg-indigo-50/50 text-indigo-800 hover:bg-indigo-100/70'
              }`}
            >
              <Sparkles className="w-4 h-4 text-indigo-600" />
              Generate Problems
            </button>

            {!str.isCustom && onGenerateNew && (
              <button
                type="button"
                onClick={onGenerateNew}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-teal-600/40 bg-teal-50/70 text-sm font-semibold text-teal-900 hover:bg-teal-100/80 transition-colors whitespace-nowrap shrink-0"
                title="Swap in a fresh mathematical variant of this string"
              >
                <RefreshCw className="w-4 h-4 text-teal-700" />
                New Numbers
              </button>
            )}

            {str.variantNumber && onResetOriginal && (
              <button
                type="button"
                onClick={onResetOriginal}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                title="Restore the original problem numbers"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Original
              </button>
            )}

            <button
              type="button"
              onClick={() => handleCopyLatex(str, 'latex')}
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
              onClick={() => handleCopyPlainText(str, 'text')}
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

            {str.isCustom &&
              onDeleteCustom &&
              (confirmingDelete ? (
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
              ))}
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
          {str.variantNumber && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num font-semibold text-teal-700">
                Generated Variant #{str.variantNumber}
              </span>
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

      {/* AI Problem Generator Panel */}
      {aiPanelOpen && (
        <section className="bg-white border border-indigo-200 rounded-2xl p-6 space-y-5 no-print">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h2 className="font-serif-display text-xl font-bold text-slate-900">
                Generate Custom Practice Problems from This String
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Creates a fresh set of proportional algebra or trigonometric equations (such as{' '}
                <MathDisplay expr="\frac{1}{x} = \sin(30^\circ)" /> or{' '}
                <MathDisplay expr="\frac{x}{2} = \sin(48^\circ)" />) tailored to{' '}
                <strong className="text-slate-900">{str.title}</strong>.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAiPanelOpen(false)}
              aria-label="Close problem generator"
              className="w-8 h-8 rounded-lg border border-slate-200 grid place-items-center text-slate-500 hover:text-slate-900 hover:bg-slate-50"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Generator Controls */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div>
              <div className="text-xs font-semibold text-slate-600 mb-1.5">Unknown Location</div>
              <div className="grid grid-cols-5 gap-1 p-1 bg-slate-100 rounded-lg">
                {(
                  [
                    { id: 'mixed', label: 'Mix' },
                    { id: 'numerator', label: 'x/a' },
                    { id: 'denominator', label: 'a/x' },
                    { id: 'angle', label: 'θ' },
                    { id: 'match', label: 'Same' },
                  ] as { id: UnknownFocusOption; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAiUnknownFocus(opt.id)}
                    className={`py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                      aiUnknownFocus === opt.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-600 mb-1.5">Number of Problems</div>
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                {[4, 6, 8].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setAiCount(n)}
                    className={`py-1.5 text-xs font-semibold rounded-md transition-colors ${
                      aiCount === n
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {n} Problems
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="aiTeacherNote"
                className="block text-xs font-semibold text-slate-600 mb-1.5"
              >
                Optional Focus Note
              </label>
              <input
                id="aiTeacherNote"
                type="text"
                value={aiTeacherNote}
                onChange={(e) => setAiTeacherNote(e.target.value)}
                placeholder="e.g., include 1/x = sin(30°) and x/2 = sin(48°)"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={aiLoading}
              onClick={handleGenerateAiProblems}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-700 text-white text-sm font-semibold hover:bg-indigo-800 disabled:opacity-60 transition-colors whitespace-nowrap"
            >
              {aiLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating Fresh Problems...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  {generatedSet ? 'Regenerate Fresh Set' : 'Generate Fresh Problems'}
                </>
              )}
            </button>

            {generatedSet && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onPresentCustomSet(buildTempGeneratedString(generatedSet))}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800 transition-colors whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Present Generated Set
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleCopyLatex(buildTempGeneratedString(generatedSet), 'ai-latex')
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  {copiedMode === 'ai-latex' ? (
                    <Check className="w-3.5 h-3.5 text-teal-700" />
                  ) : (
                    <Code2 className="w-3.5 h-3.5 text-slate-500" />
                  )}
                  Copy LaTeX
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleCopyPlainText(buildTempGeneratedString(generatedSet), 'ai-text')
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  {copiedMode === 'ai-text' ? (
                    <Check className="w-3.5 h-3.5 text-teal-700" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-slate-500" />
                  )}
                  Copy Text
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSaveGeneratedString(buildTempGeneratedString(generatedSet));
                    setGeneratedSet(null);
                    setAiPanelOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-teal-600/40 bg-teal-50 text-xs font-semibold text-teal-900 hover:bg-teal-100 whitespace-nowrap"
                >
                  <BookmarkPlus className="w-3.5 h-3.5" />
                  Save to Library
                </button>
              </div>
            )}
          </div>

          {/* Error state */}
          {aiError && (
            <div
              role="alert"
              className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-900"
            >
              <strong className="font-semibold">Unable to generate problems:</strong> {aiError}
            </div>
          )}

          {/* Generated Problems Output */}
          {generatedSet && (
            <div className="pt-4 border-t border-slate-200 space-y-4">
              <div>
                <h3 className="font-serif-display text-lg font-bold text-slate-900">
                  {generatedSet.setTitle}
                </h3>
                <p className="text-sm text-slate-600 mt-0.5">{generatedSet.focusSummary}</p>
              </div>

              <div className="space-y-3.5">
                {generatedSet.problems.map((p, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-slate-50/70 border border-slate-200 p-4 md:p-5"
                  >
                    <div className="flex flex-col md:flex-row md:items-center gap-4">
                      <div className="flex items-start gap-3.5 flex-1 min-w-0">
                        <div className="w-7 h-7 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200 font-mono-num text-xs font-bold grid place-items-center shrink-0 mt-0.5">
                          {idx + 1}
                        </div>
                        <div className="min-w-0 flex-1">
                          {p.prompt && (
                            <p className="text-sm text-slate-600 mb-1.5 leading-relaxed">
                              <RichMathText text={p.prompt} />
                            </p>
                          )}
                          <div className="text-lg text-slate-900 py-0.5 overflow-x-auto">
                            <MathDisplay expr={p.expr} />
                          </div>
                        </div>
                      </div>

                      {p.diagram && (
                        <div className="w-full md:w-48 shrink-0 bg-white border border-slate-200 rounded-lg p-2">
                          <GeometryDiagram spec={p.diagram} />
                        </div>
                      )}
                    </div>

                    {(showAnswers || showMoves) && (
                      <div
                        className={`mt-4 pt-3.5 border-t border-slate-200/80 grid gap-3 ${
                          showAnswers && showMoves ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
                        }`}
                      >
                        {showAnswers && (
                          <div className="rounded-lg bg-teal-50/60 border border-teal-200/70 p-3 text-sm">
                            <div className="text-xs font-semibold text-teal-800 mb-0.5">
                              Answer &amp; Strategy
                            </div>
                            <div className="font-semibold text-slate-900">
                              <RichMathText text={p.answer} />
                            </div>
                            {p.strategy && (
                              <p className="mt-1 text-slate-700 text-xs leading-relaxed">
                                <RichMathText text={p.strategy} />
                              </p>
                            )}
                          </div>
                        )}
                        {showMoves && (
                          <div className="rounded-lg bg-amber-50/60 border border-amber-200/70 p-3 text-sm">
                            <div className="text-xs font-semibold text-amber-800 mb-0.5">
                              Teacher Move
                            </div>
                            <p className="text-slate-700 text-xs leading-relaxed">
                              <RichMathText text={p.teacherMove || ''} />
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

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
