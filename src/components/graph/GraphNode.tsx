import { memo, useMemo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { motion, AnimatePresence } from 'framer-motion';
import { useAnimationVariants } from '../../utils/animations';
import { getCategoryColor } from '../../utils/helpers';
import type { GraphNodeData } from '../../types/graph';

interface ConceptNodeProps extends NodeProps<GraphNodeData> {}

const categoryShapes: Record<string, React.ReactNode> = {
  core: (
    <svg viewBox="0 0 32 32" className="w-8 h-8">
      <polygon points="16,2 28,8 28,24 16,30 4,24 4,8" fill="currentColor" />
    </svg>
  ),
  workload: (
    <svg viewBox="0 0 32 32" className="w-8 h-8">
      <rect x="4" y="4" width="24" height="24" rx="4" fill="currentColor" />
    </svg>
  ),
  network: (
    <svg viewBox="0 0 32 32" className="w-8 h-8">
      <polygon points="16,2 30,10 30,22 16,30 2,22 2,10" fill="currentColor" />
    </svg>
  ),
  storage: (
    <svg viewBox="0 0 32 32" className="w-8 h-8">
      <ellipse cx="16" cy="6" rx="12" ry="4" fill="currentColor" />
      <path d="M4,6 L4,26 C4,28 16,30 16,30 S28,28 28,26 L28,6" fill="none" stroke="currentColor" strokeWidth="2" />
      <ellipse cx="16" cy="26" rx="12" ry="4" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  ),
  config: (
    <svg viewBox="0 0 32 32" className="w-8 h-8">
      <rect x="4" y="4" width="24" height="24" rx="2" fill="currentColor" />
      <path d="M10,12 L14,16 L22,10" fill="none" stroke="#0d0e16" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  security: (
    <svg viewBox="0 0 32 32" className="w-8 h-8">
      <path d="M16,4 L28,12 L28,28 C28,30 16,32 16,32 S4,30 4,28 L4,12 Z" fill="currentColor" />
      <circle cx="16" cy="20" r="4" fill="#0d0e16" />
    </svg>
  ),
  ops: (
    <svg viewBox="0 0 32 32" className="w-8 h-8">
      <circle cx="16" cy="16" r="10" fill="none" stroke="currentColor" strokeWidth="3" />
      <path d="M16,6 L16,16 L22,20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  ),
};

const statusColors = {
  running: 'var(--color-status-running)',
  pending: 'var(--color-status-pending)',
  failed: 'var(--color-status-failed)',
  unknown: 'var(--color-status-unknown)',
};

export const ConceptNode = memo(function ConceptNode({ data, selected }: ConceptNodeProps) {
  const { concept, status = 'unknown' } = data;
  const { nodeEnter, nodeSelect } = useAnimationVariants();
  const color = useMemo(() => getCategoryColor(concept.category), [concept.category]);
  const Shape = useMemo(() => categoryShapes[concept.category] || categoryShapes.core, [concept.category]);

  const isSelected = selected;

  return (
    <motion.div
      className="relative"
      style={{ width: 120, height: 120 }}
      variants={nodeEnter}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={isSelected ? 'selected' : 'default'}
          className="relative flex flex-col items-center gap-1 w-full h-full"
          style={{
            background: `radial-gradient(circle at 30% 30%, ${color}22, transparent 70%)`,
            borderRadius: '12px',
            border: isSelected ? '2px solid var(--color-accent-blue)' : '1px solid var(--color-border-subtle)',
            boxShadow: isSelected ? '0 0 20px var(--color-accent-blue), 0 0 40px var(--color-accent-blue)/30' : 'none',
          }}
          variants={nodeSelect}
          animate={isSelected ? 'animate' : undefined}
        >
          <Handle type="source" position={Position.Top} className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-transparent" />
          <Handle type="target" position={Position.Bottom} className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-2 h-2 bg-transparent" />
          <Handle type="source" position={Position.Left} className="absolute left-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-2 h-2 bg-transparent" />
          <Handle type="target" position={Position.Right} className="absolute right-0 top-1/2 -translate-y-1/2 -translate-x-1/2 w-2 h-2 bg-transparent" />

          <div
            className="flex items-center justify-center p-2"
            style={{ color }}
          >
            {Shape}
          </div>

          <div className="flex items-center gap-1 px-2 py-1">
            <span className="text-label text-fg-primary truncate max-w-[80px]">{concept.label}</span>
            <span
              className="w-1.5 h-1.5 rounded-full flex-shrink-0"
              style={{ backgroundColor: statusColors[status] }}
            />
          </div>

          <p className="text-caption text-fg-muted px-2 truncate max-w-[80px]">
            {concept.description.slice(0, 50)}...
          </p>

          {concept.prerequisites.length > 0 && (
            <div className="absolute bottom-1 right-1 flex gap-0.5">
              {concept.prerequisites.slice(0, 3).map((pre, i) => (
                <div
                  key={pre}
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: 'var(--color-accent-blue)', opacity: 0.6 - i * 0.15 }}
                />
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <AnimatePresence>
        {isSelected && (
          <motion.div
            className="absolute -inset-1 rounded-[14px] pointer-events-none"
            style={{ border: '2px solid var(--color-accent-blue)', boxShadow: '0 0 20px var(--color-accent-blue)' }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.2 }}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
});

ConceptNode.displayName = 'ConceptNode';