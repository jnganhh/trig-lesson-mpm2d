import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  LayoutGrid,
  Layers,
  Maximize2,
  MessageSquare,
  Moon,
  RefreshCw,
  Sun,
  X,
} from 'lucide-react';
import { ProblemString } from '../types';
import { getCategoryMeta } from '../data/problemStrings';
import { MathDisplay, RichMathText } from './MathDisplay';
import { GeometryDiagram } from './GeometryDiagram';

export type ProjectionLayoutMode = 'whole' | 'accumulate' | 'single';

interface PresentModeProps {
  strings: ProblemString[];
  initialIndex?: number;
  initialDisplayMode?: ProjectionLayoutMode;
  onExit: (completed?: boolean, lastStringId?: string) => void;
  onRegenerate?: (stringId: string) => void;
}

export const PresentMode: React.FC<PresentModeProps> = ({
  strings,
  initialIndex = 0,
  initialDisplayMode = 'whole',
  onExit,
  onRegenerate,
}) => {
  const safeInitial = Math.max(0, Math.min(initialIndex, Math.max(0, strings.length - 1)));
  const [stringIdx, setStringIdx] = useState(safeInitial);
  const [displayMode, setDisplayMode] = useState<ProjectionLayoutMode>(initialDisplayMode);
  const [step, setStep] = useState(0);
  const [revealAnswer, setRevealAnswer] = useState(false);
  const [revealedSteps, setRevealedSteps] = useState<Record<number, boolean>>({});
  const [showCue, setShowCue] = useState(false);
  const [darkBoard, setDarkBoard] = useState(false);

  const totalStrings = strings.length;
  const clampedIdx = Math.max(0, Math.min(stringIdx, Math.max(0, totalStrings - 1)));
  const str = strings[clampedIdx];
  const totalProblems = str?.problems.length ?? 0;
  const clampedStep = Math.max(0, Math.min(step, Math.max(0, totalProblems - 1)));
  const currentProblem = str?.problems[clampedStep];
  const hasNextString = clampedIdx < totalStrings - 1;
  const hasPrevString = clampedIdx > 0;
  const nextStr = hasNextString ? strings[clampedIdx + 1] : null;
  const meta = str ? getCategoryMeta(str.category) : null;

  const resetForString = (nextIndex: number) => {
    setStringIdx(nextIndex);
    setStep(0);
    setRevealAnswer(false);
    setRevealedSteps({});
  };

  const goString = (delta: number) => {
    const next = clampedIdx + delta;
    if (next < 0) return;
    if (next >= totalStrings) {
      onExit(true, str?.id);
      return;
    }
    resetForString(next);
  };

  const goStep = (delta: number) => {
    const next = clampedStep + delta;
    if (next < 0) return;
    if (next >= totalProblems) {
      if (hasNextString) {
        goString(1);
      } else {
        onExit(true, str?.id);
      }
      return;
    }
    setStep(next);
    setRevealAnswer(false);
  };

  const toggleAllAnswers = () => {
    if (displayMode === 'whole') {
      const next = !revealAnswer;
      setRevealAnswer(next);
      setRevealedSteps({});
    } else {
      setRevealAnswer((v) => !v);
    }
  };

  const toggleProblemAnswer = (idx: number) => {
    setRevealedSteps((prev) => {
      const currentlyShown = prev[idx] ?? revealAnswer;
      return { ...prev, [idx]: !currentlyShown };
    });
  };

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag && ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;

      if (e.key === 'Escape') {
        onExit(false, str?.id);
      } else if (e.key === ']' || (e.shiftKey && e.key === 'ArrowRight')) {
        e.preventDefault();
        if (clampedIdx < totalStrings - 1) {
          resetForString(clampedIdx + 1);
        }
      } else if (e.key === '[' || (e.shiftKey && e.key === 'ArrowLeft')) {
        e.preventDefault();
        if (clampedIdx > 0) {
          resetForString(clampedIdx - 1);
        }
      } else if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        if (displayMode === 'whole') {
          if (clampedIdx < totalStrings - 1) {
            resetForString(clampedIdx + 1);
          } else {
            onExit(true, str?.id);
          }
        } else if (clampedStep + 1 < totalProblems) {
          setStep(clampedStep + 1);
          setRevealAnswer(false);
        } else if (clampedIdx < totalStrings - 1) {
          resetForString(clampedIdx + 1);
        } else {
          onExit(true, str?.id);
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (displayMode === 'whole') {
          if (clampedIdx > 0) {
            resetForString(clampedIdx - 1);
          }
        } else if (clampedStep > 0) {
          setStep(clampedStep - 1);
          setRevealAnswer(false);
        } else if (clampedIdx > 0) {
          resetForString(clampedIdx - 1);
        }
      } else if (e.key.toLowerCase() === 'a') {
        if (displayMode === 'whole') {
          setRevealAnswer((v) => !v);
          setRevealedSteps({});
        } else {
          setRevealAnswer((v) => !v);
        }
      } else if (e.key.toLowerCase() === 't') {
        setShowCue((v) => !v);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [clampedIdx, clampedStep, displayMode, onExit, str?.id, totalProblems, totalStrings]);

  if (!str) return null;

  const visibleIndices =
    displayMode === 'accumulate'
      ? Array.from({ length: clampedStep + 1 }, (_, i) => i)
      : [clampedStep];

  const hasDiagram = Boolean(currentProblem?.diagram);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Projection Mode: ${str.title}`}
      className={`fixed inset-0 z-50 flex flex-col transition-colors duration-150 ${
        darkBoard
          ? 'present-dark bg-slate-950 text-slate-100'
          : 'bg-slate-50 text-slate-900'
      }`}
    >
      {/* Top Projector Bar */}
      <header
        className={`px-5 md:px-6 py-3 border-b flex flex-wrap items-center justify-between gap-3 ${
          darkBoard ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span
            className={`font-mono-num text-xs font-bold px-2.5 py-1 rounded-md whitespace-nowrap shrink-0 ${
              darkBoard
                ? 'bg-teal-500/20 text-teal-200 border border-teal-500/40'
                : 'bg-teal-50 text-teal-800 border border-teal-200'
            }`}
          >
            String {clampedIdx + 1} / {totalStrings}
          </span>
          <div className="min-w-0">
            <h2 className="font-serif-display text-base md:text-lg font-bold truncate">
              {str.title}
            </h2>
            <p
              className={`text-xs truncate ${
                darkBoard ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              {meta?.label} ·{' '}
              {displayMode === 'whole'
                ? `${totalProblems} problems on screen`
                : `Problem ${clampedStep + 1} of ${totalProblems}`}
              {str.noCalc ? ' · No calculator' : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Board View Switch: Whole String / Accumulate / One-by-One */}
          <div
            className={`inline-flex items-center gap-1 p-1 rounded-lg ${
              darkBoard ? 'bg-slate-800' : 'bg-slate-100'
            }`}
            role="tablist"
            aria-label="Projection board display mode"
          >
            {(
              [
                { id: 'whole', label: 'Whole String', icon: LayoutGrid },
                { id: 'accumulate', label: 'Accumulate', icon: Layers },
                { id: 'single', label: 'One-by-One', icon: Maximize2 },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              const isActive = displayMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setDisplayMode(opt.id);
                    setRevealAnswer(false);
                    setRevealedSteps({});
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    isActive
                      ? darkBoard
                        ? 'bg-slate-700 text-white shadow-xs'
                        : 'bg-white text-slate-900 shadow-xs'
                      : darkBoard
                        ? 'text-slate-400 hover:text-slate-200'
                        : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {opt.label}
                </button>
              );
            })}
          </div>

          {!str.isCustom && onRegenerate && (
            <button
              type="button"
              onClick={() => {
                onRegenerate(str.id);
                setStep(0);
                setRevealAnswer(false);
                setRevealedSteps({});
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
                darkBoard
                  ? 'border-teal-500/50 bg-teal-900/40 text-teal-200 hover:bg-teal-900/70'
                  : 'border-teal-600/40 bg-teal-50 text-teal-900 hover:bg-teal-100'
              }`}
              title="Generate fresh numbers for this string"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              New Numbers
            </button>
          )}

          <button
            type="button"
            onClick={toggleAllAnswers}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
              revealAnswer
                ? darkBoard
                  ? 'border-teal-500 bg-teal-900/50 text-teal-200'
                  : 'border-teal-600 bg-teal-50 text-teal-800'
                : darkBoard
                  ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {revealAnswer ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {displayMode === 'whole'
              ? revealAnswer
                ? 'Hide Answers'
                : 'Reveal Answers'
              : revealAnswer
                ? 'Hide Answer'
                : 'Reveal Answer'}
            <kbd className="font-mono-num text-[10px] opacity-75 ml-0.5">A</kbd>
          </button>

          <button
            type="button"
            onClick={() => setShowCue((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
              showCue
                ? darkBoard
                  ? 'border-amber-500/70 bg-amber-900/40 text-amber-200'
                  : 'border-amber-400 bg-amber-50 text-amber-900'
                : darkBoard
                  ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            Teacher Move
            <kbd className="font-mono-num text-[10px] opacity-75 ml-0.5">T</kbd>
          </button>

          <button
            type="button"
            onClick={() => setDarkBoard((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
              darkBoard
                ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {darkBoard ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            {darkBoard ? 'Light Board' : 'Dark Board'}
          </button>

          <button
            type="button"
            onClick={() => onExit(false, str.id)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <X className="w-3.5 h-3.5" />
            Exit Projection
          </button>
        </div>
      </header>

      {/* Main Projector Stage */}
      <div className="flex-1 overflow-y-auto px-6 md:px-10 py-7 flex items-center">
        {displayMode === 'whole' ? (
          /* WHOLE STRING ON SCREEN: One complete string projected cleanly */
          <div className="w-full max-w-6xl mx-auto space-y-6 my-auto">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p
                  className={`text-xs font-semibold mb-1 ${
                    darkBoard ? 'text-teal-300' : 'text-teal-700'
                  }`}
                >
                  String {clampedIdx + 1} of {totalStrings} · {meta?.label}
                </p>
                <h1 className="font-serif-display text-2xl md:text-4xl font-bold leading-tight [text-wrap:balance]">
                  {str.title}
                </h1>
              </div>
              <p
                className={`text-xs font-medium ${
                  darkBoard ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                Click any problem card to reveal its answer, or switch to Accumulate to pace step-by-step.
              </p>
            </div>

            <div
              className={`grid gap-4 md:gap-5 ${
                totalProblems >= 4 ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1 max-w-3xl'
              }`}
            >
              {str.problems.map((p, idx) => {
                const isAnswerVisible = revealedSteps[idx] ?? revealAnswer;
                return (
                  <div
                    key={idx}
                    onClick={() => toggleProblemAnswer(idx)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggleProblemAnswer(idx);
                      }
                    }}
                    className={`rounded-2xl border p-5 md:p-6 transition-all duration-150 cursor-pointer text-left flex flex-col justify-between gap-4 ${
                      darkBoard
                        ? 'border-slate-800 bg-slate-900 hover:border-teal-500/70'
                        : 'border-slate-200 bg-white hover:border-teal-600/70 shadow-xs'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                      <div className="flex items-start gap-3.5 flex-1 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-full font-mono-num text-sm font-bold grid place-items-center shrink-0 mt-0.5 ${
                            darkBoard
                              ? 'bg-teal-500/20 text-teal-300'
                              : 'bg-teal-50 text-teal-800 border border-teal-200'
                          }`}
                        >
                          {idx + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          {p.prompt && (
                            <p
                              className={`text-sm md:text-base mb-2 leading-snug ${
                                darkBoard ? 'text-slate-300' : 'text-slate-600'
                              }`}
                            >
                              <RichMathText text={p.prompt} />
                            </p>
                          )}
                          <div className="present-math-grid overflow-x-auto py-0.5">
                            <MathDisplay expr={p.expr} />
                          </div>
                        </div>
                      </div>

                      {p.diagram && (
                        <div
                          className={`w-full sm:w-44 shrink-0 rounded-xl border p-2 ${
                            darkBoard
                              ? 'border-slate-800 bg-slate-950/60'
                              : 'border-slate-200/80 bg-slate-50/70'
                          }`}
                        >
                          <GeometryDiagram spec={p.diagram} />
                        </div>
                      )}
                    </div>

                    {isAnswerVisible && (
                      <div
                        className={`pt-3 border-t flex flex-wrap items-baseline justify-between gap-2 text-sm md:text-base font-semibold ${
                          darkBoard
                            ? 'border-slate-800 text-teal-200'
                            : 'border-slate-100 text-teal-900'
                        }`}
                      >
                        <span>
                          → <RichMathText text={p.answer} />
                        </span>
                        {p.strategy && (
                          <span
                            className={`text-xs font-normal ${
                              darkBoard ? 'text-slate-400' : 'text-slate-600'
                            }`}
                          >
                            <RichMathText text={p.strategy} />
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* STEP-BY-STEP BOARD (Accumulate or One-by-One) */
          <div
            className={`w-full max-w-6xl mx-auto grid gap-8 items-center my-auto ${
              hasDiagram ? 'grid-cols-1 lg:grid-cols-[1.2fr_1fr]' : 'grid-cols-1 max-w-3xl'
            }`}
          >
            {/* Board Problem List */}
            <div className="space-y-4">
              {visibleIndices.map((idx) => {
                const p = str.problems[idx];
                const isCurrent = idx === clampedStep;
                const showAns = idx < clampedStep || (isCurrent && revealAnswer);

                return (
                  <div
                    key={idx}
                    onClick={() => {
                      setStep(idx);
                      setRevealAnswer(false);
                    }}
                    className={`rounded-2xl border-2 px-6 py-5 transition-all duration-150 cursor-pointer ${
                      isCurrent
                        ? darkBoard
                          ? 'border-teal-400 bg-slate-900 shadow-lg'
                          : 'border-teal-600 bg-white shadow-md'
                        : darkBoard
                          ? 'border-slate-800 bg-slate-900/60 opacity-65 hover:opacity-90'
                          : 'border-slate-200/80 bg-white/75 opacity-65 hover:opacity-90'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className={`w-9 h-9 rounded-full font-mono-num text-sm font-bold grid place-items-center shrink-0 mt-1 ${
                          darkBoard
                            ? 'bg-teal-500/20 text-teal-300'
                            : 'bg-teal-50 text-teal-800 border border-teal-200'
                        }`}
                      >
                        {idx + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        {p.prompt && (
                          <p
                            className={`mb-2 leading-snug ${
                              isCurrent ? 'text-base md:text-lg' : 'text-sm md:text-base'
                            } ${darkBoard ? 'text-slate-300' : 'text-slate-600'}`}
                          >
                            <RichMathText text={p.prompt} />
                          </p>
                        )}
                        <div
                          className={`overflow-x-auto ${
                            isCurrent ? 'present-math-current' : 'present-math-prev'
                          }`}
                        >
                          <MathDisplay expr={p.expr} />
                        </div>
                        {showAns && (
                          <div
                            className={`mt-3 inline-block px-3.5 py-1.5 rounded-lg text-base md:text-lg font-semibold ${
                              darkBoard
                                ? 'bg-teal-500/20 text-teal-200'
                                : 'bg-teal-50 text-teal-900 border border-teal-200'
                            }`}
                          >
                            → <RichMathText text={p.answer} />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Diagram Stage */}
            {hasDiagram && currentProblem && (
              <div
                className={`rounded-2xl border p-6 md:p-8 flex items-center justify-center ${
                  darkBoard ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white'
                }`}
              >
                <div className="w-full max-w-md">
                  <GeometryDiagram spec={currentProblem.diagram} />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Teacher Move Cue Banner */}
      {showCue && (
        <div
          className={`px-6 py-3.5 border-t text-sm leading-relaxed ${
            darkBoard
              ? 'bg-amber-950/60 border-amber-800/60 text-amber-100'
              : 'bg-amber-50 border-amber-200 text-amber-950'
          }`}
        >
          <div className="max-w-6xl mx-auto">
            {displayMode === 'whole' ? (
              <>
                <strong>Big Idea &amp; Closure:</strong> {str.bigIdea}
                {str.closureQuestion && (
                  <span className="opacity-90">
                    {' '}
                    · <em>Exit Prompt: “{str.closureQuestion}”</em>
                  </span>
                )}
              </>
            ) : (
              currentProblem && (
                <>
                  <strong>Teacher Move (Problem {clampedStep + 1}):</strong>{' '}
                  <RichMathText
                    text={
                      currentProblem.teacherMove ||
                      'Invite students to connect this step to the previous problem.'
                    }
                  />
                  {currentProblem.strategy && (
                    <span className="opacity-85">
                      {' '}
                      · <em>Strategy: <RichMathText text={currentProblem.strategy} /></em>
                    </span>
                  )}
                </>
              )
            )}
          </div>
        </div>
      )}

      {/* Footer Navigation: Problem Stepping + String-to-String Next Button */}
      <footer
        className={`px-5 md:px-6 py-3.5 border-t flex flex-wrap items-center justify-between gap-4 ${
          darkBoard ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white'
        }`}
      >
        {/* Left: Step Controls (in Step-by-Step modes) OR Big Idea (in Whole String mode) */}
        {displayMode === 'whole' ? (
          <p
            className={`text-xs md:text-sm truncate max-w-xl ${
              darkBoard ? 'text-slate-400' : 'text-slate-600'
            }`}
          >
            <strong className={darkBoard ? 'text-slate-200' : 'text-slate-900'}>Big Idea:</strong>{' '}
            {str.bigIdea}
          </p>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={clampedStep === 0}
              onClick={() => goStep(-1)}
              className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg border text-xs font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap ${
                darkBoard
                  ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
              Prev Problem
            </button>
            <span
              className={`font-mono-num text-xs font-semibold px-2 ${
                darkBoard ? 'text-slate-300' : 'text-slate-600'
              }`}
            >
              Problem {clampedStep + 1} / {totalProblems}
            </span>
            <button
              type="button"
              disabled={clampedStep >= totalProblems - 1}
              onClick={() => goStep(1)}
              className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg border text-xs font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap ${
                darkBoard
                  ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              Next Problem
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Right: Move to Previous / Next String */}
        <div className="flex items-center gap-2.5 shrink-0">
          {nextStr && (
            <span
              className={`hidden xl:inline text-xs truncate max-w-[220px] ${
                darkBoard ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              Up next: {nextStr.title}
            </span>
          )}

          <button
            type="button"
            disabled={!hasPrevString}
            onClick={() => goString(-1)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border text-sm font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap ${
              darkBoard
                ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            Previous String
          </button>

          <button
            type="button"
            onClick={() => goString(1)}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800 transition-colors whitespace-nowrap"
          >
            {hasNextString ? (
              <>
                Next String <ArrowRight className="w-4 h-4" />
              </>
            ) : (
              <>
                Finish Projection <Check className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </footer>
    </div>
  );
};
