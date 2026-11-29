import React from 'react';
import { ArrowRight, Bookmark, Presentation, Search, SlidersHorizontal } from 'lucide-react';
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
      className="group bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-4 transition-all duration-150 hover:border-teal-600/60 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 cursor-pointer text-left"
    >
      {/* Top unboxed metadata + bookmark */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-xs font-medium text-slate-500">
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
              ? 'text-amber-700 bg-amber-50 hover:bg-amber-100'
              : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
          }`}
        >
          <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
        </button>
      </div>

      {/* Title & Big Idea */}
      <div>
        <h3 className="font-serif-display text-xl font-bold text-slate-900 leading-snug group-hover:text-teal-800 transition-colors">
          {str.title}
        </h3>
        <p className="mt-1.5 text-sm text-slate-600 leading-relaxed line-clamp-3">
          {str.bigIdea}
        </p>
      </div>

      {/* Hairline-separated Math Preview (no nested heavy box clutter) */}
      <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-4">
        <div className="flex flex-col gap-2 min-w-0 flex-1">
          {previewProbs.map((p, idx) => (
            <div key={idx} className="flex items-baseline gap-2 text-sm text-slate-800 truncate">
              <span className="font-mono-num text-xs font-semibold text-slate-400 shrink-0">
                {idx + 1}.
              </span>
              <MathDisplay expr={p.expr} className="text-[0.95rem] text-slate-900" />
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
      <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <span className="truncate">
          {str.noCalc ? 'No-calculator mental maths' : 'Calculator optional'}
          {str.standards.length > 0 ? ` · ${str.standards[0]}` : ''}
        </span>
        <span className="inline-flex items-center gap-1 font-semibold text-teal-700 shrink-0 whitespace-nowrap group-hover:translate-x-0.5 transition-transform">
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
  onLaunchProjection: () => void;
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
  onLaunchProjection,
}) => {
  return (
    <div className="space-y-8">
      {/* Hero + 4-Stage Learning Progression */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-7 border-b border-slate-100">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-teal-700 mb-2">
              Ontario Mathematics Curriculum · Grade 9 MTH1W &amp; Grade 10 MPM2D
            </p>
            <h1 className="font-serif-display text-3xl md:text-[2.25rem] font-bold text-slate-900 leading-tight [text-wrap:balance]">
              Problem Strings That Bridge Algebra to Trigonometry
            </h1>
            <p className="mt-3 text-[15px] text-slate-600 leading-relaxed max-w-[65ch]">
              Carefully sequenced 10–15 minute warm-up routines that develop proportional algebra
              fluency, connect it directly to similar triangles, and make sine, cosine, and tangent
              intuitive before students reach for a calculator.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              disabled={strings.length === 0}
              onClick={onLaunchProjection}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800 disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
            >
              <Presentation className="w-4 h-4" />
              Projection Mode
            </button>
            <button
              type="button"
              onClick={onLaunchExplorer}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-800 hover:bg-slate-50 hover:border-teal-600 hover:text-teal-800 transition-colors whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="w-4 h-4 text-teal-700" />
              Ratio Explorer
              <ArrowRight className="w-4 h-4" />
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
                className={`text-left p-4 rounded-xl border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                  isActive
                    ? 'border-teal-600 bg-teal-50/70'
                    : 'border-slate-200 bg-slate-50/60 hover:border-slate-300 hover:bg-white'
                }`}
              >
                <div className="text-xs font-semibold text-slate-500">
                  <span className={isActive ? 'text-teal-700' : stage.accentText}>
                    {stage.stageNum}
                  </span>{' '}
                  · {stage.stageTag}
                </div>
                <div className="mt-1 font-semibold text-sm text-slate-900">
                  {stage.shortLabel}
                </div>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">{stage.description}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Search & Segmented Filter Toolbar */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search strings (e.g. denominator, nested, tangent, 30°, slope)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg"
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
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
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
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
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
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
            }`}
          >
            No-Calculator Only
          </button>
        </div>
      </section>

      {/* Problem Strings Grid */}
      {strings.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-2xl py-16 px-6 text-center">
          <h3 className="font-serif-display text-xl font-bold text-slate-900">
            No problem strings match that filter
          </h3>
          <p className="mt-1.5 text-sm text-slate-600">
            Try clearing your search query or selecting another stage in the progression.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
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
