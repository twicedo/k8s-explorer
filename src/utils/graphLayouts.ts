import type { CustomNode, CustomEdge, LayoutAlgorithm } from '../types/graph';

export function applyLayout(
  algorithm: LayoutAlgorithm,
  nodes: CustomNode[],
  edges: CustomEdge[]
): Record<string, { x: number; y: number }> {
  const positions: Record<string, { x: number; y: number }> = {};

  switch (algorithm) {
    case 'force':
      applyForceLayout(nodes, edges, positions);
      break;
    case 'hierarchical':
      applyHierarchicalLayout(nodes, edges, positions);
      break;
    case 'radial':
      applyRadialLayout(nodes, positions);
      break;
    case 'category':
      applyCategoryLayout(nodes, positions);
      break;
    case 'learning-path':
      applyLearningPathLayout(nodes, positions);
      break;
  }

  return positions;
}

function applyForceLayout(
  nodes: CustomNode[],
  edges: CustomEdge[],
  positions: Record<string, { x: number; y: number }>
) {
  const width = 1200;
  const height = 800;
  const centerX = width / 2;
  const centerY = height / 2;

  const adjacency = new Map<string, Set<string>>();

  nodes.forEach(n => adjacency.set(n.id, new Set()));
  edges.forEach(e => {
    adjacency.get(e.source)?.add(e.target);
    adjacency.get(e.target)?.add(e.source);
  });

  const nodePositions = new Map<string, { x: number; y: number }>();
  nodes.forEach((node, i) => {
    const angle = (i / nodes.length) * Math.PI * 2;
    const radius = Math.min(width, height) * 0.3;
    nodePositions.set(node.id, {
      x: centerX + Math.cos(angle) * radius,
      y: centerY + Math.sin(angle) * radius,
    });
  });

  const iterations = 100;
  const k = Math.sqrt((width * height) / nodes.length);
  const temperature = width / 2;

  for (let iter = 0; iter < iterations; iter++) {
    const t = temperature * (1 - iter / iterations);

    const forces = new Map<string, { x: number; y: number }>();
    nodes.forEach(n => forces.set(n.id, { x: 0, y: 0 }));

    nodes.forEach(nodeA => {
      nodes.forEach(nodeB => {
        if (nodeA.id === nodeB.id) return;
        const posA = nodePositions.get(nodeA.id)!;
        const posB = nodePositions.get(nodeB.id)!;
        const dx = posA.x - posB.x;
        const dy = posA.y - posB.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const force = (k * k) / dist;
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;
        const fA = forces.get(nodeA.id)!;
        fA.x += fx;
        fA.y += fy;
      });
    });

    edges.forEach(edge => {
      const posA = nodePositions.get(edge.source)!;
      const posB = nodePositions.get(edge.target)!;
      const dx = posB.x - posA.x;
      const dy = posB.y - posA.y;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      const force = (dist * dist) / k;
      const fx = (dx / dist) * force;
      const fy = (dy / dist) * force;
      const fA = forces.get(edge.source)!;
      const fB = forces.get(edge.target)!;
      fA.x += fx;
      fA.y += fy;
      fB.x -= fx;
      fB.y -= fy;
    });

    nodes.forEach(node => {
      const pos = nodePositions.get(node.id)!;
      const force = forces.get(node.id)!;
      const dist = Math.sqrt(force.x * force.x + force.y * force.y) || 1;
      const limited = Math.min(dist, t);
      pos.x += (force.x / dist) * limited;
      pos.y += (force.y / dist) * limited;

      pos.x = Math.max(50, Math.min(width - 50, pos.x));
      pos.y = Math.max(50, Math.min(height - 50, pos.y));
    });
  }

  nodes.forEach(node => {
    const pos = nodePositions.get(node.id)!;
    positions[node.id] = { x: pos.x, y: pos.y };
  });
}

function applyHierarchicalLayout(
  nodes: CustomNode[],
  edges: CustomEdge[],
  positions: Record<string, { x: number; y: number }>
) {
  const children = new Map<string, string[]>();
  const parents = new Map<string, string[]>();

  nodes.forEach(n => {
    children.set(n.id, []);
    parents.set(n.id, []);
  });

  edges.forEach(e => {
    children.get(e.source)?.push(e.target);
    parents.get(e.target)?.push(e.source);
  });

  const roots = nodes.filter(n => parents.get(n.id)?.length === 0);
  const levels = new Map<string, number>();

  function assignLevels(nodeId: string, level: number) {
    if (levels.has(nodeId) && levels.get(nodeId)! <= level) return;
    levels.set(nodeId, level);
    children.get(nodeId)?.forEach(child => assignLevels(child, level + 1));
  }

  roots.forEach(root => assignLevels(root.id, 0));

  const levelNodes = new Map<number, string[]>();
  levels.forEach((level, nodeId) => {
    if (!levelNodes.has(level)) levelNodes.set(level, []);
    levelNodes.get(level)!.push(nodeId);
  });

  const levelHeight = 150;
  const nodeWidth = 180;

  levelNodes.forEach((nodeIds, level) => {
    const y = 100 + level * levelHeight;
    const totalWidth = (nodeIds.length - 1) * nodeWidth;
    const startX = -totalWidth / 2;

    nodeIds.forEach((nodeId, index) => {
      positions[nodeId] = {
        x: startX + index * nodeWidth,
        y,
      };
    });
  });
}

