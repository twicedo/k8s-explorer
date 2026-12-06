import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface ProgressState {
  visited: string[];
  bookmarks: string[];
  completedPhases: string[];

  toggleVisited: (conceptId: string) => void;
  toggleBookmark: (conceptId: string) => void;
  togglePhase: (phaseId: string) => void;
  resetProgress: () => void;
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set) => ({
      visited: [],
      bookmarks: [],
      completedPhases: [],

      toggleVisited: (conceptId) =>
        set((s) => ({
          visited: s.visited.includes(conceptId)
            ? s.visited.filter((id) => id !== conceptId)
            : [...s.visited, conceptId],
        })),

      toggleBookmark: (conceptId) =>
        set((s) => ({
          bookmarks: s.bookmarks.includes(conceptId)
            ? s.bookmarks.filter((id) => id !== conceptId)
            : [...s.bookmarks, conceptId],
        })),

      togglePhase: (phaseId) =>
        set((s) => ({
          completedPhases: s.completedPhases.includes(phaseId)
            ? s.completedPhases.filter((id) => id !== phaseId)
            : [...s.completedPhases, phaseId],
        })),

      resetProgress: () => set({ visited: [], bookmarks: [], completedPhases: [] }),
    }),
    {
      name: 'k8s-explorer-progress-v2',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
