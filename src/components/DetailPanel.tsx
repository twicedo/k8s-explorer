import { CheckCircle2, Circle, Star, X } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useProgressStore } from '../store/useProgressStore';
import { CATEGORY_LABELS } from '../types';
import { catBg, catColor, humanizeEdgeType } from '../lib/categories';
import { conceptById, conceptEdges, prerequisiteIdsOf } from '../lib/graph';
import { cn } from '../lib/cn';

function RelatedConcept({ id, relation }: { id: string; relation?: string }) {
  const concept = conceptById.get(id);
  const selectAndFocus = useAppStore((s) => s.selectAndFocus);
  if (!concept) return null;
  const color = catColor(concept.category);

  return (
    <button
      onClick={() => selectAndFocus(id)}
      className="flex w-full items-center gap-2 rounded-md border border-line px-2 py-1.5 text-left transition-colors hover:bg-overlay"
    >
      <span className="text-sm">{concept.icon}</span>
      <span className="flex-1 truncate text-sm text-fg">{concept.label}</span>
      {relation && (
        <span className="shrink-0 text-[11px] text-fg-subtle">{relation}</span>
      )}
      <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: color }} />
    </button>
  );
}

export function DetailPanel() {
  const selectedId = useAppStore((s) => s.selectedId);
  const selectConcept = useAppStore((s) => s.selectConcept);
  const visited = useProgressStore((s) => s.visited);
  const bookmarks = useProgressStore((s) => s.bookmarks);
  const toggleVisited = useProgressStore((s) => s.toggleVisited);
  const toggleBookmark = useProgressStore((s) => s.toggleBookmark);

  const concept = selectedId ? conceptById.get(selectedId) : null;
  if (!concept) return null;

  const color = catColor(concept.category);
  const isVisited = visited.includes(concept.id);
  const isBookmarked = bookmarks.includes(concept.id);
  const prerequisites = prerequisiteIdsOf(concept.id);
  const related = conceptEdges
    .filter((e) => e.from === concept.id || e.to === concept.id)
    .map((e) => ({
      id: e.from === concept.id ? e.to : e.from,
      relation: `${e.from === concept.id ? '→' : '←'} ${humanizeEdgeType(e.type)}`,
    }));

  return (
    <aside className="hidden w-96 shrink-0 flex-col overflow-y-auto border-l border-line bg-raised lg:flex">
      <div className="sticky top-0 z-10 border-b border-line bg-raised p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <span
              className="flex h-10 w-10 items-center justify-center rounded-lg text-xl"
              style={{ background: catBg(concept.category) }}
            >
              {concept.icon}
            </span>
            <div>
              <h2 className="text-base font-semibold leading-tight text-fg">{concept.label}</h2>
              <span
                className="mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                style={{ background: catBg(concept.category), color }}
              >
                {CATEGORY_LABELS[concept.category]}
              </span>
            </div>
          </div>
          <button
            onClick={() => selectConcept(null)}
            className="rounded-md p-1 text-fg-subtle transition-colors hover:bg-overlay hover:text-fg"
            title="Close panel (Esc)"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="space-y-5 p-4">
        <p className="text-sm leading-relaxed text-fg-muted">{concept.description}</p>

        <div className="rounded-lg border border-line p-3" style={{ background: catBg(concept.category) }}>
          <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color }}>
            Visual metaphor
          </p>
          <p className="mt-1 text-sm leading-relaxed text-fg-muted">{concept.visualMetaphor}</p>
        </div>

        {prerequisites.length > 0 && (
          <section>
            <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-fg-subtle">
              Builds on
            </h3>
            <div className="space-y-1.5">
              {prerequisites.map((id) => (
                <RelatedConcept key={id} id={id} />
              ))}
            </div>
          </section>
        )}

        {related.length > 0 && (
          <section>
            <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-fg-subtle">
              Related concepts
            </h3>
            <div className="space-y-1.5">
              {related.map(({ id, relation }) => (
                <RelatedConcept key={`${id}-${relation}`} id={id} relation={relation} />
              ))}
            </div>
          </section>
        )}
      </div>

      <div className="sticky bottom-0 mt-auto flex gap-2 border-t border-line bg-raised p-4">
        <button
          onClick={() => toggleVisited(concept.id)}
          className={cn(
            'flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors',
            isVisited
              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
              : 'bg-accent text-white hover:opacity-90'
          )}
        >
          {isVisited ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
          {isVisited ? 'Learned' : 'Mark as learned'}
        </button>
        <button
          onClick={() => toggleBookmark(concept.id)}
          className={cn(
            'rounded-md border px-3 py-2 transition-colors',
            isBookmarked
              ? 'border-amber-500/50 bg-amber-500/10 text-amber-500'
              : 'border-line text-fg-muted hover:text-fg'
          )}
          title={isBookmarked ? 'Remove bookmark' : 'Bookmark concept'}
        >
          <Star className={cn('h-4 w-4', isBookmarked && 'fill-current')} />
        </button>
      </div>
    </aside>
  );
}
