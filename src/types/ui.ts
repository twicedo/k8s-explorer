
export interface UIState {
  detailPanelOpen: boolean;
  selectedNodeId: string | null;
  hoveredNodeId: string | null;
  pinnedTooltip: boolean;
  sidebarOpen: boolean;
  theme: 'dark' | 'light';
  reducedMotion: boolean;
  commandPaletteOpen: boolean;
  activeView: string;
  activeTab: string;
  toasts: Toast[];

  setDetailPanelOpen: (open: boolean) => void;
  setSelectedNodeId: (id: string | null) => void;
  setHoveredNodeId: (id: string | null) => void;
  setPinnedTooltip: (pinned: boolean) => void;
  setSidebarOpen: (open: boolean) => void;
  setTheme: (theme: 'dark' | 'light') => void;
  setReducedMotion: (reduced: boolean) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setActiveView: (view: string) => void;
  setActiveTab: (tab: string) => void;
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
  clearToasts: () => void;
  toggleTheme: () => void;
  resetUI: () => void;
}

export interface Toast {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message?: string;
  duration?: number;
}

export interface PhaseProgress {
  phaseId: string;
  completed: boolean;
  visitedConcepts: string[];
  timeSpent: number;
}

export interface LearningState {
  currentPhase: number;
  completedPhases: number[];
  visitedNodes: string[];
  timeSpent: number;
  bookmarks: string[];
  phaseProgress: PhaseProgress[];

  visitNode: (nodeId: string) => void;
  completePhase: (phaseIndex: number) => void;
  setCurrentPhase: (phaseIndex: number) => void;
  addTimeSpent: (minutes: number) => void;
  toggleBookmark: (nodeId: string) => void;
  getPhaseProgress: (phaseIndex: number) => { total: number; visited: number; percentage: number } | null;
  getOverallProgress: () => { total: number; visited: number; percentage: number };
  resetProgress: () => void;
}

export interface AnimationState {
  isPlaying: boolean;
  currentTime: number;
  playbackRate: number;
  timelineEvents: TimelineEvent[];
}

export interface TimelineEvent {
  id: string;
  timestamp: number;
  type: 'pod-created' | 'pod-deleted' | 'pod-updated' | 'scaling' | 'rollout' | 'failure' | 'recovery';
  nodeIds: string[];
  description: string;
  metadata?: Record<string, unknown>;
}

export interface ComparisonState {
  baseSnapshot: GraphSnapshot | null;
  compareSnapshot: GraphSnapshot | null;
  diffMode: boolean;
}

export interface GraphSnapshot {
  nodes: Array<{ id: string; position: { x: number; y: number }; data: unknown }>;
  edges: Array<{ id: string; source: string; target: string }>;
  timestamp: number;
  label: string;
}

export interface CommandItem {
  id: string;
  label: string;
  description?: string;
  category: 'view' | 'layout' | 'filter' | 'node' | 'action' | 'phase';
  icon?: React.ReactNode;
  shortcut?: string;
  action: () => void;
  keywords?: string[];
}

export interface View {
  id: string;
  name: string;
  description: string;
  icon: string;
  shortcut?: string;
}