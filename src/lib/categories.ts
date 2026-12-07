import type { ConceptCategory } from '../types';

export const CATEGORY_COLORS: Record<ConceptCategory, string> = {
  core: 'var(--cat-core)',
  workload: 'var(--cat-workload)',
  network: 'var(--cat-network)',
  storage: 'var(--cat-storage)',
  config: 'var(--cat-config)',
  security: 'var(--cat-security)',
  ops: 'var(--cat-ops)',
};

export function catColor(category: ConceptCategory): string {
  return CATEGORY_COLORS[category] ?? 'var(--accent)';
}

export function catBg(category: ConceptCategory): string {
  return `color-mix(in srgb, ${catColor(category)} 14%, transparent)`;
}

export function humanizeEdgeType(type: string): string {
  return type.replace(/-/g, ' ');
}
