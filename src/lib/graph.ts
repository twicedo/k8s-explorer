import type { Concept, ConceptEdge, ConceptGraph } from '../types';
import { CATEGORY_ORDER } from '../types';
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

const NODE_WIDTH = 160;
const NODE_HEIGHT = 52;
const ARC_SPACING = 170;
const RING_GAP = 160;
const MIN_RADIUS = 170;

export function computeRadialLayout(): Record<string, LayoutPosition> {
  const positions: Record<string, LayoutPosition> = {};
  const rings = new Map<number, Concept[]>();

  for (const concept of concepts) {
    const list = rings.get(concept.depth) ?? [];
    list.push(concept);
    rings.set(concept.depth, list);
  }

  const catIndex = new Map(CATEGORY_ORDER.map((c, i) => [c, i]));
  const depths = [...rings.keys()].sort((a, b) => a - b);
  let prevRadius = 0;

  depths.forEach((depth, ringIdx) => {
    const ring = rings.get(depth)!.sort(
      (a, b) =>
        (catIndex.get(a.category) ?? 0) - (catIndex.get(b.category) ?? 0) ||
        a.label.localeCompare(b.label)
    );

    if (depth === 0) {
      const [root] = ring;
      positions[root.id] = { x: -NODE_WIDTH / 2, y: -NODE_HEIGHT / 2 };
      return;
    }

    const count = ring.length;
    const radius = Math.max(
      (count * ARC_SPACING) / (2 * Math.PI),
      prevRadius + RING_GAP,
      MIN_RADIUS
    );
    const offset = ringIdx * 2.4;

    ring.forEach((concept, i) => {
      const angle = offset + (i * 2 * Math.PI) / count - Math.PI / 2;
      positions[concept.id] = {
        x: Math.cos(angle) * radius - NODE_WIDTH / 2,
        y: Math.sin(angle) * radius - NODE_HEIGHT / 2,
      };
    });

    prevRadius = radius;
  });

  return positions;
}

export function conceptMatchesSearch(concept: Concept, query: string): boolean {
  if (!query) return true;
  const q = query.toLowerCase();
  return concept.label.toLowerCase().includes(q) || concept.description.toLowerCase().includes(q);
}
