import { memo, useMemo } from 'react';
import { EdgeProps } from 'reactflow';
import { motion } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import type { GraphEdgeData } from '../../types/graph';
import type { MotionStyle } from 'framer-motion';

interface ConceptEdgeProps extends EdgeProps<GraphEdgeData> {}

const edgeTypeStyles: Record<string, { color: string; dasharray: string; width: number }> = {
  hierarchy: { color: 'var(--border-emphasis)', dasharray: '6,4', width: 1.5 },
  connection: { color: 'var(--accent-cyan)', dasharray: '0', width: 2 },
  mount: { color: 'var(--accent-green)', dasharray: '4,3', width: 1 },
  policy: { color: 'var(--accent-red)', dasharray: '8,4', width: 2 },
  indirect: { color: 'var(--fg-secondary)', dasharray: '2,2', width: 1 },
  'contains': { color: 'var(--border-emphasis)', dasharray: '6,4', width: 1.5 },
  'runs-on': { color: 'var(--accent-blue)', dasharray: '0', width: 2 },
  'part-of': { color: 'var(--fg-secondary)', dasharray: '4,4', width: 1 },
  'manages': { color: 'var(--accent-purple)', dasharray: '0', width: 2.5 },
  'component-of': { color: 'var(--accent-blue)', dasharray: '0', width: 1.5 },
  'backing-store': { color: 'var(--accent-yellow)', dasharray: '8,4', width: 1.5 },
  'talks-to': { color: 'var(--accent-cyan)', dasharray: '4,4', width: 1 },
  'managed-by': { color: 'var(--accent-purple)', dasharray: '0', width: 1.5 },
  'owned-by': { color: 'var(--accent-blue)', dasharray: '0', width: 1.5 },
  'created-by': { color: 'var(--accent-green)', dasharray: '4,3', width: 1.5 },
  'scheduled-by': { color: 'var(--accent-orange)', dasharray: '8,4', width: 1.5 },
  'selected-by': { color: 'var(--accent-cyan)', dasharray: '0', width: 2 },
  'tracks': { color: 'var(--accent-cyan)', dasharray: '4,4', width: 1 },
  'exposed-by': { color: 'var(--accent-orange)', dasharray: '0', width: 2 },
  'implemented-by': { color: 'var(--accent-orange)', dasharray: '0', width: 2 },
  'secured-by': { color: 'var(--accent-red)', dasharray: '8,4', width: 2 },
  'networked-by': { color: 'var(--accent-cyan)', dasharray: '4,4', width: 1.5 },
  'meshed-by': { color: 'var(--accent-purple)', dasharray: '0', width: 2 },
  'bound-to': { color: 'var(--accent-green)', dasharray: '0', width: 2 },
  'mounted-by': { color: 'var(--accent-green)', dasharray: '4,3', width: 1.5 },
  'provisions': { color: 'var(--accent-yellow)', dasharray: '8,4', width: 1.5 },
  'uses': { color: 'var(--fg-secondary)', dasharray: '4,4', width: 1 },
  'injected-into': { color: 'var(--accent-purple)', dasharray: '4,4', width: 1.5 },
  'scopes': { color: 'var(--accent-purple)', dasharray: '6,4', width: 1.5 },
  'intercepted-by': { color: 'var(--accent-red)', dasharray: '8,4', width: 2 },
  'validated-by': { color: 'var(--accent-red)', dasharray: '8,4', width: 2 },
  'scaled-by': { color: 'var(--accent-green)', dasharray: '0', width: 2 },
  'feeds': { color: 'var(--accent-cyan)', dasharray: '4,4', width: 1 },
  'adjusted-by': { color: 'var(--accent-green)', dasharray: '4,3', width: 1.5 },
  'triggers': { color: 'var(--accent-orange)', dasharray: '0', width: 2 },
  'reports-to': { color: 'var(--accent-cyan)', dasharray: '4,4', width: 1 },
  'serves': { color: 'var(--accent-blue)', dasharray: '0', width: 1.5 },
  'scraped-by': { color: 'var(--accent-purple)', dasharray: '4,4', width: 1 },
  'pattern-for': { color: 'var(--accent-purple)', dasharray: '6,4', width: 1.5 },
  'enables': { color: 'var(--accent-purple)', dasharray: '6,4', width: 1.5 },
  'extends': { color: 'var(--accent-blue)', dasharray: '0', width: 1.5 },
  'packaged-by': { color: 'var(--accent-orange)', dasharray: '6,4', width: 1.5 },
  'templated-by': { color: 'var(--accent-orange)', dasharray: '6,4', width: 1.5 },
  'customized-by': { color: 'var(--fg-secondary)', dasharray: '4,4', width: 1 },
  'patched-by': { color: 'var(--fg-secondary)', dasharray: '4,4', width: 1 },
  'evolved-into': { color: 'var(--accent-cyan)', dasharray: '0', width: 2 },
  'routed-by': { color: 'var(--accent-cyan)', dasharray: '0', width: 2 },
};

