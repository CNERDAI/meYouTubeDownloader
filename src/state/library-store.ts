import { create } from 'zustand';
import type { LibraryEntry } from '../types';

const STORAGE_KEY = 'meytdl-library';

function loadFromStorage(): LibraryEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveToStorage(entries: LibraryEntry[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Storage full or unavailable
  }
}

interface LibraryState {
  entries: LibraryEntry[];

  addEntry: (entry: LibraryEntry) => void;
  removeEntry: (id: string) => void;
  clearAll: () => void;
}

export const useLibraryStore = create<LibraryState>((set) => ({
  entries: loadFromStorage(),

  addEntry: (entry) =>
    set((s) => {
      const next = [entry, ...s.entries];
      saveToStorage(next);
      return { entries: next };
    }),

  removeEntry: (id) =>
    set((s) => {
      const next = s.entries.filter((e) => e.id !== id);
      saveToStorage(next);
      return { entries: next };
    }),

  clearAll: () => {
    saveToStorage([]);
    set({ entries: [] });
  },
}));
