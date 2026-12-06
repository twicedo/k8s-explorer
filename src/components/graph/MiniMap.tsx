import { memo, useRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import type { CustomNode, CustomEdge } from '../../types/graph';
import type { Viewport } from 'reactflow';

interface MiniMapProps {
  nodes: CustomNode[];
  edges: CustomEdge[];
  viewport: Viewport;
  onNavigate: (point: { x: number; y: number }) => void;
  className?: string;
}

export const MiniMap = memo(function MiniMap({
  nodes,
  edges,
  viewport,
  onNavigate,
  className = '',
}: MiniMapProps) {
  const reduced = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [bounds, setBounds] = useState<{ minX: number; maxX: number; minY: number; maxY: number } | null>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth * dpr;
    const height = canvas.clientHeight * dpr;

    canvas.width = width;
    canvas.height = height;
    ctx.scale(dpr, dpr);

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;

    nodes.forEach(node => {
      minX = Math.min(minX, node.position.x);
      maxX = Math.max(maxX, node.position.x);
      minY = Math.min(minY, node.position.y);
      maxY = Math.max(maxY, node.position.y);
    });

    const padding = 50;
    minX -= padding;
    maxX += padding;
    minY -= padding;
    maxY += padding;

    setBounds({ minX, maxX, minY, maxY });

    const draw = () => {
      if (!ctx || !bounds) return;

      ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);

      const scaleX = canvas.clientWidth / (bounds.maxX - bounds.minX);
      const scaleY = canvas.clientHeight / (bounds.maxY - bounds.minY);
      const scale = Math.min(scaleX, scaleY);
      const offsetX = (canvas.clientWidth - (bounds.maxX - bounds.minX) * scale) / 2 - bounds.minX * scale;
      const offsetY = (canvas.clientHeight - (bounds.maxY - bounds.minY) * scale) / 2 - bounds.minY * scale;

      ctx.save();
      ctx.translate(offsetX, offsetY);
      ctx.scale(scale, scale);

      // Get CSS variable colors
      const getColor = (category: string) => {
        const colors: Record<string, string> = {
          core: 'var(--color-node-core)',
          workload: 'var(--color-node-workload)',
          network: 'var(--color-node-network)',
          storage: 'var(--color-node-storage)',
          config: 'var(--color-node-config)',
          security: 'var(--color-node-security)',
          ops: 'var(--color-node-ops)',
        };
        return colors[category] || 'var(--color-accent-blue)';
      };

      edges.forEach(edge => {
        const source = nodes.find(n => n.id === edge.source);
        const target = nodes.find(n => n.id === edge.target);
        if (!source || !target) return;

        ctx.beginPath();
        ctx.moveTo(source.position.x, source.position.y);
        ctx.lineTo(target.position.x, target.position.y);
        ctx.strokeStyle = 'var(--color-border-subtle)';
        ctx.lineWidth = 0.5 / scale;
        ctx.stroke();
      });

      nodes.forEach(node => {
        const category = node.data.concept.category;

        ctx.beginPath();
        ctx.arc(node.position.x, node.position.y, 4 / scale, 0, Math.PI * 2);
        ctx.fillStyle = getColor(category);
        ctx.fill();
      });

      const viewportX = -viewport.x / viewport.zoom;
      const viewportY = -viewport.y / viewport.zoom;
      const viewportW = canvas.clientWidth / viewport.zoom / scale;
      const viewportH = canvas.clientHeight / viewport.zoom / scale;

      ctx.strokeStyle = 'var(--color-accent-blue)';
      ctx.lineWidth = 2 / scale;
      ctx.strokeRect(viewportX, viewportY, viewportW, viewportH);

      ctx.fillStyle = 'color-mix(in srgb, var(--color-accent-blue) 20%, transparent)';
      ctx.fillRect(viewportX, viewportY, viewportW, viewportH);

      ctx.restore();
    };

    draw();
  }, [nodes, edges, viewport]);

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!bounds || !canvasRef.current) return;
    setDragging(true);
    handleMouseMove(e);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!dragging || !bounds || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const scaleX = canvas.clientWidth / (bounds.maxX - bounds.minX);
    const scaleY = canvas.clientHeight / (bounds.maxY - bounds.minY);
    const scale = Math.min(scaleX, scaleY);
    const offsetX = (canvas.clientWidth - (bounds.maxX - bounds.minX) * scale) / 2 - bounds.minX * scale;
    const offsetY = (canvas.clientHeight - (bounds.maxY - bounds.minY) * scale) / 2 - bounds.minY * scale;

    const worldX = (x - offsetX) / scale;
    const worldY = (y - offsetY) / scale;

    onNavigate({ x: worldX, y: worldY });
  };

  const handleMouseUp = () => {
    setDragging(false);
  };

  return (
    <motion.div
      className={`relative w-48 h-48 bg-bg-secondary border border-border-subtle rounded-lg overflow-hidden ${className}`}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={reduced ? { duration: 0 } : { duration: 0.2 }}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full cursor-crosshair"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      />
      <div className="absolute top-2 right-2 px-1.5 py-0.5 text-caption text-fg-muted bg-bg-primary/80 backdrop-blur-sm rounded">
        Mini Map
      </div>
    </motion.div>
  );
});

MiniMap.displayName = 'MiniMap';