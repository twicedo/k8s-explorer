import { useEffect, useCallback } from 'react';
import { useGraphStore } from '../store/useGraphStore';
import { useUIStore } from '../store/useUIStore';
import { useProgressStore } from '../store/useProgressStore';

export function useKeyboardShortcuts() {
  const { layout, setLayout, viewport, setViewport, getFilteredNodes, selection, setSelection, setHighlight } = useGraphStore();
  const { commandPaletteOpen, setCommandPaletteOpen, sidebarOpen, setSidebarOpen, detailPanelOpen, setDetailPanelOpen, activeView, setActiveView } = useUIStore();
  const { currentPhase, setCurrentPhase } = useProgressStore();

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if ((event.target as HTMLElement).tagName === 'INPUT') return;

    const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
    const meta = isMac ? event.metaKey : event.ctrlKey;

    if (meta && event.key === 'k') {
      event.preventDefault();
      setCommandPaletteOpen(!commandPaletteOpen);
      return;
    }

    if (event.key === 'Escape') {
      setCommandPaletteOpen(false);
      setDetailPanelOpen(false);
      setSelection([]);
      setHighlight([]);
      return;
    }

    switch (event.key) {
      case '1': if (meta) { event.preventDefault(); setActiveView('overview'); } break;
      case '2': if (meta) { event.preventDefault(); setActiveView('namespace-detail'); } break;
      case '3': if (meta) { event.preventDefault(); setActiveView('workload-detail'); } break;
      case '4': if (meta) { event.preventDefault(); setActiveView('service-topology'); } break;
      case '5': if (meta) { event.preventDefault(); setActiveView('resource-graph'); } break;
      case '6': if (meta) { event.preventDefault(); setActiveView('events-timeline'); } break;
      case '7': if (meta) { event.preventDefault(); setActiveView('node-topology'); } break;

      case ' ': if (!meta) { event.preventDefault(); } break;

      case 'Enter': if (!meta && selection.length === 1) { event.preventDefault(); centerOnNode(selection[0]); } break;

      case 'ArrowLeft': if (!meta) { event.preventDefault(); } break;
      case 'ArrowRight': if (!meta) { event.preventDefault(); } break;

      case 'ArrowUp': if (!meta) { event.preventDefault(); } break;
      case 'ArrowDown': if (!meta) { event.preventDefault(); } break;

      case '=':
      case '+': if (!meta) { event.preventDefault(); zoom(1.2); } break;
      case '-': if (!meta) { event.preventDefault(); zoom(0.83); } break;
      case '0': if (!meta) { event.preventDefault(); fitView(); } break;

      case 'f': if (!meta) { event.preventDefault(); } break;
      case 'l': if (!meta) { event.preventDefault(); cycleLayout(); } break;
      case 't': if (!meta) { event.preventDefault(); } break;
      case 'm': if (!meta) { event.preventDefault(); setSidebarOpen(!sidebarOpen); } break;
      case 'p': if (!meta) { event.preventDefault(); setDetailPanelOpen(!detailPanelOpen); } break;
      case 'y': if (!meta && selection.length === 1) { event.preventDefault(); copyNodeYAML(selection[0]); } break;
      case '?': if (!meta) { event.preventDefault(); } break;

      case '[': if (!meta) { event.preventDefault(); changePhase(-1); } break;
      case ']': if (!meta) { event.preventDefault(); changePhase(1); } break;
    }
  }, [commandPaletteOpen, selection, sidebarOpen, detailPanelOpen, activeView, currentPhase, layout, viewport, setViewport, setSelection, setHighlight, setCommandPaletteOpen, setDetailPanelOpen, setActiveView, setSidebarOpen, setCurrentPhase, setLayout, getFilteredNodes]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const centerOnNode = (nodeId: string) => {
    const nodes = getFilteredNodes();
    const node = nodes.find(n => n.id === nodeId);
    if (node) {
      setViewport({
        x: -node.position.x * viewport.zoom + window.innerWidth / 2,
        y: -node.position.y * viewport.zoom + window.innerHeight / 2,
        zoom: viewport.zoom,
      });
    }
  };

  const zoom = (factor: number) => {
    setViewport({ ...viewport, zoom: Math.min(3, Math.max(0.1, viewport.zoom * factor)) });
  };

  const fitView = () => {
    setViewport({ x: 0, y: 0, zoom: 1 });
  };

  const cycleLayout = () => {
    const layouts: Array<'force' | 'hierarchical' | 'radial' | 'category' | 'learning-path'> = ['force', 'hierarchical', 'radial', 'category', 'learning-path'];
    const currentIndex = layouts.indexOf(layout);
    setLayout(layouts[(currentIndex + 1) % layouts.length]);
  };

  const changePhase = (delta: number) => {
    const phases = [0, 1, 2, 3, 4, 5, 6, 7];
    const currentIndex = phases.indexOf(currentPhase);
    if (currentIndex >= 0) {
      const newIndex = Math.max(0, Math.min(phases.length - 1, currentIndex + delta));
      setCurrentPhase(newIndex);
    }
  };

  const copyNodeYAML = (nodeId: string) => {
    const nodes = getFilteredNodes();
    const node = nodes.find(n => n.id === nodeId);
    if (node) {
      navigator.clipboard.writeText(`# ${node.data.concept.label}\napiVersion: v1\nkind: ${node.data.concept.category}\nmetadata:\n  name: ${node.id}\n  labels:\n    category: ${node.data.concept.category}`);
    }
  };
}