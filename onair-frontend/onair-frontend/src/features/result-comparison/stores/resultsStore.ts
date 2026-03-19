import { create } from 'zustand';
import type { SortableColumn, SortDirection, AudioFormat, ScriptFormat } from '../types/results.types';

interface ResultsState {
  selectedCandidateId: string | null;
  audioPlayingId: string | null;
  audioCurrentTime: number;
  audioDuration: number;
  sortColumn: SortableColumn | null;
  sortDirection: SortDirection;
  selectedAudioFormat: AudioFormat;
  selectedScriptFormat: ScriptFormat;

  setSelectedCandidate: (id: string | null) => void;
  syncSelection: (candidates: Array<{ id: string }>, preferredId?: string | null) => void;
  toggleAudio: (id: string) => void;
  updateAudioTime: (time: number, duration: number) => void;
  setSortConfig: (column: SortableColumn, direction: SortDirection) => void;
  setAudioFormat: (format: AudioFormat) => void;
  setScriptFormat: (format: ScriptFormat) => void;
  reset: () => void;
}

export const useResultsStore = create<ResultsState>((set) => ({
  selectedCandidateId: null,
  audioPlayingId: null,
  audioCurrentTime: 0,
  audioDuration: 0,
  sortColumn: null,
  sortDirection: 'desc',
  selectedAudioFormat: 'mp3-320',
  selectedScriptFormat: 'txt',

  setSelectedCandidate: (id) => set({ selectedCandidateId: id }),

  syncSelection: (candidates, preferredId) =>
    set((state) => {
      if (!candidates.length) {
        if (state.selectedCandidateId !== null) {
          return { selectedCandidateId: null };
        }
        return state;
      }

      const hasCurrent =
        state.selectedCandidateId !== null &&
        candidates.some((candidate) => candidate.id === state.selectedCandidateId);

      if (hasCurrent) {
        return state;
      }

      const preferredValid =
        preferredId && candidates.some((candidate) => candidate.id === preferredId)
          ? preferredId
          : null;

      const nextId = preferredValid ?? candidates[0].id;

      return { selectedCandidateId: nextId };
    }),

  toggleAudio: (id) =>
    set((state) => ({
      audioPlayingId: state.audioPlayingId === id ? null : id,
    })),

  updateAudioTime: (time, duration) =>
    set({
      audioCurrentTime: time,
      audioDuration: duration,
    }),

  setSortConfig: (column, direction) =>
    set({
      sortColumn: column,
      sortDirection: direction,
    }),

  setAudioFormat: (format) => set({ selectedAudioFormat: format }),

  setScriptFormat: (format) => set({ selectedScriptFormat: format }),

  reset: () =>
    set({
      selectedCandidateId: null,
      audioPlayingId: null,
      audioCurrentTime: 0,
      audioDuration: 0,
      sortColumn: null,
      sortDirection: 'desc',
      selectedAudioFormat: 'mp3-320',
      selectedScriptFormat: 'txt',
    }),
}));
