import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { LearningState, PhaseProgress } from '../types/ui';
import progressionsData from '../data/progressions.json';

const { phases } = progressionsData as { phases: Array<{ id: string; concepts: string[] }> };

const initialPhaseProgress: PhaseProgress[] = phases.map(phase => ({
  phaseId: phase.id,
  completed: false,
  visitedConcepts: [],
  timeSpent: 0,
}));

export const useProgressStore = create<LearningState>()(
  persist(
    immer((set, get) => ({
      currentPhase: 0,
      completedPhases: [],
      visitedNodes: [],
      timeSpent: 0,
      bookmarks: [],
      phaseProgress: initialPhaseProgress,

      visitNode: (nodeId: string) => set((state) => {
        if (!state.visitedNodes.includes(nodeId)) {
          state.visitedNodes.push(nodeId);
          const phaseIdx = state.currentPhase;
          if (phaseIdx < state.phaseProgress.length) {
            const phase = state.phaseProgress[phaseIdx];
            if (!phase.visitedConcepts.includes(nodeId)) {
              phase.visitedConcepts.push(nodeId);
            }
          }
        }
      }),

      completePhase: (phaseIndex: number) => set((state) => {
        if (!state.completedPhases.includes(phaseIndex)) {
          state.completedPhases.push(phaseIndex);
        }
        if (phaseIndex < state.phaseProgress.length) {
          state.phaseProgress[phaseIndex].completed = true;
        }
        if (state.currentPhase === phaseIndex && phaseIndex + 1 < phases.length) {
          state.currentPhase = phaseIndex + 1;
        }
      }),

      setCurrentPhase: (phaseIndex: number) => set((state) => {
        state.currentPhase = Math.max(0, Math.min(phases.length - 1, phaseIndex));
      }),

      addTimeSpent: (minutes: number) => set((state) => {
        state.timeSpent += minutes;
        const phaseIdx = state.currentPhase;
        if (phaseIdx < state.phaseProgress.length) {
          state.phaseProgress[phaseIdx].timeSpent += minutes;
        }
      }),

      toggleBookmark: (nodeId: string) => set((state) => {
        const idx = state.bookmarks.indexOf(nodeId);
        if (idx >= 0) state.bookmarks.splice(idx, 1);
        else state.bookmarks.push(nodeId);
      }),

      getPhaseProgress: (phaseIndex: number) => {
        const state = get();
        if (phaseIndex >= state.phaseProgress.length) return null;
        const phase = phases[phaseIndex];
        const progress = state.phaseProgress[phaseIndex];
        const total = phase.concepts.length;
        const visited = progress.visitedConcepts.length;
        return { total, visited, percentage: total > 0 ? Math.round((visited / total) * 100) : 0 };
      },

      getOverallProgress: () => {
        const state = get();
        let total = 0;
        let visited = 0;
        phases.forEach((phase, i) => {
          const progress = state.phaseProgress[i];
          total += phase.concepts.length;
          visited += progress.visitedConcepts.length;
        });
        return { total, visited, percentage: total > 0 ? Math.round((visited / total) * 100) : 0 };
      },

      resetProgress: () => set((state) => {
        state.currentPhase = 0;
        state.completedPhases = [];
        state.visitedNodes = [];
        state.timeSpent = 0;
        state.bookmarks = [];
        state.phaseProgress = initialPhaseProgress;
      }),
    })),
    {
      name: 'k8s-explorer-progress',
      storage: createJSONStorage(() => localStorage),
    }
  )
);