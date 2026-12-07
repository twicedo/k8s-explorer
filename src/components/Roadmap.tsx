import { useMemo } from 'react';
import { CheckCircle2, Circle, Clock, RotateCcw, Target } from 'lucide-react';
import progressionsData from '../data/progressions.json';
import { useAppStore } from '../store/useAppStore';
import { useProgressStore } from '../store/useProgressStore';
import type { Phase } from '../types';
import { conceptById } from '../lib/graph';
import { cn } from '../lib/cn';

const phases = progressionsData.phases as Phase[];

function PhaseCard({ phase }: { phase: Phase }) {
  const selectAndFocus = useAppStore((s) => s.selectAndFocus);
  const completedPhases = useProgressStore((s) => s.completedPhases);
  const togglePhase = useProgressStore((s) => s.togglePhase);
  const visited = useProgressStore((s) => s.visited);

  const completed = completedPhases.includes(phase.id);
  const visitedSet = useMemo(() => new Set(visited), [visited]);
  const visitedCount = phase.concepts.filter((id) => visitedSet.has(id)).length;

  return (
    <div
      className={cn(
        'rounded-lg border p-3 transition-colors',
        completed ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-line bg-overlay/50'
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            className={cn(
              'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
              completed ? 'bg-emerald-500 text-white' : 'bg-overlay text-fg-muted'
            )}
          >
            {phase.number}
          </span>
          <div>
            <h3 className="text-sm font-semibold leading-tight text-fg">{phase.title}</h3>
            <p className="mt-0.5 flex items-center gap-1 text-[11px] text-fg-subtle">
              <Clock className="h-3 w-3" />
              ~{phase.estimatedMinutes} min · {visitedCount}/{phase.concepts.length} concepts
            </p>
          </div>
        </div>
        <button
          onClick={() => togglePhase(phase.id)}
          className="shrink-0 text-fg-subtle transition-colors hover:text-emerald-500"
          title={completed ? 'Mark as incomplete' : 'Mark phase as complete'}
        >
          {completed ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
          ) : (
            <Circle className="h-5 w-5" />
          )}
        </button>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-fg-muted">{phase.description}</p>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {phase.concepts.map((id) => {
          const concept = conceptById.get(id);
          if (!concept) return null;
          const isVisited = visitedSet.has(id);
          return (
            <button
              key={id}
              onClick={() => selectAndFocus(id)}
              className={cn(
                'rounded-full border px-2 py-0.5 text-[11px] transition-colors',
                isVisited
                  ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  : 'border-line text-fg-muted hover:border-line-strong hover:text-fg'
              )}
            >
              {concept.icon} {concept.label}
            </button>
          );
        })}
      </div>

      <div className="mt-2.5 border-t border-line pt-2">
        <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-fg-subtle">
          <Target className="h-3 w-3" /> Objectives
        </p>
        <ul className="mt-1 space-y-0.5">
          {phase.objectives.map((objective) => (
            <li key={objective} className="text-xs leading-relaxed text-fg-muted">
              • {objective}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function Roadmap() {
  const completedPhases = useProgressStore((s) => s.completedPhases);
  const resetProgress = useProgressStore((s) => s.resetProgress);

  return (
    <div className="flex-1 overflow-y-auto p-3">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-xs text-fg-muted">
          {completedPhases.length}/{phases.length} phases completed
        </p>
        <button
          onClick={resetProgress}
          className="flex items-center gap-1 text-[11px] text-fg-subtle transition-colors hover:text-fg"
          title="Reset all progress"
        >
          <RotateCcw className="h-3 w-3" /> Reset
        </button>
      </div>
      <div className="space-y-2.5">
        {phases.map((phase) => (
          <PhaseCard key={phase.id} phase={phase} />
        ))}
      </div>
    </div>
  );
}
