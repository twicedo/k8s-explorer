import { useEffect, useMemo, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Layout, GitBranch, Circle, Layers, Zap, BookOpen, Target, Copy, Eye, EyeOff } from 'lucide-react';
import { useGraphStore } from '../../store/useGraphStore';
import { useUIStore } from '../../store/useUIStore';
import { useProgressStore } from '../../store/useProgressStore';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { cn } from '../../utils/helpers';
import type { CommandItem, View } from '../../types/ui';
import progressionsData from '../../data/progressions.json';

const { phases } = progressionsData as { phases: Array<{ id: string; number: number; title: string; concepts: string[]; estimatedMinutes: number }> };

const views: View[] = [
  { id: 'overview', name: 'Cluster Overview', description: 'High-level cluster topology', icon: '🏭', shortcut: '⌘1' },
  { id: 'namespace-detail', name: 'Namespace Detail', description: 'Drill-down into a namespace', icon: '📦', shortcut: '⌘2' },
  { id: 'workload-detail', name: 'Workload Detail', description: 'Deep dive into a workload', icon: '🚀', shortcut: '⌘3' },
  { id: 'service-topology', name: 'Service Topology', description: 'Service-to-service communication', icon: '🌐', shortcut: '⌘4' },
  { id: 'resource-graph', name: 'Resource Graph', description: 'Full dependency tree', icon: '🔗', shortcut: '⌘5' },
  { id: 'events-timeline', name: 'Events Timeline', description: 'Temporal view with playback', icon: '📅', shortcut: '⌘6' },
  { id: 'node-topology', name: 'Node Topology', description: 'Physical node layout', icon: '🖥️', shortcut: '⌘7' },
];

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (item: CommandItem) => void;
}