function applyRadialLayout(
  nodes: CustomNode[],
  positions: Record<string, { x: number; y: number }>
) {
  const depths = new Map<string, number>();

  nodes.forEach(n => depths.set(n.id, n.data.concept.depth));

  const radiusStep = 180;

  const depthGroups = new Map<number, string[]>();
  depths.forEach((depth, nodeId) => {
    if (!depthGroups.has(depth)) depthGroups.set(depth, []);
    depthGroups.get(depth)!.push(nodeId);
  });

  depthGroups.forEach((nodeIds, depth) => {
    const radius = 100 + depth * radiusStep;
    const angleStep = (Math.PI * 2) / nodeIds.length;

    nodeIds.forEach((nodeId, index) => {
      const angle = index * angleStep - Math.PI / 2;
      positions[nodeId] = {
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
      };
    });
  });
}

function applyCategoryLayout(
  nodes: CustomNode[],
  positions: Record<string, { x: number; y: number }>
) {
  const categories = ['core', 'workload', 'network', 'storage', 'config', 'security', 'ops'];

  const categoryGroups = new Map<string, string[]>();
  nodes.forEach(node => {
    const cat = node.data.concept.category;
    if (!categoryGroups.has(cat)) categoryGroups.set(cat, []);
    categoryGroups.get(cat)!.push(node.id);
  });

  const cols = 3;
  const rows = Math.ceil(categories.length / cols);
  const cellWidth = 400;
  const cellHeight = 300;

  categories.forEach((cat, catIndex) => {
    const col = catIndex % cols;
    const row = Math.floor(catIndex / cols);
    const baseX = col * cellWidth - (cols - 1) * cellWidth / 2;
    const baseY = row * cellHeight - (rows - 1) * cellHeight / 2;

    const nodeIds = categoryGroups.get(cat) || [];
    const perRow = Math.ceil(Math.sqrt(nodeIds.length));

    nodeIds.forEach((nodeId, index) => {
      const r = Math.floor(index / perRow);
      const c = index % perRow;
      positions[nodeId] = {
        x: baseX + (c - (perRow - 1) / 2) * 80,
        y: baseY + (r - (Math.ceil(nodeIds.length / perRow) - 1) / 2) * 80,
      };
    });
  });
}

function applyLearningPathLayout(
  nodes: CustomNode[],
  positions: Record<string, { x: number; y: number }>
) {
  const phases = [
    ['container', 'pod', 'node', 'container-runtime'],
    ['cluster', 'control-plane', 'api-server', 'etcd', 'scheduler', 'controller-manager', 'kubelet', 'kube-proxy'],
    ['deployment', 'replicaset', 'statefulset', 'daemonset', 'job', 'cronjob'],
    ['service', 'endpoints', 'ingress', 'ingress-controller', 'networkpolicy', 'cni', 'gateway-api'],
    ['volume', 'pv', 'pvc', 'storageclass'],
    ['configmap', 'secret', 'namespace'],
    ['rbac', 'serviceaccount', 'admission-controller', 'podsecurity', 'networkpolicy'],
    ['hpa', 'vpa', 'cluster-autoscaler', 'metrics-server', 'prometheus', 'operator', 'crd', 'helm', 'kustomize'],
  ];

  const phaseSpacing = 250;
  const nodeSpacing = 80;

  phases.forEach((phaseNodes, phaseIndex) => {
    const baseX = phaseIndex * phaseSpacing - (phases.length - 1) * phaseSpacing / 2;
    const validNodes = phaseNodes.filter(id => nodes.some(n => n.id === id));

    validNodes.forEach((nodeId, index) => {
      positions[nodeId] = {
        x: baseX,
        y: (index - (validNodes.length - 1) / 2) * nodeSpacing,
      };
    });
  });
}

export function interpolateLayout(
  from: Record<string, { x: number; y: number }>,
  to: Record<string, { x: number; y: number }>,
  progress: number
): Record<string, { x: number; y: number }> {
  const result: Record<string, { x: number; y: number }> = {};
  const allKeys = new Set([...Object.keys(from), ...Object.keys(to)]);

  allKeys.forEach(key => {
    const f = from[key] || { x: 0, y: 0 };
    const t = to[key] || { x: 0, y: 0 };
    result[key] = {
      x: f.x + (t.x - f.x) * progress,
      y: f.y + (t.y - f.y) * progress,
    };
  });

  return result;
}