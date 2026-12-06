import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { UIState, Toast } from '../types/ui';

const createInitialState = (): Omit<UIState, keyof UIActions> => ({
  detailPanelOpen: false,
  selectedNodeId: null,
  hoveredNodeId: null,
  pinnedTooltip: false,
  sidebarOpen: true,
  theme: 'dark',
  reducedMotion: false,
  commandPaletteOpen: false,
  activeView: 'overview',
  activeTab: 'details',
  toasts: [],
});

interface UIActions {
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

export const useUIStore = create<UIState>()(
  persist(
    immer((set) => ({
      ...createInitialState(),

      setDetailPanelOpen: (open: boolean) => set({ detailPanelOpen: open }),
      setSelectedNodeId: (id: string | null) => set({ selectedNodeId: id }),
      setHoveredNodeId: (id: string | null) => set({ hoveredNodeId: id }),
      setPinnedTooltip: (pinned: boolean) => set({ pinnedTooltip: pinned }),
      setSidebarOpen: (open: boolean) => set({ sidebarOpen: open }),
      setTheme: (theme: 'dark' | 'light') => set({ theme }),
      setReducedMotion: (reduced: boolean) => set({ reducedMotion: reduced }),
      setCommandPaletteOpen: (open: boolean) => set({ commandPaletteOpen: open }),
      setActiveView: (view: string) => set({ activeView: view }),
      setActiveTab: (tab: string) => set({ activeTab: tab }),

      addToast: (toast: Omit<Toast, 'id'>) => set((state) => {
        const id = Math.random().toString(36).slice(2, 9);
        state.toasts.push({ ...toast, id });
      }),

      removeToast: (id: string) => set((state) => {
        state.toasts = state.toasts.filter((t: Toast) => t.id !== id);
      }),

      clearToasts: () => set({ toasts: [] }),

      toggleTheme: () => set((state) => {
        state.theme = state.theme === 'dark' ? 'light' : 'dark';
      }),

      resetUI: () => set((state) => {
        Object.assign(state, createInitialState());
      }),
    })),
    {
      name: 'k8s-explorer-ui',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        
        reducedMotion: state.reducedMotion,
        sidebarOpen: state.sidebarOpen,
      }),
    }
  )
);