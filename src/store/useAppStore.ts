import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { ConceptCategory } from '../types';

export type SidebarTab = 'concepts' | 'roadmap';

interface AppState {
  theme: 'dark' | 'light';
  sidebarTab: SidebarTab;
  search: string;
  activeCategories: ConceptCategory[];
  selectedId: string | null;
  focusToken: number;
  showAllEdges: boolean;

  toggleTheme: () => void;
  toggleShowAllEdges: () => void;
  setSidebarTab: (tab: SidebarTab) => void;
  setSearch: (query: string) => void;
  toggleCategory: (category: ConceptCategory) => void;
  clearCategoryFilters: () => void;
  selectConcept: (id: string | null) => void;
  selectAndFocus: (id: string) => void;
}

const ALL_CATEGORIES: ConceptCategory[] = [
  'core',
  'workload',
  'network',
  'storage',
  'config',
  'security',
  'ops',
];

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      theme: 'dark',
      sidebarTab: 'concepts',
      search: '',
      activeCategories: ALL_CATEGORIES,
      selectedId: null,
      focusToken: 0,
      showAllEdges: false,

      toggleShowAllEdges: () => set((s) => ({ showAllEdges: !s.showAllEdges })),
      toggleTheme: () => set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
      setSidebarTab: (sidebarTab) => set({ sidebarTab }),
      setSearch: (search) => set({ search }),
      toggleCategory: (category) =>
        set((s) => ({
          activeCategories: s.activeCategories.includes(category)
            ? s.activeCategories.filter((c) => c !== category)
            : [...s.activeCategories, category],
        })),
      clearCategoryFilters: () => set({ activeCategories: ALL_CATEGORIES }),
      selectConcept: (selectedId) => set({ selectedId }),
      selectAndFocus: (id) => set((s) => ({ selectedId: id, focusToken: s.focusToken + 1 })),
    }),
    {
      name: 'k8s-explorer-ui-v2',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ theme: state.theme }),
    }
  )
);
