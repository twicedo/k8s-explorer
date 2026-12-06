import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronRight, FileCode, List, GitBranch, Copy, Download } from 'lucide-react';
import { useGraphStore } from '../../store/useGraphStore';
import { useUIStore } from '../../store/useUIStore';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { cn, copyToClipboard, downloadJSON, getCategoryColor, getCategoryIcon } from '../../utils/helpers';
import type { ConceptNode } from '../../types/concept';

const tabs = [
  { id: 'details', label: 'Details', icon: List },
  { id: 'yaml', label: 'YAML', icon: FileCode },
  { id: 'graph', label: 'Graph', icon: GitBranch },
] as const;

export function ContextPanel() {
  const { nodes, getConnectedNodes } = useGraphStore();
  const { selectedNodeId, detailPanelOpen, setDetailPanelOpen, activeTab, setActiveTab } = useUIStore();
  const reduced = useReducedMotion();
  const [width, setWidth] = useState(360);

  const selectedNode = useMemo(() =>
    nodes.find(n => n.id === selectedNodeId),
    [nodes, selectedNodeId]
  );

  const concept = selectedNode?.data?.concept;

  if (!detailPanelOpen || !concept) return null;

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

  return (
    <AnimatePresence>
      <motion.aside
        className="fixed right-0 top-0 bottom-0 flex flex-col glass border-l border-border-subtle z-[var(--z-sidebar)]"
        style={{ width }}
        initial={{ x: width }}
        animate={{ x: 0 }}
        exit={{ x: width }}
        transition={reduced ? { duration: 0 } : { duration: 200, ease: [0.19, 1, 0.22, 1] }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border-subtle">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: `${getCategoryColor(concept.category)}/20` }}>
              {getCategoryIcon(concept.category)}
            </div>
            <div className="min-w-0">
              <h3 className="text-h3 font-semibold text-fg-primary truncate max-w-[200px]">{concept.label}</h3>
              <span className="text-label text-fg-muted capitalize">{concept.category}</span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => downloadJSON(concept, `${concept.id}.json`)}
              className="btn-icon"
              title="Download JSON"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={() => copyToClipboard(generateYAML(concept))}
              className="btn-icon"
              title="Copy YAML"
            >
              <Copy className="w-4 h-4" />
            </button>
            <button
              onClick={() => setDetailPanelOpen(false)}
              className="btn-icon"
              title="Close panel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border-subtle overflow-x-auto">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={cn(
                'tab',
                activeTab === id ? 'tab-active' : 'tab-inactive'
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            className="flex-1 overflow-y-auto p-4"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={reduced ? { duration: 0 } : { duration: 150 }}
          >
            {/* Details Tab */}
            {activeTab === 'details' && (
              <div className="space-y-6">
                <div>
                  <h4 className="text-label text-fg-muted mb-2">Description</h4>
                  <p className="text-body text-fg-secondary leading-relaxed">{concept.description}</p>
                </div>

                <div>
                  <h4 className="text-label text-fg-muted mb-2">Visual Metaphor</h4>
                  <p className="text-body text-fg-secondary italic">"{concept.visualMetaphor}"</p>
                </div>

                <div>
                  <h4 className="text-label text-fg-muted mb-2">Depth Level</h4>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-bg-primary rounded-full overflow-hidden">
                      <motion.div
                        className="h-full"
                        style={{ background: 'var(--color-accent-blue)' }}
                        initial={{ width: 0 }}
                        animate={{ width: `${(concept.depth / 5) * 100}%` }}
                        transition={reduced ? { duration: 0 } : { duration: 500, delay: 200 }}
                      />
                    </div>
                    <span className="text-body-sm text-fg-muted w-8 text-right">Level {concept.depth}</span>
                  </div>
                </div>

                {concept.prerequisites.length > 0 && (
                  <div>
                    <h4 className="text-label text-fg-muted mb-2">Prerequisites</h4>
                    <div className="flex flex-wrap gap-2">
                      {concept.prerequisites.map(prereq => {
                        const prereqNode = nodes.find(n => n.data?.concept?.id === prereq);
                        return (
                          <button
                            key={prereq}
                            onClick={() => {
                              useGraphStore.getState().setSelection([prereq]);
                              useUIStore.getState().setSelectedNodeId(prereq);
                              useUIStore.getState().setDetailPanelOpen(true);
                            }}
                            className="px-2 py-1 text-body-sm panel-interactive text-fg-secondary"
                          >
                            {prereqNode?.data?.concept?.icon || '⬢'} {prereq}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div>
                  <h4 className="text-label text-fg-muted mb-2">Related Concepts</h4>
                  <div className="flex flex-wrap gap-2">
                    {getConnectedNodes(concept.id, 1).slice(1, 11).map(relatedId => {
                      const relatedNode = nodes.find(n => n.id === relatedId);
                      if (!relatedNode) return null;
                      return (
                        <button
                          key={relatedId}
                          onClick={() => {
                            useGraphStore.getState().setSelection([relatedId]);
                            useUIStore.getState().setSelectedNodeId(relatedId);
                            useUIStore.getState().setDetailPanelOpen(true);
                          }}
                          className="px-2 py-1 text-body-sm panel-interactive text-fg-secondary"
                        >
                          {relatedNode.data?.concept?.icon} {relatedNode.data?.concept?.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* YAML Tab */}
            {activeTab === 'yaml' && (
              <div className="relative">
                <pre className="panel-card p-4 text-mono-sm overflow-x-auto max-h-[calc(100%-60px)]">
                  <code>{generateYAML(concept)}</code>
                </pre>
                <button
                  onClick={() => copyToClipboard(generateYAML(concept))}
                  className="absolute top-2 right-2 btn-icon text-fg-muted hover:text-fg-primary"
                  title="Copy to clipboard"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Graph Tab */}
            {activeTab === 'graph' && (
              <div className="space-y-4">
                <div>
                  <h4 className="text-label text-fg-muted mb-2">1-Hop Connections</h4>
                  <div className="space-y-2">
                    {getConnectedNodes(concept.id, 1).slice(1).map(relatedId => {
                      const relatedNode = nodes.find(n => n.id === relatedId);
                      if (!relatedNode) return null;
                      return (
                        <button
                          key={relatedId}
                          onClick={() => {
                            useGraphStore.getState().setSelection([relatedId]);
                            useUIStore.getState().setSelectedNodeId(relatedId);
                            useUIStore.getState().setDetailPanelOpen(true);
                          }}
                          className="w-full flex items-center gap-3 p-3 panel-card text-left hover:border-border-emphasis transition-colors"
                        >
                          <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: `${getCategoryColor(relatedNode.data?.concept?.category)}/20` }}>
                            {getCategoryIcon(relatedNode.data?.concept?.category)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <span className="text-body font-medium truncate block">{relatedNode.data?.concept?.label}</span>
                            <span className="text-body-sm text-fg-muted capitalize">{relatedNode.data?.concept?.category}</span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-fg-muted" />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h4 className="text-label text-fg-muted mb-2">2-Hop Connections ({getConnectedNodes(concept.id, 2).length - 1})</h4>
                  <p className="text-body-sm text-fg-muted">Use the graph view to explore deeper connections</p>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Resize handle */}
        <div className="absolute left-0 top-0 bottom-0 w-1 cursor-col-resize bg-transparent hover:bg-accent-blue/20" onMouseDown={handleResize} />
      </motion.aside>
    </AnimatePresence>
  );
}