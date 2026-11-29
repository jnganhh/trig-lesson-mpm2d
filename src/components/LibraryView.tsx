import React from 'react';
import { ArrowRight, Bookmark, Search, SlidersHorizontal } from 'lucide-react';
import { CategoryId, ProblemString } from '../types';
import { getCategoryMeta, STAGE_PROGRESSION } from '../data/problemStrings';
import { MathDisplay } from './MathDisplay';
import { GeometryDiagram } from './GeometryDiagram';

interface StringCardProps {
  str: ProblemString;
  isSaved: boolean;
  onOpen: (id: string) => void;
  onToggleBookmark: (id: string) => void;
}

export const StringCard: React.FC<StringCardProps> = ({
  str,
  isSaved,
  onOpen,
  onToggleBookmark,
}) => {
  const meta = getCategoryMeta(str.category);
  const previewProbs = str.problems.slice(0, 3);
  const firstDiag = str.problems.find((p) => p.diagram)?.diagram;

  return (
    <article
      onClick={() => onOpen(str.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(str.id);
        }
      }}
      tabIndex={0}
      role="button"
      className="group bg-paper border border-earth-200 rounded-xl p-5 flex flex-col gap-4 transition-all duration-150 hover:border-fern-600/60 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fern-600 cursor-pointer text-left"
    >
      {/* Top unboxed metadata + bookmark */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-xs font-medium text-earth-500">
          <span className={`font-semibold ${meta.accentText}`}>{meta.label}</span>
          <span aria-hidden="true">·</span>
          <span>{str.problems.length} problems</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-num">{str.duration}</span>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleBookmark(str.id);
          }}
          aria-label={isSaved ? 'Remove from My Plan' : 'Save to My Plan'}
          title={isSaved ? 'Remove from My Plan' : 'Save to My Plan'}
          className={`w-9 h-9 -mt-1 -mr-1 rounded-lg grid place-items-center transition-colors shrink-0 ${
            isSaved
              ? 'text-ochre-700 bg-ochre-50 hover:bg-ochre-100'
              : 'text-earth-400 hover:text-earth-700 hover:bg-earth-100'
          }`}
        >
          <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
        </button>
      </div>

      {/* Title & Big Idea */}
      <div>
        <h3 className="font-serif-display text-xl font-bold text-earth-900 leading-snug group-hover:text-fern-800 transition-colors">
          {str.title}
        </h3>
        <p className="mt-1.5 text-sm text-earth-600 leading-relaxed line-clamp-3">
          {str.bigIdea}
        </p>
      </div>

      {/* Hairline-separated Math Preview (no nested heavy box clutter) */}
      <div className="pt-3.5 border-t border-earth-100 flex items-center justify-between gap-4">
        <div className="flex flex-col gap-2 min-w-0 flex-1">
          {previewProbs.map((p, idx) => (
            <div key={idx} className="flex items-baseline gap-2 text-sm text-earth-800 truncate">
              <span className="font-mono-num text-xs font-semibold text-earth-400 shrink-0">
                {idx + 1}.
              </span>
              <MathDisplay expr={p.expr} className="text-[0.95rem] text-earth-900" />
            </div>
          ))}
        </div>
        {firstDiag && (
          <div className="w-24 shrink-0 opacity-90">
            <GeometryDiagram spec={firstDiag} />
          </div>
        )}
      </div>

      {/* Bottom meta row */}
      <div className="mt-auto pt-3 border-t border-earth-100 flex items-center justify-between text-xs text-earth-500">
        <span className="truncate">
          {str.noCalc ? 'No-calculator mental maths' : 'Calculator optional'}
          {str.standards.length > 0 ? ` · ${str.standards[0]}` : ''}
        </span>
        <span className="inline-flex items-center gap-1 font-semibold text-fern-700 shrink-0 whitespace-nowrap group-hover:translate-x-0.5 transition-transform">
          Open <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </article>
  );
};

