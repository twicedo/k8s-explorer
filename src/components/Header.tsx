import { Moon, Ship, Sun } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useProgressStore } from '../store/useProgressStore';
import { concepts } from '../lib/graph';

export function Header() {
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const visited = useProgressStore((s) => s.visited);

  const percent = Math.round((visited.length / concepts.length) * 100);

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-line bg-raised px-4">
      <div className="flex items-center gap-2.5">
        <Ship className="h-5 w-5 text-accent" />
        <h1 className="text-sm font-semibold tracking-wide text-fg">K8s Explorer</h1>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 sm:flex">
          <div className="h-1.5 w-32 overflow-hidden rounded-full bg-overlay">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all"
              style={{ width: `${percent}%` }}
            />
          </div>
          <span className="text-xs text-fg-muted">
            {visited.length}/{concepts.length} learned
          </span>
        </div>
        <button
          onClick={toggleTheme}
          className="rounded-md border border-line p-2 text-fg-muted transition-colors hover:bg-overlay hover:text-fg"
          title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>
    </header>
  );
}
