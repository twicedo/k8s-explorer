import { Search, RotateCcw, CheckCircle2 } from 'lucide-react';
import { useMemo } from 'react';
import { useAppStore, type SidebarTab } from '../store/useAppStore';
import { useProgressStore } from '../store/useProgressStore';
import { CATEGORY_LABELS, CATEGORY_ORDER } from '../types';
import { catBg, catColor } from '../lib/categories';
import { conceptMatchesSearch, concepts } from '../lib/graph';
import { cn } from '../lib/cn';
import { Roadmap } from './Roadmap';

const tabs: Array<{ id: SidebarTab; label: string }> = [
  { id: 'concepts', label: 'Concepts' },
  { id: 'roadmap', label: 'Roadmap' },
];

function ConceptList() {
  const search = useAppStore((s) => s.search);
  const setSearch = useAppStore((s) => s.setSearch);
  const activeCategories = useAppStore((s) => s.activeCategories);
  const toggleCategory = useAppStore((s) => s.toggleCategory);
  const clearCategoryFilters = useAppStore((s) => s.clearCategoryFilters);
  const selectedId = useAppStore((s) => s.selectedId);
  const selectAndFocus = useAppStore((s) => s.selectAndFocus);
  const visited = useProgressStore((s) => s.visited);

  const visitedSet = useMemo(() => new Set(visited), [visited]);

  const groups = useMemo(() => {
    return CATEGORY_ORDER.map((category) => ({
      category,
      items: concepts.filter(
        (c) =>
          c.category === category &&
          activeCategories.includes(category) &&
          conceptMatchesSearch(c, search)
      ),
    })).filter((g) => g.items.length > 0);
  }, [activeCategories, search]);

  return (
    <>
      <div className="border-b border-line p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search concepts..."
            className="w-full rounded-md border border-line bg-overlay py-2 pl-8 pr-3 text-sm text-fg placeholder:text-fg-subtle focus:border-accent focus:outline-none"
          />
        </div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {CATEGORY_ORDER.map((category) => {
            const active = activeCategories.includes(category);
            const color = catColor(category);
            return (
              <button
                key={category}
                onClick={() => toggleCategory(category)}
                className={cn(
                  'flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium transition-opacity',
                  active ? 'opacity-100' : 'opacity-40'
                )}
                style={{ borderColor: color, background: active ? catBg(category) : 'transparent' }}
                title={`${active ? 'Hide' : 'Show'} ${CATEGORY_LABELS[category]}`}
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />
                {CATEGORY_LABELS[category]}
              </button>
            );
          })}
          {activeCategories.length < CATEGORY_ORDER.length && (
            <button
              onClick={clearCategoryFilters}
              className="flex items-center gap-1 rounded-full border border-line px-2 py-0.5 text-[11px] text-fg-muted hover:text-fg"
              title="Show all categories"
            >
              <RotateCcw className="h-3 w-3" />
              All
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {groups.length === 0 && (
          <p className="px-2 py-6 text-center text-sm text-fg-subtle">No concepts found</p>
        )}
        {groups.map(({ category, items }) => (
          <div key={category} className="mb-3">
            <div className="px-2 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-wider text-fg-subtle">
              {CATEGORY_LABELS[category]}
            </div>
            {items.map((concept) => {
              const selected = concept.id === selectedId;
              const color = catColor(concept.category);
              return (
                <button
                  key={concept.id}
                  onClick={() => selectAndFocus(concept.id)}
                  className={cn(
                    'flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left transition-colors',
                    selected ? 'bg-overlay' : 'hover:bg-overlay/60'
                  )}
                  style={selected ? { boxShadow: `inset 2px 0 0 ${color}` } : undefined}
                >
                  <span className="text-sm">{concept.icon}</span>
                  <span className="flex-1 truncate text-sm text-fg">{concept.label}</span>
                  {visitedSet.has(concept.id) && (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </>
  );
}

export function Sidebar() {
  const sidebarTab = useAppStore((s) => s.sidebarTab);
  const setSidebarTab = useAppStore((s) => s.setSidebarTab);

  return (
    <aside className="hidden w-80 shrink-0 flex-col border-r border-line bg-raised md:flex">
      <div className="flex gap-1 border-b border-line p-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSidebarTab(tab.id)}
            className={cn(
              'flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
              sidebarTab === tab.id ? 'bg-overlay text-fg' : 'text-fg-muted hover:text-fg'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {sidebarTab === 'concepts' ? <ConceptList /> : <Roadmap />}
    </aside>
  );
}
