import { useCallback, useRef } from 'react';
import { useGraphStore } from '../store/useGraphStore';
import { useUIStore } from '../store/useUIStore';

export function useGraphInteractions() {
  const {
    nodes,
    edges,
    setSelection,
    setHighlight,
    setHoveredNodeId,
    setPinnedTooltip,
    pinnedTooltip,
  } = useGraphStore();

  const { setSelectedNodeId, setDetailPanelOpen } = useUIStore();
  const doubleClickTimeoutRef = useRef<number>();

  const onNodeClick = useCallback((event: React.MouseEvent, node: { id: string; data: { concept: { id: string } } }) => {
    const { id } = node;
    const isMultiSelect = event.shiftKey || event.metaKey || event.ctrlKey;

    if (doubleClickTimeoutRef.current) {
      clearTimeout(doubleClickTimeoutRef.current);
      doubleClickTimeoutRef.current = undefined;
      onNodeDoubleClick(node);
      return;
    }

    doubleClickTimeoutRef.current = window.setTimeout(() => {
      doubleClickTimeoutRef.current = undefined;
      if (isMultiSelect) {
        const currentSelection = useGraphStore.getState().selection;
        setSelection(currentSelection.includes(id) ? currentSelection.filter(s => s !== id) : [...currentSelection, id]);
      } else {
        setSelection([id]);
      }
      setSelectedNodeId(id);
      setDetailPanelOpen(true);
    }, 200);
  }, [setSelection, setSelectedNodeId, setDetailPanelOpen]);

  const onNodeDoubleClick = useCallback((node: { id: string; data: { concept: { id: string } } }) => {
    const { id } = node;
    const nodeData = nodes.find(n => n.id === id)?.data;
    if (nodeData?.concept.prerequisites.length) {
      setHighlight(nodeData.concept.prerequisites);
    } else {
      setHighlight([id]);
    }
    setPinnedTooltip(true);
  }, [nodes, setHighlight, setPinnedTooltip]);

  const onNodeHover = useCallback((_event: React.MouseEvent, node: { id: string } | null) => {
    setHoveredNodeId(node?.id || null);
    if (node && !pinnedTooltip) {
      setSelectedNodeId(node.id);
    }
  }, [setHoveredNodeId, setSelectedNodeId, pinnedTooltip]);

  const onPaneClick = useCallback(() => {
    setSelection([]);
    setSelectedNodeId(null);
    setDetailPanelOpen(false);
    setHighlight([]);
  }, [setSelection, setSelectedNodeId, setDetailPanelOpen, setHighlight]);

  const onSelectionDrag = useCallback((_event: React.MouseEvent, nodes: Array<{ id: string }>) => {
    const ids = nodes.map(n => n.id);
    setSelection(ids);
    if (ids.length === 1) {
      setSelectedNodeId(ids[0]);
      setDetailPanelOpen(true);
    }
  }, [setSelection, setSelectedNodeId, setDetailPanelOpen]);

  const onEdgeClick = useCallback((event: React.MouseEvent, edge: { id: string; source: string; target: string }) => {
    event.stopPropagation();
    setHighlight([edge.source, edge.target]);
    setPinnedTooltip(true);
  }, [setHighlight, setPinnedTooltip]);

  const getNodeAtPosition = useCallback((x: number, y: number) => {
    return nodes.find(node => {
      const nodeX = node.position.x;
      const nodeY = node.position.y;
      return x >= nodeX - 50 && x <= nodeX + 50 && y >= nodeY - 50 && y <= nodeY + 50;
    });
  }, [nodes]);

  const getConnectedNodes = useCallback((nodeId: string, hops = 1) => {
    const connected = new Set<string>([nodeId]);
    let current = [nodeId];

    for (let i = 0; i < hops; i++) {
      const next: string[] = [];
      current.forEach(id => {
        edges.forEach(edge => {
          if (edge.source === id && !connected.has(edge.target)) {
            connected.add(edge.target);
            next.push(edge.target);
          }
          if (edge.target === id && !connected.has(edge.source)) {
            connected.add(edge.source);
            next.push(edge.source);
          }
        });
      });
      current = next;
    }

    return Array.from(connected);
  }, [edges]);

  return {
    onNodeClick,
    onNodeHover,
    onPaneClick,
    onSelectionDrag,
    onEdgeClick,
    getNodeAtPosition,
    getConnectedNodes,
  };
}