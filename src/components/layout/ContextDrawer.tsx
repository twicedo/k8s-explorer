import { memo, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, FileCode, List, GitBranch, Copy, Download } from 'lucide-react';
import { useGraphStore } from '../../store/useGraphStore';
import { useUIStore } from '../../store/useUIStore';
import { useLayout } from './AppLayout';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { copyToClipboard, downloadJSON } from '../../utils/helpers';
import type { ConceptNode } from '../../types/concept';
import { Tile, TileHeader, TileSection, TileRow, TileAction, TileList, TileListItem, TileGrid } from '../ui/TileContent';

const tabs = [
  { id: 'details', label: 'Details', icon: List },
  { id: 'yaml', label: 'YAML', icon: FileCode },
  { id: 'graph', label: 'Graph', icon: GitBranch },
] as const;

export const ContextDrawer = memo(function ContextDrawer() {
  const { nodes, getConnectedNodes } = useGraphStore();
  const { selectedNodeId, activeTab, setActiveTab } = useUIStore();
  const { closeContext } = useLayout();
  const reduced = useReducedMotion();
  const [width, setWidth] = useState(360);

  const selectedNode = useMemo(() =>
    nodes.find(n => n.id === selectedNodeId),
    [nodes, selectedNodeId]
  );

  const concept = selectedNode?.data?.concept;

  if (!concept) return null;

  const generateYAML = (node: ConceptNode) => {
    return `# ${node.label}
apiVersion: v1
kind: ${node.category.charAt(0).toUpperCase() + node.category.slice(1)}
metadata:
  name: ${node.id}
  labels:
    k8s-explorer/category: ${node.category}
    k8s-explorer/depth: "${node.depth}"
spec:
  # ${node.description}
  # Visual metaphor: ${node.visualMetaphor}
  prerequisites:
${node.prerequisites.map(p => `    - ${p}`).join('\n') || '    # None'}
`;
  };

  const handleResize = (e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = width;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const newWidth = Math.max(280, Math.min(600, startWidth + (startX - moveEvent.clientX)));
      setWidth(newWidth);
    };

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const getCategoryColor = (category: string): string => {
    const colors: Record<string, string> = {
      core: 'var(--color-node-core)',
      workload: 'var(--color-node-workload)',
      network: 'var(--color-node-network)',
      storage: 'var(--color-node-storage)',
      config: 'var(--color-node-config)',
      security: 'var(--color-node-security)',
      ops: 'var(--color-node-ops)',
    };
    return colors[category] || 'var(--color-accent-blue)';
  };

  const getCategoryIcon = (category: string): string => {
    const icons: Record<string, string> = {
      core: '⚙️',
      workload: '🚀',
      network: '🌐',
      storage: '💾',
      config: '📄',
      security: '🔒',
      ops: '📊',
    };
    return icons[category] || '⬢';
  };

  return (
    <AnimatePresence>
      <motion.aside
        className="fixed right-0 top-[var(--header-height)] bottom-0 flex flex-col glass border-l border-border-subtle z-[var(--z-sidebar)]"
        style={{ width }}
        initial={{ x: width }}
        animate={{ x: 0 }}
        exit={{ x: width }}
        transition={reduced ? { duration: 0 } : { duration: 200, ease: [0.19, 1, 0.22, 1] }}
      >
        <Tile variant="ghost" padding="md" radius="none" className="border-b border-border-subtle flex-shrink-0">
          <TileHeader
            title={concept.label}
            subtitle={concept.category}
            icon={<span className="text-2xl">{getCategoryIcon(concept.category)}</span>}
            action={
              <div className="flex items-center gap-1">
                <TileAction variant="ghost" size="sm" icon={<Download className="w-4 h-4" />} onClick={() => downloadJSON(concept, `${concept.id}.json`)} title="Download JSON" />
                <TileAction variant="ghost" size="sm" icon={<Copy className="w-4 h-4" />} onClick={() => copyToClipboard(generateYAML(concept))} title="Copy YAML" />
                <TileAction variant="ghost" size="sm" icon={<X className="w-4 h-4" />} onClick={closeContext} title="Close panel" />
              </div>
            }
          />
        </Tile>

        <div className="flex border-b border-border-subtle overflow-x-auto px-2">
          {tabs.map(({ id, label, icon: Icon }) => (
            <TileAction
              key={id}
              variant={activeTab === id ? 'primary' : 'ghost'}
              size="sm"
              icon={<Icon className="w-4 h-4" />}
              onClick={() => setActiveTab(id)}
              className="tab-pill"
            >
              {label}
            </TileAction>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            className="flex-1 overflow-y-auto p-4"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={reduced ? { duration: 0 } : { duration: 150 }}
          >
            {activeTab === 'details' && (
              <div className="space-y-6">
                <Tile variant="ghost" padding="none">
                  <TileSection title="Description">
                    <p className="text-body text-fg-secondary leading-relaxed">{concept.description}</p>
                  </TileSection>

                  <TileSection title="Visual Metaphor">
                    <p className="text-body text-fg-secondary italic">"{concept.visualMetaphor}"</p>
                  </TileSection>

                  <TileSection title="Depth Level">
                    <TileRow gap="sm" align="center">
                      <div className="flex-1 h-2 bg-bg-primary rounded-full overflow-hidden">
                        <motion.div
                          className="h-full rounded-full"
                          style={{ background: 'var(--color-accent-blue)' }}
                          initial={{ width: 0 }}
                          animate={{ width: `${(concept.depth / 5) * 100}%` }}
                          transition={reduced ? { duration: 0 } : { duration: 500, delay: 200 }}
                        />
                      </div>
                      <span className="text-body-sm text-fg-muted w-16 text-right">Level {concept.depth}</span>
                    </TileRow>
                  </TileSection>

                  {concept.prerequisites.length > 0 && (
                    <TileSection title="Prerequisites">
                      <TileList divided dense>
                        {concept.prerequisites.map(prereq => {
                          const prereqNode = nodes.find(n => n.data?.concept?.id === prereq);
                          return (
                            <TileListItem
                              key={prereq}
                              clickable
                              icon={<span className="text-base">{prereqNode?.data?.concept?.icon || '⬢'}</span>}
                              onClick={() => {
                                useGraphStore.getState().setSelection([prereq]);
                                useUIStore.getState().setSelectedNodeId(prereq);
                                useUIStore.getState().setDetailPanelOpen(true);
                              }}
                            >
                              {prereq}
                            </TileListItem>
                          );
                        })}
                      </TileList>
                    </TileSection>
                  )}

                  <TileSection title="Related Concepts">
                    <TileGrid columns={2} gap="sm">
                      {getConnectedNodes(concept.id, 1).slice(1, 11).map(relatedId => {
                        const relatedNode = nodes.find(n => n.id === relatedId);
                        if (!relatedNode) return null;
                        return (
                          <Tile
                            key={relatedId}
                            variant="interactive"
                            padding="sm"
                            radius="md"
                            onClick={() => {
                              useGraphStore.getState().setSelection([relatedId]);
                              useUIStore.getState().setSelectedNodeId(relatedId);
                              useUIStore.getState().setDetailPanelOpen(true);
                            }}
                          >
                            <TileRow gap="sm" align="center">
                              <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: `${getCategoryColor(relatedNode.data?.concept?.category)}/20` }}>
                                {getCategoryIcon(relatedNode.data?.concept?.category)}
                              </div>
                              <span className="text-body-sm truncate">{relatedNode.data?.concept?.label}</span>
                            </TileRow>
                          </Tile>
                        );
                      })}
                    </TileGrid>
                  </TileSection>
                </Tile>
              </div>
            )}

            {activeTab === 'yaml' && (
              <Tile variant="ghost" padding="none" className="h-full flex flex-col">
                <div className="relative flex-1">
                  <pre className="panel-card p-4 text-mono-sm overflow-x-auto h-full font-mono">
                    <code>{generateYAML(concept)}</code>
                  </pre>
                  <TileAction
                    variant="ghost"
                    size="sm"
                    icon={<Copy className="w-4 h-4" />}
                    onClick={() => copyToClipboard(generateYAML(concept))}
                    className="absolute top-2 right-2"
                    title="Copy to clipboard"
                  />
                </div>
              </Tile>
            )}

            {activeTab === 'graph' && (
              <Tile variant="ghost" padding="none">
                <TileSection title="1-Hop Connections">
                  <TileList divided dense>
                    {getConnectedNodes(concept.id, 1).slice(1).map(relatedId => {
                      const relatedNode = nodes.find(n => n.id === relatedId);
                      if (!relatedNode) return null;
                      return (
                        <TileListItem
                          key={relatedId}
                          clickable
                          icon={
                            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${getCategoryColor(relatedNode.data?.concept?.category)}/20` }}>
                              {getCategoryIcon(relatedNode.data?.concept?.category)}
                            </div>
                          }
                          onClick={() => {
                            useGraphStore.getState().setSelection([relatedId]);
                            useUIStore.getState().setSelectedNodeId(relatedId);
                            useUIStore.getState().setDetailPanelOpen(true);
                          }}
                        >
                          <div>
                            <div className="text-body font-medium truncate">{relatedNode.data?.concept?.label}</div>
                            <span className="text-body-sm text-fg-muted capitalize">{relatedNode.data?.concept?.category}</span>
                          </div>
                        </TileListItem>
                      );
                    })}
                  </TileList>
                </TileSection>

                <TileSection title={`2-Hop Connections (${getConnectedNodes(concept.id, 2).length - 1})`}>
                  <p className="text-body-sm text-fg-muted">Use the graph view to explore deeper connections</p>
                </TileSection>
              </Tile>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="absolute left-0 top-0 bottom-0 w-1 cursor-col-resize bg-transparent hover:bg-accent-blue/20" onMouseDown={handleResize} />
      </motion.aside>
    </AnimatePresence>
  );
});

ContextDrawer.displayName = 'ContextDrawer';