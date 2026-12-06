import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  NodeTypes,
  EdgeTypes,
  Panel,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, Target, Layers, Search, ChevronRight } from 'lucide-react';
import { useGraphStore } from '../../store/useGraphStore';
import { useUIStore } from '../../store/useUIStore';
import { useLayout } from './AppLayout';
import { useProgressStore } from '../../store/useProgressStore';
import { useGraphInteractions } from '../../hooks/useGraphInteractions';
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { ConceptNode } from '../graph/GraphNode';
import { ConceptEdge } from '../graph/GraphEdge';
import { MiniMap } from '../graph/MiniMap';
import { LayoutControls } from '../graph/LayoutControls';
import { Tile, TileAction, TileRow, TileList, TileListItem } from '../ui/TileContent';
import type { CustomNode, CustomEdge } from '../../types/graph';
import type { NodeChange, EdgeChange } from 'reactflow';

const nodeTypes: NodeTypes = {
  conceptNode: ConceptNode,
};

const edgeTypes: EdgeTypes = {
  conceptEdge: ConceptEdge,
};

export const CanvasLayer = memo(function CanvasLayer() {
  const {
    viewport,
    selection,
    highlight,
    getFilteredNodes,
    getFilteredEdges,
    setHighlight,
    setViewport,
    visitNode,
    centerOnNode,
  } = useGraphStore();

  const { setDetailPanelOpen, setSelectedNodeId } = useUIStore();
  const { openContext } = useLayout();
  const { visitNode: progressVisitNode } = useProgressStore();
  const { onNodeClick, onPaneClick, getConnectedNodes } = useGraphInteractions();
  const reduced = useReducedMotion();
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  useKeyboardShortcuts();

  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        setContainerSize({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        });
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const filteredNodes = useMemo(() => getFilteredNodes(), [getFilteredNodes]);
  const filteredEdges = useMemo(() => getFilteredEdges(), [getFilteredEdges]);

  const onNodesChange = useCallback((changes: NodeChange[]) => {
    useGraphStore.getState().setNodes(changes as any);
  }, []);

  const onEdgesChange = useCallback((changes: EdgeChange[]) => {
    const animatedEdges = changes.map(edge => ({ ...edge, animated: true }));
    useGraphStore.getState().setEdges(animatedEdges as any);
  }, []);

  const onConnect = useCallback(() => {}, []);

  const onMoveEnd = useCallback((_event: MouseEvent | TouchEvent, newViewport: { x: number; y: number; zoom: number }) => {
    useGraphStore.getState().setViewport(newViewport);
  }, []);

  const onSelectionChange = useCallback((params: { nodes: CustomNode[]; edges: CustomEdge[] }) => {
    const nodeIds = params.nodes.map(n => n.id);
    useGraphStore.getState().setSelection(nodeIds);

    if (nodeIds.length === 1) {
      setSelectedNodeId(nodeIds[0]);
      openContext();
      progressVisitNode(nodeIds[0]);
      visitNode(nodeIds[0]);
    } else {
      setSelectedNodeId(null);
      setDetailPanelOpen(false);
    }
  }, [setSelectedNodeId, openContext, progressVisitNode, visitNode]);

  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    if (event.key === 'Escape') {
      useGraphStore.getState().setSelection([]);
      setSelectedNodeId(null);
      setDetailPanelOpen(false);
      setHighlight([]);
    }
  }, [setSelectedNodeId, setDetailPanelOpen, setHighlight]);

  return (
    <div
      ref={containerRef}
      className="relative flex-1 overflow-hidden"
      style={{
        width: containerSize.width || '100%',
        height: containerSize.height || '100%',
      }}
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      <ReactFlow
        nodes={filteredNodes}
        edges={filteredEdges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onSelectionChange={onSelectionChange}
        onPaneClick={onPaneClick}
        onNodeClick={onNodeClick}
        onMoveEnd={onMoveEnd}
        selectionMode={undefined}
        snapToGrid={false}
        snapGrid={[15, 15]}
        minZoom={0.1}
        maxZoom={3}
        defaultViewport={{ x: 0, y: 0, zoom: 0.8 }}
        attributionPosition="bottom-left"
        proOptions={{ hideAttribution: true }}
      >
        <Background
          color="var(--color-border-subtle)"
          gap={16}
          size={1}
          style={{ opacity: 0.15 }}
        />

        <Controls
          position="top-left"
          showZoom={true}
          showFitView={true}
          showInteractive={true}
        />

        <Panel position="top-right">
          <Tile variant="elevated" padding="sm" radius="lg" shadow="lg">
            <LayoutControls />
          </Tile>
        </Panel>

        <Panel position="bottom-left">
          <Tile variant="elevated" padding="sm" radius="lg" shadow="lg" className="w-56">
            <MiniMap
              nodes={filteredNodes}
              edges={filteredEdges}
              viewport={viewport}
              onNavigate={(point) => {
                const containerWidth = containerSize.width || window.innerWidth;
                const containerHeight = containerSize.height || window.innerHeight;
                setViewport({
                  x: -point.x * viewport.zoom + containerWidth / 2,
                  y: -point.y * viewport.zoom + containerHeight / 2,
                  zoom: viewport.zoom,
                });
              }}
            />
          </Tile>
        </Panel>

        <AnimatePresence>
          {selection.length === 1 && (
            <motion.div
              key={selection[0]}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={reduced ? { duration: 0 } : { duration: 0.2 }}
              className="absolute bottom-4 left-4 z-20"
            >
              <Tile variant="elevated" padding="md" radius="lg" shadow="xl" className="max-w-xs">
                <TileRow gap="sm" align="center">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--color-accent-blue)/15' }}>
                    <Search className="w-4 h-4" style={{ color: 'var(--color-accent-blue)' }} />
                  </div>
                  <span className="text-label font-medium text-fg-primary">Selected Node</span>
                </TileRow>

                <TileList divided dense className="mt-3">
                  <TileListItem
                    clickable
                    icon={<Target className="w-4 h-4" />}
                    onClick={() => centerOnNode(selection[0])}
                  >
                    Focus on node
                  </TileListItem>
                  <TileListItem
                    clickable
                    icon={<Layers className="w-4 h-4" />}
                    onClick={() => {
                      const connected = getConnectedNodes(selection[0], 2);
                      setHighlight(connected);
                    }}
                  >
                    Show connections (2 hops)
                  </TileListItem>
                  <TileListItem
                    clickable
                    icon={<ChevronRight className="w-4 h-4" />}
                    onClick={() => openContext()}
                  >
                    Open details panel
                  </TileListItem>
                </TileList>
              </Tile>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {highlight.length > 0 && selection.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={reduced ? { duration: 0 } : { duration: 0.2 }}
              className="absolute bottom-4 left-4 z-20"
            >
              <Tile variant="elevated" padding="md" radius="lg" shadow="xl" className="max-w-xs border-l-4 border-accent-green">
                <TileRow gap="sm" align="center">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--color-accent-green)/15' }}>
                    <Target className="w-4 h-4" style={{ color: 'var(--color-accent-green)' }} />
                  </div>
                  <span className="text-label font-medium text-fg-primary">{highlight.length} nodes highlighted</span>
                </TileRow>
                <TileAction
                  variant="ghost"
                  size="sm"
                  className="w-full mt-2"
                  icon={<RotateCcw className="w-4 h-4" />}
                  onClick={() => setHighlight([])}
                >
                  Clear highlights
                </TileAction>
              </Tile>
            </motion.div>
          )}
        </AnimatePresence>
      </ReactFlow>
    </div>
  );
});

CanvasLayer.displayName = 'CanvasLayer';