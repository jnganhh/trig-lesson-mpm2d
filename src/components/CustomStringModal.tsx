import React, { useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { CategoryId, ProblemStep, ProblemString } from '../types';
import { MathDisplay } from './MathDisplay';

interface DraftStep {
  id: number;
  prompt: string;
  expr: string;
  answer: string;
  teacherMove: string;
  angle: string;
  opp: string;
  adj: string;
  hyp: string;
}

interface CustomStringModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (newString: ProblemString) => void;
}

const INITIAL_STEPS: DraftStep[] = [
  {
    id: 1,
    prompt: 'Solve mentally:',
    expr: 'frac(1,2) = frac(x,10)',
    answer: 'x = 5',
    teacherMove: 'Start accessible to anchor the 0.5 ratio.',
    angle: '',
    opp: '',
    adj: '',
    hyp: '',
  },
  {
    id: 2,
    prompt: 'Use #1 to solve:',
    expr: '0.5 = frac(x,22)',
    answer: 'x = 11',
    teacherMove: 'Connect 1/2 directly to the decimal 0.5.',
    angle: '',
    opp: '',
    adj: '',
    hyp: '',
  },
];

export const CustomStringModal: React.FC<CustomStringModalProps> = ({
  open,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<CategoryId>('algebra');
  const [bigIdea, setBigIdea] = useState('');
  const [duration, setDuration] = useState('10–12 min');
  const [standards, setStandards] = useState('MPM2D A2.1, MTH1W C1.5');
  const [steps, setSteps] = useState<DraftStep[]>(INITIAL_STEPS);

  useEffect(() => {
    if (!open) return;
    setTitle('');
    setCategory('algebra');
    setBigIdea('');
    setDuration('10–12 min');
    setStandards('MPM2D A2.1, MTH1W C1.5');
    setSteps(INITIAL_STEPS.map((s, idx) => ({ ...s, id: Date.now() + idx })));

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const updateStep = (id: number, field: keyof DraftStep, value: string) => {
    setSteps((prev) => prev.map((s) => (s.id === id ? { ...s, [field]: value } : s)));
  };

  const addStep = () => {
    setSteps((prev) => [
      ...prev,
      {
        id: Date.now(),
        prompt: '',
        expr: '',
        answer: '',
        teacherMove: '',
        angle: '',
        opp: '',
        adj: '',
        hyp: '',
      },
    ]);
  };

  const removeStep = (id: number) => {
    setSteps((prev) => (prev.length > 1 ? prev.filter((s) => s.id !== id) : prev));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const problems: ProblemStep[] = steps
      .filter((s) => s.expr.trim().length > 0)
      .map((s) => {
        const hasDiag =
          s.angle.trim() || s.opp.trim() || s.adj.trim() || s.hyp.trim();
        return {
          prompt: s.prompt.trim(),
          expr: s.expr.trim(),
          answer: s.answer.trim(),
          teacherMove: s.teacherMove.trim(),
          diagram: hasDiag
            ? {
                type: 'rightTriangle',
                angle: s.angle.trim() || undefined,
                opp: s.opp.trim() || undefined,
                adj: s.adj.trim() || undefined,
                hyp: s.hyp.trim() || undefined,
                visualRatio: 0.78,
              }
            : null,
        };
      });

    if (!title.trim() || !bigIdea.trim() || problems.length === 0) return;

    const newStr: ProblemString = {
      id: `custom-${Date.now()}`,
      title: title.trim(),
      category,
      bigIdea: bigIdea.trim(),
      duration: duration.trim() || '10–12 min',
      noCalc: true,
      gradeLevel: 'Custom Classroom String',
      standards: standards
        .split(',')
        .map((st) => st.trim())
        .filter(Boolean),
      isCustom: true,
      problems,
    };

    onSave(newStr);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-earth-900/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-modal-title"
    >
      <div className="bg-paper border border-earth-200 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-7 shadow-2xl">
        <div className="flex items-center justify-between gap-4 pb-4 mb-5 border-b border-earth-100">
          <h2
            id="custom-modal-title"
            className="font-serif-display text-2xl font-bold text-earth-900"
          >
            Create Your Own Problem String
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close builder"
            className="w-9 h-9 rounded-lg border border-earth-200 grid place-items-center text-earth-500 hover:text-earth-900 hover:bg-earth-50 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="csTitle" className="block text-xs font-semibold text-earth-700 mb-1.5">
                String Title
              </label>
              <input
                id="csTitle"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Solving Cosine Ratios Mentally"
                className="w-full px-3.5 py-2 rounded-lg border border-earth-300 text-sm text-earth-900 focus:outline-none focus:border-fern-600 focus:ring-2 focus:ring-fern-600/15"
              />
            </div>

            <div>
              <label
                htmlFor="csCategory"
                className="block text-xs font-semibold text-earth-700 mb-1.5"
              >
                Unit Stage
              </label>
              <select
                id="csCategory"
                value={category}
                onChange={(e) => setCategory(e.target.value as CategoryId)}
                className="w-full px-3.5 py-2 rounded-lg border border-earth-300 text-sm text-earth-900 bg-paper focus:outline-none focus:border-fern-600 focus:ring-2 focus:ring-fern-600/15"
              >
                <option value="algebra">Stage 1 · Algebra Foundations</option>
                <option value="similar">Stage 2 · Similar Triangles</option>
                <option value="trig">Stage 3 · Trig Ratios</option>
                <option value="solving">Stage 4 · Solving &amp; Extensions</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="csBigIdea" className="block text-xs font-semibold text-earth-700 mb-1.5">
              Big Mathematical Idea
            </label>
            <input
              id="csBigIdea"
              type="text"
              required
              value={bigIdea}
              onChange={(e) => setBigIdea(e.target.value)}
              placeholder="What mathematical relationship should students discover by the final problem?"
              className="w-full px-3.5 py-2 rounded-lg border border-earth-300 text-sm text-earth-900 focus:outline-none focus:border-fern-600 focus:ring-2 focus:ring-fern-600/15"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="csDuration"
                className="block text-xs font-semibold text-earth-700 mb-1.5"
              >
                Estimated Time
              </label>
              <input
                id="csDuration"
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg border border-earth-300 text-sm text-earth-900 focus:outline-none focus:border-fern-600"
              />
            </div>

            <div>
              <label
                htmlFor="csStandards"
                className="block text-xs font-semibold text-earth-700 mb-1.5"
              >
                Curriculum Expectations (comma-separated)
              </label>
              <input
                id="csStandards"
                type="text"
                value={standards}
                onChange={(e) => setStandards(e.target.value)}
                placeholder="MPM2D A2.1, MTH1W C1.5"
                className="w-full px-3.5 py-2 rounded-lg border border-earth-300 text-sm text-earth-900 focus:outline-none focus:border-fern-600"
              />
            </div>
          </div>

          {/* Problem Steps */}
          <div className="pt-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
              <span className="text-sm font-semibold text-earth-900">Problem Sequence</span>
              <span className="text-xs text-earth-500">
                Shorthand tip: use <code className="font-mono-num text-fern-800">frac(3,4)</code>,{' '}
                <code className="font-mono-num text-fern-800">deg</code>, or standard LaTeX
              </span>
            </div>

            <div className="space-y-3.5">
              {steps.map((step, idx) => (
                <div
                  key={step.id}
                  className="bg-earth-50 border border-earth-200 rounded-xl p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-fern-800">Problem #{idx + 1}</span>
                    {steps.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeStep(step.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-clay-700 hover:text-clay-900"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={step.prompt}
                      onChange={(e) => updateStep(step.id, 'prompt', e.target.value)}
                      placeholder="Prompt (e.g., Solve for x:)"
                      className="px-3 py-2 rounded-lg border border-earth-300 bg-paper text-sm text-earth-900 focus:outline-none focus:border-fern-600"
                    />
                    <input
                      type="text"
                      required
                      value={step.expr}
                      onChange={(e) => updateStep(step.id, 'expr', e.target.value)}
                      placeholder="Math expression (e.g., frac(3,4) = frac(x,12))"
                      className="px-3 py-2 rounded-lg border border-earth-300 bg-paper text-sm text-earth-900 focus:outline-none focus:border-fern-600"
                    />
                  </div>

                  {step.expr.trim() && (
                    <div className="px-3 py-2 rounded-lg bg-paper border border-earth-200 text-sm text-earth-800 flex items-center gap-2">
                      <span className="text-xs font-medium text-earth-400">Preview:</span>
                      <MathDisplay expr={step.expr} />
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={step.answer}
                      onChange={(e) => updateStep(step.id, 'answer', e.target.value)}
                      placeholder="Target answer (e.g., x = 9)"
                      className="px-3 py-2 rounded-lg border border-earth-300 bg-paper text-sm text-earth-900 focus:outline-none focus:border-fern-600"
                    />
                    <input
                      type="text"
                      value={step.teacherMove}
                      onChange={(e) => updateStep(step.id, 'teacherMove', e.target.value)}
                      placeholder="Teacher move or discussion question"
                      className="px-3 py-2 rounded-lg border border-earth-300 bg-paper text-sm text-earth-900 focus:outline-none focus:border-fern-600"
                    />
                  </div>

                  {/* Optional Right Triangle Diagram Inputs */}
                  <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-earth-500">
                    <span className="font-medium">Optional Right Triangle:</span>
                    <input
                      type="text"
                      value={step.angle}
                      onChange={(e) => updateStep(step.id, 'angle', e.target.value)}
                      placeholder="Angle (30°)"
                      className="w-24 px-2.5 py-1.5 rounded-md border border-earth-300 bg-paper text-xs text-earth-900"
                    />
                    <input
                      type="text"
                      value={step.opp}
                      onChange={(e) => updateStep(step.id, 'opp', e.target.value)}
                      placeholder="Opp (x)"
                      className="w-24 px-2.5 py-1.5 rounded-md border border-earth-300 bg-paper text-xs text-earth-900"
                    />
                    <input
                      type="text"
                      value={step.adj}
                      onChange={(e) => updateStep(step.id, 'adj', e.target.value)}
                      placeholder="Adj (8 cm)"
                      className="w-24 px-2.5 py-1.5 rounded-md border border-earth-300 bg-paper text-xs text-earth-900"
                    />
                    <input
                      type="text"
                      value={step.hyp}
                      onChange={(e) => updateStep(step.id, 'hyp', e.target.value)}
                      placeholder="Hyp (10 cm)"
                      className="w-24 px-2.5 py-1.5 rounded-md border border-earth-300 bg-paper text-xs text-earth-900"
                    />
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addStep}
              className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-earth-300 bg-paper text-xs font-semibold text-earth-700 hover:bg-earth-50 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Another Problem
            </button>
          </div>

          <div className="pt-4 border-t border-earth-100 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-earth-300 bg-paper text-sm font-semibold text-earth-700 hover:bg-earth-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-fern-700 text-white text-sm font-semibold hover:bg-fern-800 transition-colors"
            >
              Save String to Library
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
