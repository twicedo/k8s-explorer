export interface ConceptNode {
  id: string;
  label: string;
  category: ConceptCategory;
  prerequisites: string[];
  depth: number;
  description: string;
  visualMetaphor: string;
  icon: string;
}

export type ConceptCategory =
  | 'core'
  | 'workload'
  | 'network'
  | 'storage'
  | 'config'
  | 'security'
  | 'ops';

export interface ConceptEdge {
  from: string;
  to: string;
  type: EdgeType;
}

export type EdgeType =
  | 'contains'
  | 'runs-on'
  | 'part-of'
  | 'manages'
  | 'component-of'
  | 'backing-store'
  | 'talks-to'
  | 'managed-by'
  | 'owned-by'
  | 'created-by'
  | 'scheduled-by'
  | 'selected-by'
  | 'tracks'
  | 'exposed-by'
  | 'implemented-by'
  | 'secured-by'
  | 'networked-by'
  | 'meshed-by'
  | 'bound-to'
  | 'mounted-by'
  | 'provisions'
  | 'uses'
  | 'injected-into'
  | 'contains'
  | 'scopes'
  | 'intercepted-by'
  | 'validated-by'
  | 'scaled-by'
  | 'feeds'
  | 'adjusted-by'
  | 'managed-by'
  | 'triggers'
  | 'reports-to'
  | 'serves'
  | 'scraped-by'
  | 'pattern-for'
  | 'enables'
  | 'extends'
  | 'packaged-by'
  | 'templated-by'
  | 'customized-by'
  | 'patched-by'
  | 'evolved-into'
  | 'routed-by';

export interface ConceptGraph {
  nodes: ConceptNode[];
  edges: ConceptEdge[];
}