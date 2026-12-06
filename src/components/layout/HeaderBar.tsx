import { memo, useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, Search, Github, HelpCircle, Zap, BookOpen, GitBranch, Circle, Layers, ChevronDown, CheckCircle } from 'lucide-react';
import { useUIStore } from '../../store/useUIStore';
import { useGraphStore } from '../../store/useGraphStore';
import { useLayout } from './AppLayout';
import { SearchBar } from '../ui/SearchBar';
import { CommandPalette } from '../ui/CommandPalette';
import { Tile, TileAction } from '../ui/TileContent';
import { cn } from '../../utils/helpers';
import { useReducedMotion } from '../../hooks/useReducedMotion';

const layouts = [
  { id: 'force' as const, label: 'Force', icon: GitBranch, description: 'Organic cluster topology' },
  { id: 'hierarchical' as const, label: 'Hierarchical', icon: BookOpen, description: 'Top-down dependency flow' },
  { id: 'radial' as const, label: 'Radial', icon: Circle, description: 'Center-out by depth' },
  { id: 'category' as const, label: 'Category', icon: Layers, description: 'Grouped by type' },
  { id: 'learning-path' as const, label: 'Learning', icon: Zap, description: 'Phase-based progression' },
] as const;

export const HeaderBar = memo(function HeaderBar() {
  const { commandPaletteOpen, setCommandPaletteOpen } = useUIStore();
  const { layout, setLayout } = useGraphStore();
  const { sidebarOpen, toggleSidebar } = useLayout();
  const [layoutOpen, setLayoutOpen] = useState(false);
  const layoutRef = useRef<HTMLDivElement>(null);
  const currentLayout = layouts.find(l => l.id === layout) || layouts[0];
  const reduced = useReducedMotion();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (layoutRef.current && !layoutRef.current.contains(e.target as Node)) {
        setLayoutOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <motion.header
      className="fixed top-0 left-0 right-0 z-[var(--z-header)]"
      initial={{ y: -60 }}
      animate={{ y: 0 }}
      transition={reduced ? { duration: 0 } : { duration: 400, ease: [0.19, 1, 0.22, 1] }}
    >
      <Tile
        variant="elevated"
        padding="md"
        radius="none"
        className="border-b border-border-subtle"
        style={{ height: 'var(--header-height)' }}
      >
        <div className="flex items-center justify-between gap-4 h-full">
          <div className="flex items-center gap-3">
            <TileAction
              variant="ghost"
              size="sm"
              icon={<Menu className="w-5 h-5" />}
              onClick={toggleSidebar}
              aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
              className="lg:hidden"
            />

            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'var(--color-accent-blue)/15' }}>
              <Zap className="w-5 h-5" style={{ color: 'var(--color-accent-blue)' }} />
            </div>
            <span className="text-h1 font-semibold text-fg-primary hidden sm:block">K8s Explorer</span>
          </div>

          <div className="flex-1 max-w-2xl hidden md:block">
            <SearchBar />
          </div>

          <div className="flex items-center gap-2">
            <div className="relative" ref={layoutRef}>
              <TileAction
                variant="secondary"
                size="sm"
                icon={<currentLayout.icon className="w-4 h-4" />}
                iconRight={<ChevronDown className={cn('w-4 h-4 transition-transform', layoutOpen && 'rotate-180')} />}
                onClick={() => setLayoutOpen(!layoutOpen)}
                aria-label="Select layout"
                aria-expanded={layoutOpen}
                className="hidden sm:flex"
              >
                <span className="font-medium">{currentLayout.label}</span>
              </TileAction>

              <AnimatePresence>
                {layoutOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.98 }}
                    transition={reduced ? { duration: 0 } : { duration: 120 }}
                    className="dropdown absolute right-0 top-full mt-1.5 w-56"
                    role="listbox"
                  >
                    {layouts.map(l => (
                      <button
                        key={l.id}
                        onClick={() => { setLayout(l.id); setLayoutOpen(false); }}
                        className={cn(
                          'dropdown-item w-full justify-start gap-3',
                          layout === l.id && 'bg-accent-blue/10 text-accent-blue'
                        )}
                        role="option"
                        aria-selected={layout === l.id}
                      >
                        <l.icon className="w-4 h-4 flex-shrink-0" />
                        <div className="flex-1 text-left">
                          <div className="font-medium">{l.label}</div>
                          <div className="text-caption text-fg-muted">{l.description}</div>
                        </div>
                        {layout === l.id && <CheckCircle className="w-4 h-4 text-accent-blue" />}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <TileAction
              variant="ghost"
              size="sm"
              icon={<Search className="w-5 h-5" />}
              onClick={() => setCommandPaletteOpen(true)}
              aria-label="Command palette (⌘K)"
              className="relative"
            >
              <kbd className="absolute -top-1 -right-1 text-caption px-1 py-0.5 bg-bg-tertiary rounded text-fg-muted hidden sm:block">⌘K</kbd>
            </TileAction>

            <TileAction
              variant="ghost"
              size="sm"
              icon={<HelpCircle className="w-5 h-5" />}
              aria-label="Help"
            />

            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
            >
              <TileAction variant="ghost" size="sm" icon={<Github className="w-5 h-5" />} />
            </a>
          </div>
        </div>
      </Tile>

      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onSelect={() => {}}
      />
    </motion.header>
  );
});

HeaderBar.displayName = 'HeaderBar';