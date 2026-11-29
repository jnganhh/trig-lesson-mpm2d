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
          ? 'present-dark bg-earth-950 text-earth-100'
          : 'bg-earth-50 text-earth-900'
      }`}
    >
      {/* Top Projector Bar */}
      <header
        className={`px-6 py-3.5 border-b flex flex-wrap items-center justify-between gap-4 ${
          darkBoard ? 'border-earth-800 bg-earth-900' : 'border-earth-200 bg-paper'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <h2 className="font-serif-display text-lg font-bold truncate">{str.title}</h2>
          <span
            className={`font-mono-num text-xs font-semibold whitespace-nowrap ${
              darkBoard ? 'text-fern-300' : 'text-fern-700'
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
                  ? 'border-fern-500/50 bg-fern-900/40 text-fern-200 hover:bg-fern-900/70'
                  : 'border-fern-600/40 bg-fern-50 text-fern-900 hover:bg-fern-100'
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
                ? 'border-earth-700 bg-earth-800 text-earth-200 hover:bg-earth-700'
                : 'border-earth-300 bg-paper text-earth-700 hover:bg-earth-50'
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
                  ? 'border-fern-500 bg-fern-900/50 text-fern-200'
                  : 'border-fern-600 bg-fern-50 text-fern-800'
                : darkBoard
                  ? 'border-earth-700 bg-earth-800 text-earth-200 hover:bg-earth-700'
                  : 'border-earth-300 bg-paper text-earth-700 hover:bg-earth-50'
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
                  ? 'border-ochre-500/70 bg-ochre-900/40 text-ochre-200'
                  : 'border-ochre-400 bg-ochre-50 text-ochre-900'
                : darkBoard
                  ? 'border-earth-700 bg-earth-800 text-earth-200 hover:bg-earth-700'
                  : 'border-earth-300 bg-paper text-earth-700 hover:bg-earth-50'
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
                ? 'border-earth-700 bg-earth-800 text-earth-200 hover:bg-earth-700'
                : 'border-earth-300 bg-paper text-earth-700 hover:bg-earth-50'
            }`}
          >
            {darkBoard ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            {darkBoard ? 'Light Board' : 'Dark Board'}
          </button>

          <button
            type="button"
            onClick={() => onExit(false)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-fern-700 text-white text-xs font-semibold hover:bg-fern-800 transition-colors whitespace-nowrap"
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
                        ? 'border-fern-400 bg-earth-900 shadow-lg'
                        : 'border-fern-600 bg-paper shadow-md'
                      : darkBoard
                        ? 'border-earth-800 bg-earth-900/60 opacity-65 hover:opacity-90'
                        : 'border-earth-200/80 bg-paper/75 opacity-65 hover:opacity-90'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-9 h-9 rounded-full font-mono-num text-sm font-bold grid place-items-center shrink-0 mt-1 ${
                        darkBoard
                          ? 'bg-fern-500/20 text-fern-300'
                          : 'bg-fern-50 text-fern-800 border border-fern-200'
                      }`}
                    >
                      {idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      {p.prompt && (
                        <p
                          className={`mb-2 leading-snug ${
                            isCurrent ? 'text-base md:text-lg' : 'text-sm md:text-base'
                          } ${darkBoard ? 'text-earth-300' : 'text-earth-600'}`}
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
                              ? 'bg-fern-500/20 text-fern-200'
                              : 'bg-fern-50 text-fern-900 border border-fern-200'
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
                darkBoard ? 'border-earth-800 bg-earth-900' : 'border-earth-200 bg-paper'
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
              ? 'bg-ochre-950/60 border-ochre-800/60 text-ochre-100'
              : 'bg-ochre-50 border-ochre-200 text-ochre-950'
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
          darkBoard ? 'border-earth-800 bg-earth-900' : 'border-earth-200 bg-paper'
        }`}
      >
        <p
          className={`text-xs md:text-sm truncate max-w-2xl ${
            darkBoard ? 'text-earth-400' : 'text-earth-600'
          }`}
        >
          <strong className={darkBoard ? 'text-earth-200' : 'text-earth-900'}>Big Idea:</strong>{' '}
          {str.bigIdea}
        </p>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => goStep(-1)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border text-sm font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap ${
              darkBoard
                ? 'border-earth-700 bg-earth-800 text-earth-200 hover:bg-earth-700'
                : 'border-earth-300 bg-paper text-earth-700 hover:bg-earth-50'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            Previous
          </button>

          <button
            type="button"
            onClick={() => goStep(1)}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-fern-700 text-white text-sm font-semibold hover:bg-fern-800 transition-colors whitespace-nowrap"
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
