import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { persist, createJSONStorage } from 'zustand/middleware';
import { applyNodeChanges, applyEdgeChanges, type NodeChange, type EdgeChange } from 'reactflow';
import type { GraphState, CustomNode, CustomEdge, LayoutAlgorithm } from '../types/graph';
import type { ConceptCategory } from '../types/concept';
import type { ConceptNode, ConceptEdge } from '../types/concept';
import conceptsData from '../data/concepts.json';
import layoutsData from '../data/layouts.json';
import { applyLayout } from '../utils/graphLayouts';

const { nodes: conceptNodes, edges: conceptEdges } = conceptsData as { nodes: ConceptNode[]; edges: ConceptEdge[] };
const { layouts } = layoutsData as { layouts: Array<{ id: LayoutAlgorithm; algorithm: string }> };

function createInitialNodes(): CustomNode[] {
  return conceptNodes.map((concept, index) => ({
    id: concept.id,
    type: 'conceptNode',
    position: { x: (index % 8) * 200, y: Math.floor(index / 8) * 150 },
    data: { concept },
  }));
}

function createInitialEdges(): CustomEdge[] {
  return conceptEdges.map((edge, index) => ({
    id: `edge-${edge.from}-${edge.to}-${index}`,
    source: edge.from,
    target: edge.to,
    type: 'conceptEdge',
    data: { conceptEdge: edge, animated: false },
  }));
}

const initialLayout = layouts[0]?.id || 'force';

