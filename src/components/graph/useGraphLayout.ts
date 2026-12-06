import { useCallback, useRef, useEffect, useState } from 'react';
import { useGraphStore } from '../../store/useGraphStore';
import { applyLayout, interpolateLayout } from '../../utils/graphLayouts';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import type { LayoutAlgorithm } from '../../types/graph';

export function useGraphLayout() {
  const { layout, setLayout, nodes, edges, viewport, setViewport } = useGraphStore();
  const reduced = useReducedMotion();
  const [isTransitioning, setIsTransitioning] = useState(false);
  const animationRef = useRef<number>();
  const startPositionsRef = useRef<Record<string, { x: number; y: number }>>({});
  const targetPositionsRef = useRef<Record<string, { x: number; y: number }>>({});

  const computeLayout = useCallback((algo: LayoutAlgorithm) => {
    return applyLayout(algo, nodes, edges);
  }, [nodes, edges]);

  const transitionToLayout = useCallback((newLayout: LayoutAlgorithm) => {
    if (reduced) {
      const positions = computeLayout(newLayout);
      nodes.forEach(node => {
        const pos = positions[node.id];
        if (pos) node.position = pos;
      });
      setLayout(newLayout);
      return;
    }

    setIsTransitioning(true);
    startPositionsRef.current = {};
    nodes.forEach(node => {
      startPositionsRef.current[node.id] = { ...node.position };
    });
    targetPositionsRef.current = computeLayout(newLayout);

    const duration = 600;
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);

      const interpolated = interpolateLayout(startPositionsRef.current, targetPositionsRef.current, eased);

      nodes.forEach(node => {
        const pos = interpolated[node.id];
        if (pos) node.position = pos;
      });

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        setLayout(newLayout);
        setIsTransitioning(false);
      }
    };

    animationRef.current = requestAnimationFrame(animate);
  }, [nodes, reduced, computeLayout, setLayout]);

  const fitView = useCallback(() => {
    if (nodes.length === 0) return;

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    nodes.forEach(node => {
      minX = Math.min(minX, node.position.x);
      maxX = Math.max(maxX, node.position.x);
      minY = Math.min(minY, node.position.y);
      maxY = Math.max(maxY, node.position.y);
    });

    const padding = 100;
    const graphWidth = maxX - minX + padding * 2;
    const graphHeight = maxY - minY + padding * 2;

    const containerWidth = window.innerWidth - 320;
    const containerHeight = window.innerHeight - 120;

    const scale = Math.min(containerWidth / graphWidth, containerHeight / graphHeight, 1);
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;

    setViewport({
      x: -centerX * scale + containerWidth / 2,
      y: -centerY * scale + containerHeight / 2,
      zoom: scale,
    });
  }, [nodes, setViewport]);

  const centerOnNode = useCallback((nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return;

    const containerWidth = window.innerWidth - 320;
    const containerHeight = window.innerHeight - 120;

    setViewport({
      x: -node.position.x * viewport.zoom + containerWidth / 2,
      y: -node.position.y * viewport.zoom + containerHeight / 2,
      zoom: viewport.zoom,
    });
  }, [nodes, viewport.zoom, setViewport]);

  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return {
    layout,
    setLayout: transitionToLayout,
    isTransitioning,
    fitView,
    centerOnNode,
    computeLayout,
  };
}