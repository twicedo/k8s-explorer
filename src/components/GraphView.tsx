import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  applyNodeChanges,
  type Edge,
  type Node,
  type NodeChange,
  useReactFlow,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Maximize2, MousePointerClick, Share2 } from 'lucide-react';
import { FlowNode, type FlowNodeData } from './FlowNode';
import { useAppStore } from '../store/useAppStore';
import { cn } from '../lib/cn';
import { useProgressStore } from '../store/useProgressStore';
import { catColor, humanizeEdgeType } from '../lib/categories';
import {
  conceptEdges,
  conceptMatchesSearch,
  concepts,
  computeRadialLayout,
} from '../lib/graph';

const nodeTypes = { concept: FlowNode };

function Flow() {
  const selectedId = useAppStore((s) => s.selectedId);
  const search = useAppStore((s) => s.search);
  const activeCategories = useAppStore((s) => s.activeCategories);
  const focusToken = useAppStore((s) => s.focusToken);
  const selectConcept = useAppStore((s) => s.selectConcept);
  const showAllEdges = useAppStore((s) => s.showAllEdges);
  const visited = useProgressStore((s) => s.visited);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const { setCenter, fitView } = useReactFlow();
  const positionsRef = useRef(computeRadialLayout());

  const visibleIds = useMemo(
    () =>
      new Set(
        concepts
          .filter(
            (c) =>
              activeCategories.includes(c.category) && conceptMatchesSearch(c, search)
          )
          .map((c) => c.id)
      ),
    [activeCategories, search]
  );

  const visitedSet = useMemo(() => new Set(visited), [visited]);

  const [nodes, setNodes] = useState<Node<FlowNodeData>[]>(() =>
    concepts.map((concept) => ({
      id: concept.id,
      type: 'concept',
      position: positionsRef.current[concept.id],
      data: { concept, visited: false, dimmed: false },
    }))
  );

  useEffect(() => {
    setNodes((prev) =>
      prev.map((node) => {
        const concept = node.data.concept;
        return {
          ...node,
          hidden: !visibleIds.has(concept.id),
          data: {
            ...node.data,
            visited: visitedSet.has(concept.id),
            dimmed: search !== '' && !conceptMatchesSearch(concept, search),
          },
        };
      })
    );
  }, [visibleIds, visitedSet, search]);

  const activeId = selectedId ?? hoveredId;

  const edges = useMemo<Edge[]>(() => {
    const list = conceptEdges.filter((e) => visibleIds.has(e.from) && visibleIds.has(e.to));
    if (!activeId && !showAllEdges) return [];
    return list
      .filter((e) => showAllEdges || e.from === activeId || e.to === activeId)
      .map((e) => {
        const outgoing = e.from === activeId;
        const active = activeId !== null && (outgoing || e.to === activeId);
        return {
          id: `${e.from}-${e.type}-${e.to}`,
          source: e.from,
          target: e.to,
          type: 'default',
          animated: active,
          label: active ? `${outgoing ? '→' : '←'} ${humanizeEdgeType(e.type)}` : undefined,
          style: {
            stroke: !active
              ? 'var(--edge)'
              : outgoing
                ? 'var(--accent)'
                : 'var(--edge-in)',
            strokeWidth: active ? 2 : 1.25,
            opacity: active ? 1 : 0.6,
          },
        };
      });
  }, [visibleIds, activeId, showAllEdges]);

  const onNodesChange = useCallback((changes: NodeChange[]) => {
    for (const change of changes) {
      if (change.type === 'position' && change.position) {
        positionsRef.current[change.id] = change.position;
      }
    }
    setNodes((nds) => applyNodeChanges(changes, nds));
  }, []);

  useEffect(() => {
    if (!focusToken) return;
    const id = useAppStore.getState().selectedId;
    if (!id) return;
    const pos = positionsRef.current[id];
    if (pos) {
      setCenter(pos.x + 80, pos.y + 26, { zoom: 0.9, duration: 400 });
    }
  }, [focusToken, setCenter]);

  useEffect(() => {
    const t = setTimeout(() => fitView({ padding: 0.12, duration: 400 }), 50);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleNodeClick = useCallback(
    (_: unknown, node: Node<FlowNodeData>) => {
      selectConcept(node.id);
    },
    [selectConcept]
  );

  const nodeColor = useCallback(
    (node: Node) => catColor((node.data as FlowNodeData).concept.category),
    []
  );

  const hasVisibleNodes = visibleIds.size > 0;

  return (
    <div className="relative flex-1">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onNodeClick={handleNodeClick}
        onNodeMouseEnter={(_, node) => setHoveredId(node.id)}
        onNodeMouseLeave={() => setHoveredId(null)}
        onPaneClick={() => selectConcept(null)}
        minZoom={0.15}
        maxZoom={1.5}
        proOptions={{ hideAttribution: true }}
        nodesConnectable={false}
        deleteKeyCode={null}
      >
        <Background variant={BackgroundVariant.Dots} gap={24} size={1.5} color="var(--line-strong)" />
        <Controls showInteractive={false} position="bottom-right" />
        <MiniMap
          pannable
          zoomable
          nodeColor={nodeColor}
          nodeStrokeWidth={0}
          nodeBorderRadius={4}
          maskColor="color-mix(in srgb, var(--bg) 65%, transparent)"
          style={{
            width: 150,
            height: 100,
            border: '1px solid var(--line)',
            borderRadius: 8,
            background: 'var(--bg-raised)',
            overflow: 'hidden',
          }}
        />
      </ReactFlow>

      <div className="absolute right-3 top-3 z-10 flex gap-1.5">
        <button
          onClick={() => useAppStore.getState().toggleShowAllEdges()}
          className={cn(
            'rounded-md border border-line bg-raised p-2 shadow-sm transition-colors hover:bg-overlay hover:text-fg',
            showAllEdges ? 'text-accent' : 'text-fg-muted'
          )}
          title={showAllEdges ? 'Hide connections (show on hover/select)' : 'Show all connections'}
        >
          <Share2 className="h-4 w-4" />
        </button>
        <button
          onClick={() => fitView({ padding: 0.12, duration: 400 })}
          className="rounded-md border border-line bg-raised p-2 text-fg-muted shadow-sm transition-colors hover:bg-overlay hover:text-fg"
          title="Fit whole map in view"
        >
          <Maximize2 className="h-4 w-4" />
        </button>
      </div>

      {!hasVisibleNodes && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="flex flex-col items-center gap-2 text-fg-subtle">
            <MousePointerClick className="h-8 w-8" />
            <p className="text-sm">No concepts match the current filters</p>
          </div>
        </div>
      )}
    </div>
  );
}

export function GraphView() {
  return (
    <ReactFlowProvider>
      <Flow />
    </ReactFlowProvider>
  );
}