interface LibraryViewProps {
  strings: ProblemString[];
  savedIds: string[];
  activeCategory: CategoryId | 'all';
  onlyNoCalc: boolean;
  searchQuery: string;
  onSelectCategory: (cat: CategoryId | 'all') => void;
  onToggleNoCalc: () => void;
  onSearchChange: (q: string) => void;
  onResetFilters: () => void;
  onOpenString: (id: string) => void;
  onToggleBookmark: (id: string) => void;
  onLaunchExplorer: () => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  strings,
  savedIds,
  activeCategory,
  onlyNoCalc,
  searchQuery,
  onSelectCategory,
  onToggleNoCalc,
  onSearchChange,
  onResetFilters,
  onOpenString,
  onToggleBookmark,
  onLaunchExplorer,
}) => {
  return (
    <div className="space-y-8">
      {/* Hero + 4-Stage Learning Progression */}
      <section className="bg-linear-to-br from-fern-100 via-fern-50 to-paper border border-fern-200 rounded-2xl p-6 md:p-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-7 border-b border-earth-100">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-fern-700 mb-2">
              Ontario Mathematics Curriculum · Grade 9 MTH1W &amp; Grade 10 MPM2D
            </p>
            <h1 className="font-serif-display text-3xl md:text-[2.25rem] font-bold text-earth-900 leading-tight [text-wrap:balance]">
              Problem Strings That Bridge Algebra to Trigonometry
            </h1>
            <p className="mt-3 text-[15px] text-earth-600 leading-relaxed max-w-[65ch]">
              Carefully sequenced 10–15 minute warm-up routines that develop proportional algebra
              fluency, connect it directly to similar triangles, and make sine, cosine, and tangent
              intuitive before students reach for a calculator.
            </p>
          </div>
          <div className="shrink-0">
            <button
              type="button"
              onClick={onLaunchExplorer}
              className="inline-flex items-center gap-2 px-3 sm:px-5 py-2.5 rounded-lg border border-earth-300 bg-paper text-sm font-semibold text-earth-800 hover:bg-earth-50 hover:border-fern-600 hover:text-fern-800 transition-colors text-left"
            >
              <SlidersHorizontal className="w-4 h-4 shrink-0 text-fern-700" />
              Launch Triangle Scaler Demo
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>

        {/* 4-Stage Learning Progression Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-6">
          {STAGE_PROGRESSION.map((stage) => {
            const isActive = activeCategory === stage.id;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => onSelectCategory(isActive ? 'all' : stage.id)}
                className={`text-left p-4 rounded-xl border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fern-600 ${
                  isActive
                    ? 'border-fern-600 bg-fern-50/70'
                    : 'border-earth-200 bg-earth-50/60 hover:border-earth-300 hover:bg-paper'
                }`}
              >
                <div className="text-xs font-semibold text-earth-500">
                  <span className={isActive ? 'text-fern-700' : stage.accentText}>
                    {stage.stageNum}
                  </span>{' '}
                  · {stage.stageTag}
                </div>
                <div className="mt-1 font-semibold text-sm text-earth-900">
                  {stage.shortLabel}
                </div>
                <p className="mt-1 text-xs text-earth-600 leading-relaxed">{stage.description}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Search & Segmented Filter Toolbar */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-earth-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search strings (e.g. denominator, nested, tangent, 30°, slope)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-earth-300 bg-paper text-sm text-earth-900 placeholder:text-earth-400 focus:outline-none focus:border-fern-600 focus:ring-2 focus:ring-fern-600/15"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-earth-200/70 rounded-lg"
            role="tablist"
            aria-label="Filter problem strings by stage"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'all'}
              onClick={() => onSelectCategory('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeCategory === 'all'
                  ? 'bg-paper text-earth-900 shadow-xs'
                  : 'text-earth-600 hover:text-earth-900'
              }`}
            >
              All Strings
            </button>
            {STAGE_PROGRESSION.map((st) => (
              <button
                key={st.id}
                type="button"
                role="tab"
                aria-selected={activeCategory === st.id}
                onClick={() => onSelectCategory(st.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  activeCategory === st.id
                    ? 'bg-paper text-earth-900 shadow-xs'
                    : 'text-earth-600 hover:text-earth-900'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onToggleNoCalc}
            aria-pressed={onlyNoCalc}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              onlyNoCalc
                ? 'bg-earth-900 text-white border-earth-900'
                : 'bg-paper text-earth-700 border-earth-300 hover:border-earth-400'
            }`}
          >
            No-Calculator Only
          </button>
        </div>
      </section>

      {/* Problem Strings Grid */}
      {strings.length === 0 ? (
        <div className="bg-paper border border-dashed border-earth-300 rounded-2xl py-16 px-6 text-center">
          <h3 className="font-serif-display text-xl font-bold text-earth-900">
            No problem strings match that filter
          </h3>
          <p className="mt-1.5 text-sm text-earth-600">
            Try clearing your search query or selecting another stage in the progression.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 px-4 py-2 rounded-lg border border-earth-300 bg-paper text-sm font-semibold text-earth-800 hover:bg-earth-50 transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {strings.map((str) => (
            <StringCard
              key={str.id}
              str={str}
              isSaved={savedIds.includes(str.id)}
              onOpen={onOpenString}
              onToggleBookmark={onToggleBookmark}
            />
          ))}
        </section>
      )}
    </div>
  );
};
