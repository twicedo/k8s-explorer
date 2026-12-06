import { memo } from 'react';
import { motion } from 'framer-motion';
import { Layout, Zap, GitBranch, Circle, Layers } from 'lucide-react';
import { useGraphStore } from '../../store/useGraphStore';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { cn } from '../../utils/helpers';
import type { LayoutAlgorithm } from '../../types/graph';

const layouts: Array<{ id: LayoutAlgorithm; label: string; icon: React.ReactNode; description: string }> = [
  { id: 'force', label: 'Force', icon: <GitBranch className="w-4 h-4" />, description: 'Organic cluster topology' },
  { id: 'hierarchical', label: 'Hierarchical', icon: <Layout className="w-4 h-4" />, description: 'Top-down dependency flow' },
  { id: 'radial', label: 'Radial', icon: <Circle className="w-4 h-4" />, description: 'Center-out by depth' },
  { id: 'category', label: 'Category', icon: <Layers className="w-4 h-4" />, description: 'Grouped by type' },
  { id: 'learning-path', label: 'Learning', icon: <Zap className="w-4 h-4" />, description: 'Phase-based progression' },
];

interface LayoutControlsProps {
  className?: string;
}

export const LayoutControls = memo(function LayoutControls({ className }: LayoutControlsProps) {
  const { layout, setLayout, animationSpeed, setAnimationSpeed } = useGraphStore();
  const reduced = useReducedMotion();

  return (
    <motion.div
      className={cn('flex items-center gap-2 p-2 panel', className)}
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduced ? { duration: 0 } : { duration: 200, delay: 100 }}
    >
      <div className="flex items-center gap-1 bg-bg-tertiary rounded-md p-0.5">
        {layouts.map(({ id, label, icon, description }) => (
          <button
            key={id}
            onClick={() => setLayout(id)}
            className={cn(
              'flex items-center gap-1.5 px-2 py-1.5 rounded-md text-body-sm transition-all duration-fast',
              layout === id
                ? 'bg-accent-blue text-bg-primary font-medium shadow-sm'
                : 'text-fg-secondary hover:text-fg-primary hover:bg-bg-secondary'
            )}
            title={description}
          >
            {icon}
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2 ml-2 pl-2 border-l border-border-subtle">
        <span className="text-label text-fg-muted">Speed</span>
        <input
          type="range"
          min="0.1"
          max="3"
          step="0.1"
          value={animationSpeed}
          onChange={(e) => setAnimationSpeed(parseFloat(e.target.value))}
          className="w-24 h-1.5 appearance-none bg-bg-tertiary rounded-full accent-accent-blue"
          aria-label="Animation speed"
        />
        <span className="text-body-sm text-fg-secondary w-10 text-right">{animationSpeed.toFixed(1)}x</span>
      </div>

      <div className="flex items-center gap-2 ml-2 pl-2 border-l border-border-subtle">
        <span className="text-label text-fg-muted">Zoom</span>
        <button
          onClick={() => useGraphStore.getState().setViewport({ x: 0, y: 0, zoom: 1 })}
          className="btn-icon"
          title="Fit view (0)"
        >
          <Layout className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
});

LayoutControls.displayName = 'LayoutControls';