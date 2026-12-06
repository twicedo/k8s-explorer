import type { Node, Edge } from 'reactflow';
import type { ConceptNode, ConceptEdge, ConceptCategory } from './concept';

export type Viewport = {
  x: number;
  y: number;
  zoom: number;
};

export { type ConceptCategory } from './concept';

export interface GraphNodeData {
  concept: ConceptNode;
  isExpanded?: boolean;
  status?: 'running' | 'pending' | 'failed' | 'unknown';
  metadata?: Record<string, unknown>;
}

export interface GraphEdgeData {
  conceptEdge: ConceptEdge;
  animated?: boolean;
  style?: React.CSSProperties;
}

export type CustomNode = Node<GraphNodeData>;
export type CustomEdge = Edge<GraphEdgeData>;

export type LayoutAlgorithm = 'force' | 'hierarchical' | 'radial' | 'category' | 'learning-path';

export interface GraphFilters {
  categories: ConceptCategory[];
  searchQuery: string;
  depth: number;
}

export interface GraphActions {
  setNodes: (nodes: CustomNode[]) => void;
  setEdges: (edges: CustomEdge[]) => void;
  setViewport: (viewport: Viewport) => void;
  setLayout: (layout: LayoutAlgorithm) => void;
  setSelection: (selection: string[]) => void;
  toggleSelection: (nodeId: string) => void;
  setHighlight: (highlight: string[]) => void;
  setFilterCategories: (categories: ConceptCategory[]) => void;
  toggleFilterCategory: (category: ConceptCategory) => void;
  setSearchQuery: (query: string) => void;
  setDepth: (depth: number) => void;
  setAnimationSpeed: (speed: number) => void;
  expandNode: (nodeId: string) => void;
  collapseNode: (nodeId: string) => void;
  resetGraph: () => void;
  getFilteredNodes: () => CustomNode[];
  getFilteredEdges: () => CustomEdge[];
  getConnectedNodes: (nodeId: string, hops?: number) => string[];
  setHoveredNodeId: (id: string | null) => void;
  setPinnedTooltip: (pinned: boolean) => void;
  centerOnNode: (nodeId: string) => void;
  visitNode: (nodeId: string) => void;
}

export type GraphState = {
  nodes: CustomNode[];
  edges: CustomEdge[];
  layout: LayoutAlgorithm;
  viewport: Viewport;
  selection: string[];
  highlight: string[];
  filters: GraphFilters;
  animationSpeed: number;
  focusedNodeId: string | null;
  hoveredNodeId: string | null;
  pinnedTooltip: boolean;
  focusNode: (nodeId: string) => void;
} & GraphActions;

export interface LayoutPositions {
  [nodeId: string]: { x: number; y: number };
}