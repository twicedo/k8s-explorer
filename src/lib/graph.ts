import type { Concept, ConceptEdge, ConceptGraph } from '../types';
import conceptsData from '../data/concepts.json';

export const graph = conceptsData as ConceptGraph;

export const concepts: Concept[] = graph.nodes;
export const conceptEdges: ConceptEdge[] = graph.edges;

export const conceptById = new Map(concepts.map((c) => [c.id, c]));

export function prerequisiteIdsOf(id: string): string[] {
  return conceptById.get(id)?.prerequisites ?? [];
}

export function relatedEdgesOf(id: string): ConceptEdge[] {
  return conceptEdges.filter((e) => e.from === id || e.to === id);
}

export interface LayoutPosition {
  x: number;
  y: number;
}

const NODE_WIDTH = 190;
const NODE_HEIGHT = 56;
const COL_GAP = 90;
const ROW_GAP = 28;

export function computeConceptLayout(): Record<string, LayoutPosition> {
  const positions: Record<string, LayoutPosition> = {};
  const columns = new Map<number, Concept[]>();

  for (const concept of concepts) {
    const list = columns.get(concept.depth) ?? [];
    list.push(concept);
    columns.set(concept.depth, list);
  }

  const depths = [...columns.keys()].sort((a, b) => a - b);

  depths.forEach((depth, colIndex) => {
    const column = columns.get(depth)!;
    column.sort((a, b) => a.category.localeCompare(b.category) || a.label.localeCompare(b.label));
    const x = colIndex * (NODE_WIDTH + COL_GAP);
    column.forEach((concept, rowIndex) => {
      positions[concept.id] = {
        x,
        y: rowIndex * (NODE_HEIGHT + ROW_GAP),
      };
    });
  });

  return positions;
}

export function conceptMatchesSearch(concept: Concept, query: string): boolean {
  if (!query) return true;
  const q = query.toLowerCase();
  return concept.label.toLowerCase().includes(q) || concept.description.toLowerCase().includes(q);
}