export function CommandPalette({ isOpen, onClose, onSelect }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const reduced = useReducedMotion();

  const { layout, setLayout, filters, setFilterCategories, selection, centerOnNode } = useGraphStore();
  const { activeView, setActiveView, theme, toggleTheme, sidebarOpen, setSidebarOpen } = useUIStore();
  const { currentPhase, setCurrentPhase } = useProgressStore();

  const items = useMemo((): CommandItem[] => {
    const allItems: CommandItem[] = [
      // Views
      ...views.map(view => ({
        id: `view-${view.id}`,
        label: view.name,
        description: view.description,
        category: 'view' as const,
        icon: view.icon,
        shortcut: view.shortcut,
        keywords: [view.name.toLowerCase(), view.description.toLowerCase(), view.id],
        action: () => { setActiveView(view.id); onClose(); },
      })),

      // Layouts
      ...([
        { id: 'force', label: 'Force-Directed', icon: GitBranch, desc: 'Organic cluster topology' },
        { id: 'hierarchical', label: 'Hierarchical', icon: Layout, desc: 'Top-down dependency flow' },
        { id: 'radial', label: 'Radial', icon: Circle, desc: 'Center-out by depth' },
        { id: 'category', label: 'Category Grouped', icon: Layers, desc: 'Grouped by type' },
        { id: 'learning-path', label: 'Learning Path', icon: Zap, desc: 'Phase-based progression' },
      ].map(l => ({
        id: `layout-${l.id}`,
        label: l.label,
        description: l.desc,
        category: 'layout' as const,
        icon: <l.icon className="w-4 h-4" />,
        shortcut: l.id === layout ? '✓' : undefined,
        keywords: [l.label.toLowerCase(), l.desc.toLowerCase(), 'layout'],
        action: () => { transitionToLayout(l.id); onClose(); },
      }))),

      // Filters
      ...(['core', 'workload', 'network', 'storage', 'config', 'security', 'ops'] as const).map(cat => ({
        id: `filter-${cat}`,
        label: `Toggle ${cat}`,
        description: filters.categories.includes(cat) ? `Hide ${cat} concepts` : `Show ${cat} concepts`,
        category: 'filter' as const,
        icon: filters.categories.includes(cat) ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />,
        keywords: ['filter', cat, 'category', 'toggle'],
        action: () => {
          const newCats = filters.categories.includes(cat)
            ? filters.categories.filter(c => c !== cat)
            : [...filters.categories, cat];
          setFilterCategories(newCats);
        },
      })),

      // Phases
      ...phases.map((phase, i) => ({
        id: `phase-${phase.id}`,
        label: `Phase ${phase.number}: ${phase.title}`,
        description: `${phase.concepts.length} concepts • ${phase.estimatedMinutes} min`,
        category: 'phase' as const,
        icon: <BookOpen className="w-4 h-4" />,
        shortcut: currentPhase === i ? '✓' : undefined,
        keywords: ['phase', 'learning', phase.title.toLowerCase(), String(phase.number)],
        action: () => { setCurrentPhase(i); onClose(); },
      })),

      // Actions
      { id: 'action-fit', label: 'Fit View', description: 'Reset zoom and center', category: 'action', icon: <Target className="w-4 h-4" />, shortcut: '0', keywords: ['fit', 'reset', 'zoom', 'center'], action: () => { centerOnNode?.(selection[0] || ''); onClose(); } },
      { id: 'action-copy-yaml', label: 'Copy Node YAML', description: 'Copy selected node as YAML', category: 'action', icon: <Copy className="w-4 h-4" />, shortcut: 'Y', keywords: ['copy', 'yaml', 'export'], action: () => { /* copy logic */ onClose(); } },
      { id: 'action-toggle-theme', label: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode', description: 'Toggle color theme', category: 'action', icon: <Layout className="w-4 h-4" />, keywords: ['theme', 'dark', 'light', 'toggle'], action: () => { toggleTheme(); onClose(); } },
      { id: 'action-toggle-sidebar', label: sidebarOpen ? 'Hide Sidebar' : 'Show Sidebar', description: 'Toggle sidebar visibility', category: 'action', icon: <Layers className="w-4 h-4" />, shortcut: 'M', keywords: ['sidebar', 'panel', 'toggle'], action: () => { setSidebarOpen(!sidebarOpen); onClose(); } },
    ];

    if (!query) return allItems;

    const q = query.toLowerCase();
    return allItems
      .map(item => ({
        ...item,
        score: calculateScore(item, q),
      }))
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map(({ score, ...item }) => item);
  }, [query, layout, filters.categories, currentPhase, activeView, theme, sidebarOpen, setActiveView, setFilterCategories, setCurrentPhase, toggleTheme, setSidebarOpen, centerOnNode]);

  const calculateScore = (item: CommandItem, q: string): number => {
    let score = 0;
    if (item.label.toLowerCase().startsWith(q)) score += 100;
    else if (item.label.toLowerCase().includes(q)) score += 50;
    if (item.description?.toLowerCase().includes(q)) score += 20;
    if (item.keywords?.some(k => k.startsWith(q))) score += 30;
    else if (item.keywords?.some(k => k.includes(q))) score += 10;
    if (item.shortcut) score += 5;
    return score;
  };

  const transitionToLayout = (newLayout: string) => {
    const layoutMap: Record<string, any> = {
      'Force-Directed': 'force',
      'Hierarchical': 'hierarchical',
      'Radial': 'radial',
      'Category Grouped': 'category',
      'Learning Path': 'learning-path',
    };
    const layoutId = layoutMap[newLayout] || newLayout;
    setLayout(layoutId);
  };

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      switch (e.key) {
        case 'Escape':
          onClose();
          break;
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex(i => Math.min(i + 1, items.length - 1));
          break;
        case 'ArrowUp':
          e.preventDefault();
          setSelectedIndex(i => Math.max(i - 1, 0));
          break;
        case 'Enter':
          e.preventDefault();
          if (items[selectedIndex]) {
            onSelect(items[selectedIndex]);
            items[selectedIndex].action();
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, items, selectedIndex, onClose, onSelect]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[500] flex items-start justify-center pt-16"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={reduced ? { duration: 0 } : { duration: 0.12 }}
        onClick={onClose}
      >
        <motion.div
          className="w-full max-w-2xl glass rounded-xl border border-border-emphasis shadow-2xl overflow-hidden"
          initial={{ scale: 0.95, y: -20, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.95, y: -20, opacity: 0 }}
          transition={reduced ? { duration: 0 } : { duration: 0.12, ease: [0.19, 1, 0.22, 1] }}
          onClick={e => e.stopPropagation()}
        >
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-fg-muted pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setSelectedIndex(0); }}
              placeholder="Search commands, views, layouts, phases... (⌘K)"
              className="w-full px-12 py-4 pl-12 text-body bg-transparent border-none focus:outline-none placeholder-fg-muted"
              autoComplete="off"
              spellCheck={false}
            />
            <kbd className="absolute right-4 top-1/2 -translate-y-1/2 px-2 py-1 text-[10px] text-fg-muted bg-bg-tertiary rounded">
              ⌘K
            </kbd>
          </div>

          <div className="border-t border-border-subtle" />

          <AnimatePresence mode="popLayout">
            <motion.ul
              className="max-h-96 overflow-y-auto py-2"
              key={query}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={reduced ? { duration: 0 } : { duration: 0.1 }}
            >
              {items.length === 0 ? (
                <li className="px-4 py-8 text-center text-fg-muted">
                  No commands found for "{query}"
                </li>
              ) : (
                items.map((item, index) => (
                  <motion.li
                    key={item.id}
                    layout
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={reduced ? { duration: 0 } : { duration: 0.05, delay: index * 0.02 }}
                  >
                    <button
                      onClick={() => { onSelect(item); item.action(); }}
                      className={cn(
                        'w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors',
                        index === selectedIndex
                          ? 'bg-bg-tertiary text-fg-primary'
                          : 'text-fg-secondary hover:text-fg-primary hover:bg-bg-tertiary/50'
                      )}
                    >
                      <span className="w-6 flex-shrink-0 flex items-center justify-center">
                        {item.icon}
                      </span>
                      <div className="flex-1 min-w-0">
                        <span className="text-body font-medium truncate block">{item.label}</span>
                        {item.description && (
                          <span className="text-body-sm text-fg-muted truncate block">{item.description}</span>
                        )}
                      </div>
                      {item.shortcut && (
                        <kbd className="px-2 py-0.5 text-[10px] text-fg-muted bg-bg-tertiary rounded font-mono">
                          {item.shortcut}
                        </kbd>
                      )}
                      <span className="text-label text-fg-muted capitalize">{item.category}</span>
                    </button>
                  </motion.li>
                ))
              )}
            </motion.ul>
          </AnimatePresence>

          <div className="border-t border-border-subtle px-4 py-2 flex items-center gap-4 text-[11px] text-fg-muted">
            <kbd className="px-1.5 py-0.5 bg-bg-tertiary rounded">↑/↓</kbd> Navigate
            <kbd className="px-1.5 py-0.5 bg-bg-tertiary rounded">Enter</kbd> Select
            <kbd className="px-1.5 py-0.5 bg-bg-tertiary rounded">Esc</kbd> Close
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}