export const ConceptEdge = memo(function ConceptEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  data,
  style,
  selected,
  ...rest
}: ConceptEdgeProps) {
  const { conceptEdge, animated = false } = data || {};
  const reduced = useReducedMotion();

  const edgeStyle = useMemo(() => {
    const typeStyle = edgeTypeStyles[conceptEdge?.type || 'connection'] || edgeTypeStyles.connection;
    const isAnimated = animated && !reduced;

    return {
      stroke: selected ? 'var(--accent-blue)' : (isAnimated ? 'var(--accent-green)' : typeStyle.color),
      strokeWidth: selected ? typeStyle.width + 1 : typeStyle.width,
      strokeDasharray: isAnimated ? '8,4' : typeStyle.dasharray,
      strokeDashoffset: isAnimated ? 12 : 0,
      filter: (selected || isAnimated) && !reduced ? 'drop-shadow(0 0 4px currentColor)' : 'none',
      opacity: 0.8,
      ...style,
    };
  }, [conceptEdge?.type, animated, reduced, selected, style]);

  const path = useMemo(() => {
    const dx = targetX - sourceX;
    const dy = targetY - sourceY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance === 0) return `M${sourceX},${sourceY} L${targetX},${targetY}`;

    const offsetX = (dx / distance) * 20;
    const offsetY = (dy / distance) * 20;

    const midX = (sourceX + targetX) / 2;
    const midY = (sourceY + targetY) / 2;

    const perpX = -dy / distance * Math.min(30, distance * 0.1);
    const perpY = dx / distance * Math.min(30, distance * 0.1);

    return `M${sourceX + offsetX},${sourceY + offsetY} Q${midX + perpX},${midY + perpY} ${targetX - offsetX},${targetY - offsetY}`;
  }, [sourceX, sourceY, targetX, targetY]);

  // Filter out React Flow internal props that shouldn't be passed to SVG path
  const { 
    animated: _animated,
    labelStyle,
    labelShowBg,
    labelBgStyle,
    labelBgPadding,
    labelBgBorderRadius,
    sourcePosition,
    targetPosition,
    sourceHandleId,
    targetHandleId,
    pathOptions,
    interactionWidth,
    ...svgProps 
  } = rest;

  return (
    <>
      <motion.path
        {...svgProps}
        d={path}
        style={edgeStyle as MotionStyle}
        className="edge-path"
        animate={animated && !reduced ? { strokeDashoffset: [12, 0] } : {}}
        transition={animated && !reduced ? { duration: 1, repeat: Infinity, ease: 'linear' } : { duration: 0 }}
      />

      {conceptEdge && (
        <motion.text
          x={(sourceX + targetX) / 2}
          y={(sourceY + targetY) / 2 - 8}
          textAnchor="middle"
          dominantBaseline="middle"
          className="text-[9px] text-fg-muted pointer-events-none"
          style={{ fontFamily: 'JetBrains Mono, monospace' }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 0.7, scale: 1 }}
          transition={{ duration: 0.2, delay: 0.1 }}
        >
          {conceptEdge.type.replace(/-/g, ' ').toUpperCase()}
        </motion.text>
      )}
    </>
  );
});

ConceptEdge.displayName = 'ConceptEdge';