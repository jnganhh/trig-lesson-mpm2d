import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Layers,
  MessageSquare,
  Moon,
  RefreshCw,
  Sun,
  X,
} from 'lucide-react';
import { ProblemString } from '../types';
import { MathDisplay, RichMathText } from './MathDisplay';
import { GeometryDiagram } from './GeometryDiagram';

interface PresentModeProps {
  str: ProblemString;
  onExit: (completed?: boolean) => void;
  onRegenerate?: () => void;
}

export const PresentMode: React.FC<PresentModeProps> = ({ str, onExit, onRegenerate }) => {
  const [step, setStep] = useState(0);
  const [accumulate, setAccumulate] = useState(true);
  const [revealAnswer, setRevealAnswer] = useState(false);
  const [showCue, setShowCue] = useState(false);
  const [darkBoard, setDarkBoard] = useState(false);

  const total = str.problems.length;
  const currentProblem = str.problems[step];

  const goStep = (delta: number) => {
    const next = step + delta;
    if (next < 0) return;
    if (next >= total) {
      onExit(true);
      return;
    }
    setStep(next);
    setRevealAnswer(false);
  };

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag && ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;

      if (e.key === 'Escape') {
        onExit(false);
      } else if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        setStep((prev) => {
          if (prev + 1 >= total) {
            onExit(true);
            return prev;
          }
          setRevealAnswer(false);
          return prev + 1;
        });
      } else if (e.key === 'ArrowLeft') {
        setStep((prev) => {
          if (prev <= 0) return 0;
          setRevealAnswer(false);
          return prev - 1;
        });
      } else if (e.key.toLowerCase() === 'a') {
        setRevealAnswer((v) => !v);
      } else if (e.key.toLowerCase() === 't') {
        setShowCue((v) => !v);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onExit, total]);

  const visibleIndices = accumulate
    ? Array.from({ length: step + 1 }, (_, i) => i)
    : [step];

  const hasDiagram = Boolean(currentProblem?.diagram);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Presenting ${str.title}`}
      className={`fixed inset-0 z-50 flex flex-col transition-colors duration-150 ${
        darkBoard
          ? 'present-dark bg-slate-950 text-slate-100'
          : 'bg-slate-50 text-slate-900'
      }`}
    >
      {/* Top Projector Bar */}
      <header
        className={`px-6 py-3.5 border-b flex flex-wrap items-center justify-between gap-4 ${
          darkBoard ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <h2 className="font-serif-display text-lg font-bold truncate">{str.title}</h2>
          <span
            className={`font-mono-num text-xs font-semibold whitespace-nowrap ${
              darkBoard ? 'text-teal-300' : 'text-teal-700'
            }`}
          >
            · Problem {step + 1} of {total}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!str.isCustom && onRegenerate && (
            <button
              type="button"
              onClick={() => {
                onRegenerate();
                setStep(0);
                setRevealAnswer(false);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
                darkBoard
                  ? 'border-teal-500/50 bg-teal-900/40 text-teal-200 hover:bg-teal-900/70'
                  : 'border-teal-600/40 bg-teal-50 text-teal-900 hover:bg-teal-100'
              }`}
              title="Generate fresh numbers for a new round"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              New Numbers
            </button>
          )}

          <button
            type="button"
            onClick={() => setAccumulate((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
              darkBoard
                ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            {accumulate ? 'Mode: Accumulate' : 'Mode: One-by-One'}
          </button>

          <button
            type="button"
            onClick={() => setRevealAnswer((v) => !v)}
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
            {revealAnswer ? 'Hide Answer' : 'Reveal Answer'}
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
            onClick={() => onExit(false)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800 transition-colors whitespace-nowrap"
          >
            <X className="w-3.5 h-3.5" />
            Exit
          </button>
        </div>
      </header>

      {/* Main Projector Stage */}
      <div className="flex-1 overflow-y-auto px-6 md:px-10 py-8 flex items-center">
        <div
          className={`w-full max-w-6xl mx-auto grid gap-8 items-center ${
            hasDiagram ? 'grid-cols-1 lg:grid-cols-[1.2fr_1fr]' : 'grid-cols-1 max-w-3xl'
          }`}
        >
          {/* Board Problem List */}
          <div className="space-y-4">
            {visibleIndices.map((idx) => {
              const p = str.problems[idx];
              const isCurrent = idx === step;
              const showAns = idx < step || (isCurrent && revealAnswer);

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
          {hasDiagram && (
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
      </div>

      {/* Teacher Move Cue Banner */}
      {showCue && currentProblem && (
        <div
          className={`px-6 py-3.5 border-t text-sm leading-relaxed ${
            darkBoard
              ? 'bg-amber-950/60 border-amber-800/60 text-amber-100'
              : 'bg-amber-50 border-amber-200 text-amber-950'
          }`}
        >
          <div className="max-w-6xl mx-auto">
            <strong>Teacher Move (Problem {step + 1}):</strong>{' '}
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
          </div>
        </div>
      )}

      {/* Footer Navigation */}
      <footer
        className={`px-6 py-3.5 border-t flex flex-wrap items-center justify-between gap-4 ${
          darkBoard ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white'
        }`}
      >
        <p
          className={`text-xs md:text-sm truncate max-w-2xl ${
            darkBoard ? 'text-slate-400' : 'text-slate-600'
          }`}
        >
          <strong className={darkBoard ? 'text-slate-200' : 'text-slate-900'}>Big Idea:</strong>{' '}
          {str.bigIdea}
        </p>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => goStep(-1)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border text-sm font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap ${
              darkBoard
                ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            Previous
          </button>

          <button
            type="button"
            onClick={() => goStep(1)}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800 transition-colors whitespace-nowrap"
          >
            {step === total - 1 ? (
              <>
                Finish String <Check className="w-4 h-4" />
              </>
            ) : (
              <>
                Next Problem <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </footer>
    </div>
  );
};
