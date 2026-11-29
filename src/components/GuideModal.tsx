import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface GuideModalProps {
  open: boolean;
  onClose: () => void;
}

export const GuideModal: React.FC<GuideModalProps> = ({ open, onClose }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-earth-900/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-modal-title"
    >
      <div className="bg-paper border border-earth-200 rounded-2xl max-w-2xl w-full max-h-[88vh] overflow-y-auto p-6 md:p-7 shadow-2xl">
        <div className="flex items-center justify-between gap-4 pb-4 mb-5 border-b border-earth-100">
          <h2 id="guide-modal-title" className="font-serif-display text-2xl font-bold text-earth-900">
            How to Facilitate a Math Problem String
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close facilitation guide"
            className="w-9 h-9 rounded-lg border border-earth-200 grid place-items-center text-earth-500 hover:text-earth-900 hover:bg-earth-50 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-earth-600 leading-relaxed mb-5">
          A <strong className="text-earth-900">problem string</strong> is a purposeful sequence of
          related problems designed to help students construct mathematical relationships—rather
          than mimicking a procedure demonstrated at the start of class.
        </p>

        <div className="space-y-3 mb-6">
          <div className="rounded-xl bg-fern-50/55 border border-fern-200/70 p-4 text-sm">
            <div className="font-semibold text-fern-900 mb-1">
              1. One Problem at a Time (Keep Previous Work Visible)
            </div>
            <p className="text-earth-700 leading-relaxed">
              Present Problem 1 and leave it visible on the board. When Problem 2 appears, ask:{' '}
              <em>“How can Problem 1 help you solve this without starting over?”</em> Use{' '}
              <strong>Accumulate Mode</strong> in Present Mode to mirror a live whiteboard.
            </p>
          </div>

          <div className="rounded-xl bg-ochre-50/60 border border-ochre-200/70 p-4 text-sm">
            <div className="font-semibold text-ochre-900 mb-1">
              2. Wait Time &amp; Mental Reasoning First
            </div>
            <p className="text-earth-700 leading-relaxed">
              Allow 20–40 seconds of silent think time. These strings rely on friendly decimals
              (0.5, 0.75, 0.6, 0.8) and anchor angles (30°, 37°, 45°, 53°) so students focus on
              proportional algebra rather than calculator keystrokes.
            </p>
          </div>

          <div className="rounded-xl bg-earth-50 border border-earth-200 p-4 text-sm">
            <div className="font-semibold text-earth-900 mb-1">
              3. Model Student Thinking Visually
            </div>
            <p className="text-earth-700 leading-relaxed">
              Represent student strategies with ratio tables, scaling arrows (×2, ÷2), or
              side-by-side triangles. Name the strategies explicitly (e.g., scaling between
              triangles vs. constant ratio within a triangle).
            </p>
          </div>

          <div className="rounded-xl bg-earth-50 border border-earth-200 p-4 text-sm">
            <div className="font-semibold text-earth-900 mb-1">
              4. Bridge to Generalisation
            </div>
            <p className="text-earth-700 leading-relaxed">
              The closing problem in each string introduces a variable (such as <em>w</em> or{' '}
              <em>2x + 4</em>) or a conceptual check to anchor the algebraic structure before
              independent practice.
            </p>
          </div>
        </div>

        {/* Suggested 7-Day Classroom Sequence */}
        <div className="pt-5 border-t border-earth-100">
          <h3 className="font-serif-display text-base font-bold text-earth-900 mb-3">
            Suggested 7-Day Classroom Sequence
          </h3>
          <ol className="space-y-2 text-sm text-earth-600 list-decimal pl-5 marker:font-semibold marker:text-fern-700">
            <li>
              <strong className="text-earth-900">Before introducing similarity:</strong> Run{' '}
              <em>Live Ratio Explorer</em> for 3 minutes, locking 37° and dragging scale factor{' '}
              <em>k</em> while asking which numbers change and which stay constant.
            </li>
            <li>
              <strong className="text-earth-900">Days 1–2 (Algebra Prep):</strong> Use{' '}
              <em>Scaling Proportions &amp; Decimal Ratios</em> and{' '}
              <em>Conquering Unknowns in the Denominator</em> as 10-minute warm-ups in Accumulate
              Mode.
            </li>
            <li>
              <strong className="text-earth-900">Days 3–4 (Similar Triangles):</strong> Transition
              into <em>Nested Right Triangles &amp; Constant Slope</em> and{' '}
              <em>Rotated Similar Triangles &amp; Algebraic Sides</em>.
            </li>
            <li>
              <strong className="text-earth-900">Days 5–7 (Trig Ratios):</strong> Complete{' '}
              <em>Discovering Tangent</em>, <em>Sine &amp; Cosine: The Half-Equilateral Anchor</em>,
              and <em>Choosing the Ratio &amp; Solving Algebraically (53° String)</em> before
              introducing scientific calculators.
            </li>
          </ol>
        </div>

        <div className="mt-6 pt-4 border-t border-earth-100 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-fern-700 text-white text-sm font-semibold hover:bg-fern-800 transition-colors"
          >
            Ready to Teach
          </button>
        </div>
      </div>
    </div>
  );
};
