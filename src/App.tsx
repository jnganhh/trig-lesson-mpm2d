/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Plus } from 'lucide-react';
import { CategoryId, ProblemString, ViewName } from './types';
import { DEFAULT_STRINGS } from './data/problemStrings';
import { generateStringVariant } from './utils/stringGenerator';
import { LibraryView, StringCard } from './components/LibraryView';
import { DetailView } from './components/DetailView';
import { RatioExplorerView } from './components/RatioExplorerView';
import { PracticeView } from './components/PracticeView';
import { PresentMode } from './components/PresentMode';
import { GuideModal } from './components/GuideModal';
import { CustomStringModal } from './components/CustomStringModal';
import { toPlainMath } from './components/MathDisplay';

const STORAGE_SAVED = 'ratiostrings_saved_v2';
const STORAGE_CUSTOM = 'ratiostrings_custom_v2';

function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [view, setView] = useState<ViewName>('library');
  const [activeCategory, setActiveCategory] = useState<CategoryId | 'all'>('all');
  const [onlyNoCalc, setOnlyNoCalc] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeStringId, setActiveStringId] = useState<string | null>(null);

  const [showAnswers, setShowAnswers] = useState(true);
  const [showMoves, setShowMoves] = useState(true);

  const [savedIds, setSavedIds] = useState<string[]>(() => loadStorage<string[]>(STORAGE_SAVED, []));
  const [customStrings, setCustomStrings] = useState<ProblemString[]>(() =>
    loadStorage<ProblemString[]>(STORAGE_CUSTOM, [])
  );
  // Holds dynamically regenerated variants of built-in strings keyed by string ID
  const [generatedVariants, setGeneratedVariants] = useState<Record<string, ProblemString>>({});

  const [presentOpen, setPresentOpen] = useState(false);
  const [presentingOverride, setPresentingOverride] = useState<ProblemString | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const [customOpen, setCustomOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = window.setTimeout(() => setToastMsg(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMsg]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SAVED, JSON.stringify(savedIds));
    } catch {
      // Ignore quota errors
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CUSTOM, JSON.stringify(customStrings));
    } catch {
      // Ignore quota errors
    }
  }, [customStrings]);

  const allStrings = useMemo(() => {
    const resolvedDefaults = DEFAULT_STRINGS.map((base) => generatedVariants[base.id] ?? base);
    return [...customStrings, ...resolvedDefaults];
  }, [customStrings, generatedVariants]);

  const filteredStrings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allStrings.filter((s) => {
      if (activeCategory !== 'all' && s.category !== activeCategory) return false;
      if (onlyNoCalc && !s.noCalc) return false;
      if (q) {
        const haystack = [
          s.title,
          s.bigIdea,
          s.algebraFocus || '',
          s.gradeLevel || '',
          ...s.standards,
          ...s.problems.map((p) => `${p.prompt || ''} ${toPlainMath(p.expr)} ${p.answer}`),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [allStrings, activeCategory, onlyNoCalc, searchQuery]);

  const savedStrings = useMemo(
    () => allStrings.filter((s) => savedIds.includes(s.id)),
    [allStrings, savedIds]
  );

  const activeString = useMemo(
    () => allStrings.find((s) => s.id === activeStringId) ?? null,
    [allStrings, activeStringId]
  );

  const nextString = useMemo(() => {
    if (!activeString?.nextId) return null;
    return allStrings.find((s) => s.id === activeString.nextId) ?? null;
  }, [allStrings, activeString]);

  const navigateTo = (nextView: ViewName, stringId?: string) => {
    if (stringId) setActiveStringId(stringId);
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleBookmark = (id: string) => {
    setSavedIds((prev) => {
      if (prev.includes(id)) {
        showToast('Removed from My Plan');
        return prev.filter((item) => item !== id);
      }
      showToast('Saved to My Plan');
      return [...prev, id];
    });
  };

  const handleGenerateVariant = useCallback(
    (stringId: string) => {
      const base = DEFAULT_STRINGS.find((s) => s.id === stringId);
      if (!base) return;
      setGeneratedVariants((prev) => {
        const currentNum = prev[stringId]?.variantNumber ?? 0;
        const fresh = generateStringVariant(base, currentNum);
        return { ...prev, [stringId]: fresh };
      });
      showToast('Generated a fresh set of numbers for this string');
    },
    [showToast]
  );

  const handleResetVariant = useCallback(
    (stringId: string) => {
      setGeneratedVariants((prev) => {
        const next = { ...prev };
        delete next[stringId];
        return next;
      });
      showToast('Restored original problem string');
    },
    [showToast]
  );

  const handleSaveCustomString = (newStr: ProblemString) => {
    setCustomStrings((prev) => [newStr, ...prev]);
    setCustomOpen(false);
    showToast('Custom problem string saved to library');
    navigateTo('detail', newStr.id);
  };

  const handleDeleteCustomString = (id: string) => {
    setCustomStrings((prev) => prev.filter((c) => c.id !== id));
    setSavedIds((prev) => prev.filter((savedId) => savedId !== id));
    showToast('Custom problem string deleted');
    navigateTo('library');
  };

  const navLinkClass = (isActive: boolean) =>
    `text-sm font-medium pb-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
      isActive
        ? 'text-fern-800 border-fern-700'
        : 'text-earth-600 border-transparent hover:text-earth-900 hover:border-earth-300'
    }`;

  return (
    <div className="min-h-screen bg-earth-50 text-earth-900 flex flex-col">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-paper/95 backdrop-blur-md border-b border-earth-200 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigateTo('library')}
            className="font-serif-display text-xl font-bold tracking-tight text-earth-900 hover:text-fern-800 transition-colors whitespace-nowrap shrink-0"
          >
            RatioStrings
          </button>

          {/* Zone 2: 5 Clean Single-Line Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 overflow-x-auto"
          >
            <button
              type="button"
              onClick={() => navigateTo('library')}
              className={navLinkClass(view === 'library' || view === 'detail')}
            >
              Library
            </button>
            <button
              type="button"
              onClick={() => navigateTo('explorer')}
              className={navLinkClass(view === 'explorer')}
            >
              Ratio Explorer
            </button>
            <button
              type="button"
              onClick={() => navigateTo('practice')}
              className={navLinkClass(view === 'practice')}
            >
              Practice Lab
            </button>
            <button
              type="button"
              onClick={() => navigateTo('saved')}
              className={navLinkClass(view === 'saved')}
            >
              My Plan ({savedIds.length})
            </button>
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className={navLinkClass(guideOpen)}
            >
              Guide
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setCustomOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-fern-700 text-white text-sm font-semibold hover:bg-fern-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              Create String
            </button>
          </div>
        </div>

        {/* Compact Mobile Navigation Row */}
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-earth-100 px-4 py-2 flex items-center justify-between gap-3 overflow-x-auto"
        >
          <button
            type="button"
            onClick={() => navigateTo('library')}
            className={`text-xs font-semibold whitespace-nowrap ${
              view === 'library' || view === 'detail' ? 'text-fern-700' : 'text-earth-600'
            }`}
          >
            Library
          </button>
          <button
            type="button"
            onClick={() => navigateTo('explorer')}
            className={`text-xs font-semibold whitespace-nowrap ${
              view === 'explorer' ? 'text-fern-700' : 'text-earth-600'
            }`}
          >
            Explorer
          </button>
          <button
            type="button"
            onClick={() => navigateTo('practice')}
            className={`text-xs font-semibold whitespace-nowrap ${
              view === 'practice' ? 'text-fern-700' : 'text-earth-600'
            }`}
          >
            Practice
          </button>
          <button
            type="button"
            onClick={() => navigateTo('saved')}
            className={`text-xs font-semibold whitespace-nowrap ${
              view === 'saved' ? 'text-fern-700' : 'text-earth-600'
            }`}
          >
            My Plan ({savedIds.length})
          </button>
          <button
            type="button"
            onClick={() => setGuideOpen(true)}
            className="text-xs font-semibold text-earth-600 whitespace-nowrap"
          >
            Guide
          </button>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-7 md:py-9 print-only-full">
        {view === 'library' && (
          <LibraryView
            strings={filteredStrings}
            savedIds={savedIds}
            activeCategory={activeCategory}
            onlyNoCalc={onlyNoCalc}
            searchQuery={searchQuery}
            onSelectCategory={setActiveCategory}
            onToggleNoCalc={() => setOnlyNoCalc((v) => !v)}
            onSearchChange={setSearchQuery}
            onResetFilters={() => {
              setActiveCategory('all');
              setOnlyNoCalc(false);
              setSearchQuery('');
            }}
            onOpenString={(id) => navigateTo('detail', id)}
            onToggleBookmark={toggleBookmark}
            onLaunchExplorer={() => navigateTo('explorer')}
          />
        )}

        {view === 'detail' && activeString && (
          <DetailView
            str={activeString}
            nextString={nextString}
            isSaved={savedIds.includes(activeString.id)}
            showAnswers={showAnswers}
            showMoves={showMoves}
            onToggleAnswers={setShowAnswers}
            onToggleMoves={setShowMoves}
            onBack={() => navigateTo('library')}
            onPresent={() => {
              setPresentingOverride(null);
              setPresentOpen(true);
            }}
            onPresentCustomSet={(tempStr) => {
              setPresentingOverride(tempStr);
              setPresentOpen(true);
            }}
            onSaveGeneratedString={handleSaveCustomString}
            onToggleBookmark={() => toggleBookmark(activeString.id)}
            onOpenNext={(id) => navigateTo('detail', id)}
            onGenerateNew={
              !activeString.isCustom
                ? () => handleGenerateVariant(activeString.id)
                : undefined
            }
            onResetOriginal={
              activeString.variantNumber
                ? () => handleResetVariant(activeString.id)
                : undefined
            }
            onDeleteCustom={
              activeString.isCustom
                ? () => handleDeleteCustomString(activeString.id)
                : undefined
            }
            onNotify={showToast}
          />
        )}

        {view === 'explorer' && (
          <RatioExplorerView onBack={() => navigateTo('library')} />
        )}

        {view === 'practice' && <PracticeView onNotify={showToast} />}

        {view === 'saved' && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="font-serif-display text-3xl font-bold text-earth-900">
                  My Saved Problem Strings
                </h1>
                <p className="mt-1.5 text-sm text-earth-600">
                  Bookmark strings from the library to organise your upcoming similarity and
                  trigonometry unit.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigateTo('library')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-earth-300 bg-paper text-sm font-semibold text-earth-700 hover:bg-earth-50 transition-colors whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4" />
                Browse Full Library
              </button>
            </div>

            {savedStrings.length === 0 ? (
              <div className="bg-paper border border-dashed border-earth-300 rounded-2xl py-16 px-6 text-center">
                <h2 className="font-serif-display text-xl font-bold text-earth-900">
                  Your lesson plan is empty
                </h2>
                <p className="mt-1.5 text-sm text-earth-600">
                  Click the bookmark icon on any problem string to save it here for quick classroom
                  access.
                </p>
                <button
                  type="button"
                  onClick={() => navigateTo('library')}
                  className="mt-5 px-5 py-2.5 rounded-lg bg-fern-700 text-white text-sm font-semibold hover:bg-fern-800 transition-colors"
                >
                  Explore Problem Strings
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {savedStrings.map((str) => (
                  <StringCard
                    key={str.id}
                    str={str}
                    isSaved={true}
                    onOpen={(id) => navigateTo('detail', id)}
                    onToggleBookmark={toggleBookmark}
                  />
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-earth-200 bg-paper no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-wrap items-center justify-between gap-3 text-xs text-earth-500">
          <span>
            RatioStrings · Algebra → Similar Triangles → Primary Trigonometric Ratios
          </span>
          <span>Aligned with Ontario Mathematics (MTH1W &amp; MPM2D) · Saved locally in browser</span>
        </div>
      </footer>

      {/* Classroom Present Mode Overlay */}
      {presentOpen && (presentingOverride || activeString) && (
        <PresentMode
          str={presentingOverride || activeString!}
          onRegenerate={
            !presentingOverride && activeString && !activeString.isCustom
              ? () => handleGenerateVariant(activeString.id)
              : undefined
          }
          onExit={(completed) => {
            setPresentOpen(false);
            setPresentingOverride(null);
            if (completed) {
              showToast('Problem string complete!');
            }
          }}
        />
      )}

      {/* Facilitation Guide Modal */}
      <GuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />

      {/* Custom String Builder Modal */}
      <CustomStringModal
        open={customOpen}
        onClose={() => setCustomOpen(false)}
        onSave={handleSaveCustomString}
      />

      {/* Toast Notification */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 bg-earth-900 text-white px-4 py-2.5 rounded-xl text-sm font-medium shadow-lg no-print"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
