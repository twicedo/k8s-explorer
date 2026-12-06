import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  BackgroundVariant,
  Controls,
  applyNodeChanges,
  type Edge,
  type Node,
  type NodeChange,
  useReactFlow,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { MousePointerClick } from 'lucide-react';
import { FlowNode, type FlowNodeData } from './FlowNode';
import { useAppStore } from '../store/useAppStore';
import { useProgressStore } from '../store/useProgressStore';
import { humanizeEdgeType } from '../lib/categories';
import {
  conceptEdges,
  conceptMatchesSearch,
  concepts,
  computeConceptLayout,
} from '../lib/graph';

const nodeTypes = { concept: FlowNode };

function Flow() {
  const selectedId = useAppStore((s) => s.selectedId);
  const search = useAppStore((s) => s.search);
  const activeCategories = useAppStore((s) => s.activeCategories);
  const focusToken = useAppStore((s) => s.focusToken);
  const selectConcept = useAppStore((s) => s.selectConcept);
  const visited = useProgressStore((s) => s.visited);

  const { setCenter, fitView } = useReactFlow();
  const positionsRef = useRef(computeConceptLayout());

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

  const edges = useMemo<Edge[]>(
    () =>
      conceptEdges
        .filter((e) => visibleIds.has(e.from) && visibleIds.has(e.to))
        .map((e) => {
          const active = selectedId === e.from || selectedId === e.to;
          return {
            id: `${e.from}-${e.type}-${e.to}`,
            source: e.from,
            target: e.to,
            type: 'smoothstep',
            animated: active,
            label: active ? humanizeEdgeType(e.type) : undefined,
            style: {
              stroke: active ? 'var(--accent)' : 'var(--edge)',
              strokeWidth: active ? 2 : 1.5,
            },
          };
        }),
    [visibleIds, selectedId]
  );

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
      setCenter(pos.x + 95, pos.y + 28, { zoom: 1.05, duration: 400 });
    }
  }, [focusToken, setCenter]);

  useEffect(() => {
    const t = setTimeout(() => fitView({ padding: 0.15, duration: 400 }), 50);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleNodeClick = useCallback(
    (_: unknown, node: Node<FlowNodeData>) => {
      selectConcept(node.id);
    },
    [selectConcept]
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
        onPaneClick={() => selectConcept(null)}
        minZoom={0.2}
        maxZoom={1.6}
        proOptions={{ hideAttribution: true }}
        nodesConnectable={false}
        deleteKeyCode={null}
      >
        <Background variant={BackgroundVariant.Dots} gap={24} size={1.5} color="var(--line-strong)" />
        <Controls showInteractive={false} position="bottom-right" />
      </ReactFlow>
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
