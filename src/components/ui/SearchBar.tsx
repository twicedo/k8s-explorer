import { memo, useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, SlidersHorizontal } from 'lucide-react';
import { useGraphStore } from '../../store/useGraphStore';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { cn } from '../../utils/helpers';

interface SearchBarProps {
  className?: string;
}

export const SearchBar = memo(function SearchBar({ className }: SearchBarProps) {
  const { filters, setSearchQuery, setFilterCategories, setDepth } = useGraphStore();
  const reduced = useReducedMotion();
  const [showFilters, setShowFilters] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowFilters(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const categories = [
    { id: 'core', label: 'Core', count: 12 },
    { id: 'workload', label: 'Workloads', count: 6 },
    { id: 'network', label: 'Network', count: 8 },
    { id: 'storage', label: 'Storage', count: 4 },
    { id: 'config', label: 'Config', count: 3 },
    { id: 'security', label: 'Security', count: 5 },
    { id: 'ops', label: 'Operations', count: 6 },
  ] as const;

  return (
    <div className={cn('relative', className)}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-fg-muted" />
        <input
          ref={inputRef}
          type="text"
          value={filters.searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => setShowFilters(true)}
          onBlur={() => setTimeout(() => setShowFilters(false), 100)}
          placeholder="Search concepts... (⌘K for commands)"
          className="input-search"
        />
        {filters.searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-fg-muted hover:text-fg-primary transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <AnimatePresence>
        {showFilters && (
          <motion.div
            ref={dropdownRef}
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={reduced ? { duration: 0 } : { duration: 120 }}
            className="dropdown absolute right-0 top-full mt-1.5 w-64"
          >
            <div className="dropdown-header">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-fg-muted" />
                <span className="text-label text-fg-muted">Filters</span>
              </div>
              <button
                onClick={() => {
                  setFilterCategories(['core', 'workload', 'network', 'storage', 'config', 'security', 'ops']);
                  setDepth(5);
                }}
                className="text-body-sm text-accent-blue hover:underline"
              >
                Reset
              </button>
            </div>

            <div className="p-2 space-y-1">
              <label className="dropdown-item">
                <input
                  type="checkbox"
                  checked={filters.categories.length === categories.length}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setFilterCategories(categories.map(c => c.id));
                    } else {
                      setFilterCategories([]);
                    }
                  }}
                  className="w-4 h-4 accent-accent-blue rounded"
                />
                <span className="text-body-sm text-fg-primary">All Categories</span>
              </label>

              {categories.map(cat => (
                <label key={cat.id} className="dropdown-item">
                  <input
                    type="checkbox"
                    checked={filters.categories.includes(cat.id)}
                    onChange={(e) => {
                      const newCats = e.target.checked
                        ? [...filters.categories, cat.id]
                        : filters.categories.filter(c => c !== cat.id);
                      setFilterCategories(newCats);
                    }}
                    className="w-4 h-4 accent-accent-blue rounded"
                  />
                  <span className="text-body-sm text-fg-primary flex-1">{cat.label}</span>
                  <span className="text-body-sm text-fg-muted">({cat.count})</span>
                </label>
              ))}

              <div className="dropdown-divider" />

              <div className="pt-2">
                <label className="block text-body-sm text-fg-muted mb-2">Depth: {filters.depth}</label>
                <input
                  type="range"
                  min="0"
                  max="5"
                  value={filters.depth}
                  onChange={(e) => setDepth(parseInt(e.target.value))}
                  className="w-full h-1.5 appearance-none bg-bg-tertiary rounded-full accent-accent-blue"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

SearchBar.displayName = 'SearchBar';