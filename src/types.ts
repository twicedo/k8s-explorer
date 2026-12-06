export type ConceptCategory =
  | 'core'
  | 'workload'
  | 'network'
  | 'storage'
  | 'config'
  | 'security'
  | 'ops';

export interface Concept {
  id: string;
  label: string;
  category: ConceptCategory;
  prerequisites: string[];
  depth: number;
  description: string;
  visualMetaphor: string;
  icon: string;
}

export interface ConceptEdge {
  from: string;
  to: string;
  type: string;
}

export interface ConceptGraph {
  nodes: Concept[];
  edges: ConceptEdge[];
}

export interface Phase {
  id: string;
  number: number;
  title: string;
  description: string;
  concepts: string[];
  estimatedMinutes: number;
  objectives: string[];
  prerequisites: string[];
}

export const CATEGORY_ORDER: ConceptCategory[] = [
  'core',
  'workload',
  'network',
  'storage',
  'config',
  'security',
  'ops',
];

export const CATEGORY_LABELS: Record<ConceptCategory, string> = {
  core: 'Core',
  workload: 'Workloads',
  network: 'Networking',
  storage: 'Storage',
  config: 'Config',
  security: 'Security',
  ops: 'Operations',
};