export const useGraphStore = create<GraphState>()(
  persist(
    immer((set, get) => ({
      nodes: createInitialNodes(),
      edges: createInitialEdges(),
      layout: initialLayout,
      viewport: { x: 0, y: 0, zoom: 1 },
      selection: [],
      highlight: [],
      focusedNodeId: null,
      hoveredNodeId: null,
      pinnedTooltip: false,
      filters: {
        categories: ['core', 'workload', 'network', 'storage', 'config', 'security', 'ops'],
        searchQuery: '',
        depth: 5,
      },
      animationSpeed: 1,

      setNodes: (nodesOrChanges: NodeChange[] | CustomNode[]) => set((state) => {
        if (nodesOrChanges.length > 0 && 'position' in nodesOrChanges[0]) {
          state.nodes = nodesOrChanges as CustomNode[];
        } else {
          state.nodes = applyNodeChanges(nodesOrChanges as NodeChange[], state.nodes);
        }
      }),
      setEdges: (edgesOrChanges: EdgeChange[] | CustomEdge[]) => set((state) => {
        if (edgesOrChanges.length > 0 && 'source' in edgesOrChanges[0]) {
          state.edges = edgesOrChanges as CustomEdge[];
        } else {
          state.edges = applyEdgeChanges(edgesOrChanges as EdgeChange[], state.edges);
        }
      }),

      setViewport: (viewport: GraphState['viewport']) => set({ viewport }),

      setLayout: (layout: LayoutAlgorithm) => set((state) => {
        state.layout = layout;
        const positions = applyLayout(layout, state.nodes, state.edges);
        state.nodes.forEach((node: CustomNode) => {
          const pos = positions[node.id];
          if (pos) node.position = pos;
        });
      }),

      setSelection: (selection: string[]) => set({ selection }),
      toggleSelection: (nodeId: string) => set((state) => {
        const idx = state.selection.indexOf(nodeId);
        if (idx >= 0) state.selection.splice(idx, 1);
        else state.selection.push(nodeId);
      }),

      setHighlight: (highlight: string[]) => set({ highlight }),

      setFilterCategories: (categories: ConceptCategory[]) => set((state) => {
        state.filters.categories = categories;
      }),
      toggleFilterCategory: (category: ConceptCategory) => set((state) => {
        const idx = state.filters.categories.indexOf(category);
        if (idx >= 0) state.filters.categories.splice(idx, 1);
        else state.filters.categories.push(category);
      }),

      setSearchQuery: (query: string) => set((state) => {
        state.filters.searchQuery = query;
      }),

      setDepth: (depth: number) => set((state) => {
        state.filters.depth = Math.max(0, Math.min(5, depth));
      }),

      setAnimationSpeed: (speed: number) => set({ animationSpeed: Math.max(0.1, Math.min(3, speed)) }),

      expandNode: (nodeId: string) => set((state) => {
        const node = state.nodes.find((n: CustomNode) => n.id === nodeId);
        if (node) node.data.isExpanded = true;
      }),

      collapseNode: (nodeId: string) => set((state) => {
        const node = state.nodes.find((n: CustomNode) => n.id === nodeId);
        if (node) node.data.isExpanded = false;
      }),

      resetGraph: () => set((state) => {
        state.nodes = createInitialNodes();
        state.edges = createInitialEdges();
        state.viewport = { x: 0, y: 0, zoom: 1 };
        state.selection = [];
        state.highlight = [];
        state.layout = initialLayout;
      }),

      focusNode: (nodeId: string) => set((state) => {
        state.focusedNodeId = nodeId;
      }),

      setHoveredNodeId: (id: string | null) => set({ hoveredNodeId: id }),
      setPinnedTooltip: (pinned: boolean) => set({ pinnedTooltip: pinned }),
      
      centerOnNode: (nodeId: string) => {
        const { nodes, viewport, setViewport } = get();
        const node = nodes.find(n => n.id === nodeId);
        if (!node) return;
        const containerWidth = window.innerWidth - 320;
        const containerHeight = window.innerHeight - 120;
        setViewport({
          x: -node.position.x * viewport.zoom + containerWidth / 2,
          y: -node.position.y * viewport.zoom + containerHeight / 2,
          zoom: viewport.zoom,
        });
      },

      visitNode: () => {
        // Could add visited node tracking here
      },

      getFilteredNodes: () => {
        const { nodes, filters } = get();
        return nodes.filter(node => {
          if (!filters.categories.includes(node.data.concept.category)) return false;
          if (node.data.concept.depth > filters.depth) return false;
          if (filters.searchQuery) {
            const q = filters.searchQuery.toLowerCase();
            if (!node.data.concept.label.toLowerCase().includes(q) &&
                !node.data.concept.description.toLowerCase().includes(q)) {
              return false;
            }
          }
          return true;
        });
      },

      getFilteredEdges: () => {
        const { edges, nodes, filters } = get();
        const visibleNodeIds = new Set(nodes.filter(n => {
          if (!filters.categories.includes(n.data.concept.category)) return false;
          if (n.data.concept.depth > filters.depth) return false;
          if (filters.searchQuery) {
            const q = filters.searchQuery.toLowerCase();
            if (!n.data.concept.label.toLowerCase().includes(q) &&
                !n.data.concept.description.toLowerCase().includes(q)) {
              return false;
            }
          }
          return true;
        }).map(n => n.id));
        return edges.filter(e => visibleNodeIds.has(e.source) && visibleNodeIds.has(e.target));
      },

      getConnectedNodes: (nodeId: string, hops = 1) => {
        const { edges } = get();
        const connected = new Set<string>([nodeId]);
        let current = [nodeId];

        for (let i = 0; i < hops; i++) {
          const next: string[] = [];
          current.forEach(id => {
            edges.forEach(edge => {
              if (edge.source === id && !connected.has(edge.target)) {
                connected.add(edge.target);
                next.push(edge.target);
              }
              if (edge.target === id && !connected.has(edge.source)) {
                connected.add(edge.source);
                next.push(edge.source);
              }
            });
          });
          current = next;
        }

        return Array.from(connected);
      },
    })),
    {
      name: 'k8s-explorer-graph',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        layout: state.layout,
        viewport: state.viewport,
        filters: state.filters,
        animationSpeed: state.animationSpeed,
      }),
    }
  )
);