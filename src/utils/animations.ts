import { useReducedMotion } from '../hooks/useReducedMotion';

export const animationVariants = {
  nodeEnter: (reduced: boolean) => ({
    initial: { scale: 0, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    exit: { scale: 0, opacity: 0 },
    transition: reduced ? { duration: 0 } : { duration: 0.2, ease: [0.19, 1, 0.22, 1] },
  }),

  nodeSelect: (reduced: boolean) => ({
    animate: {
      scale: [1, 1.1, 1],
      boxShadow: ['0 0 0 rgba(122, 162, 247, 0)', '0 0 20px rgba(122, 162, 247, 0.6)', '0 0 0 rgba(122, 162, 247, 0)'],
    },
    transition: reduced ? { duration: 0 } : { duration: 0.4, ease: [0.34, 1.56, 0.64, 1] },
  }),

  edgeFlow: (reduced: boolean) => ({
    animate: {
      strokeDashoffset: [20, 0],
    },
    transition: reduced ? { duration: 0 } : { duration: 1, repeat: Infinity, ease: 'linear' },
  }),

  panelSlide: (reduced: boolean) => ({
    initial: { x: 320, opacity: 0 },
    animate: { x: 0, opacity: 1 },
    exit: { x: 320, opacity: 0 },
    transition: reduced ? { duration: 0 } : { duration: 0.2, ease: [0.19, 1, 0.22, 1] },
  }),

  paletteOpen: (reduced: boolean) => ({
    initial: { scale: 0.95, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    exit: { scale: 0.95, opacity: 0 },
    transition: reduced ? { duration: 0 } : { duration: 0.12, ease: [0.19, 1, 0.22, 1] },
  }),

  tooltipShow: (reduced: boolean) => ({
    initial: { scale: 0.9, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    exit: { scale: 0.9, opacity: 0 },
    transition: reduced ? { duration: 0 } : { duration: 0.1, ease: [0.19, 1, 0.22, 1] },
  }),

  layoutTransition: (reduced: boolean) => ({
    transition: reduced ? { duration: 0 } : { duration: 0.6, ease: [0.34, 1.56, 0.64, 1] },
  }),
};

export function useAnimationVariants() {
  const reduced = useReducedMotion();
  return {
    nodeEnter: animationVariants.nodeEnter(reduced),
    nodeSelect: animationVariants.nodeSelect(reduced),
    edgeFlow: animationVariants.edgeFlow(reduced),
    panelSlide: animationVariants.panelSlide(reduced),
    paletteOpen: animationVariants.paletteOpen(reduced),
    tooltipShow: animationVariants.tooltipShow(reduced),
    layoutTransition: animationVariants.layoutTransition(reduced),
  };
}

export const edgeAnimationStyles = {
  hierarchy: { strokeDasharray: '6,4', strokeWidth: 1.5 },
  connection: { strokeDasharray: '0', strokeWidth: 2 },
  mount: { strokeDasharray: '4,3', strokeWidth: 1 },
  policy: { strokeDasharray: '8,4', strokeWidth: 2 },
  indirect: { strokeDasharray: '2,2', strokeWidth: 1 },
};

export function getEdgeStyle(type: string, animated: boolean, reduced: boolean) {
  const base = edgeAnimationStyles[type as keyof typeof edgeAnimationStyles] || edgeAnimationStyles.connection;
  return {
    ...base,
    stroke: animated && !reduced ? 'var(--accent-green)' : 'var(--border-emphasis)',
    filter: animated && !reduced ? 'drop-shadow(0 0 4px var(--accent-green))' : 'none',
  };
}