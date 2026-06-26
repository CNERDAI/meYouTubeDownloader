import { create } from 'zustand';
import type { DownloadFormat, DownloadQuality } from '../types';

const STORAGE_KEY = 'meytdl-settings';

interface SettingsState {
  defaultFormat: DownloadFormat;
  defaultQuality: DownloadQuality;

  setDefaultFormat: (format: DownloadFormat) => void;
  setDefaultQuality: (quality: DownloadQuality) => void;
}

function loadSettings(): { defaultFormat: DownloadFormat; defaultQuality: DownloadQuality } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        defaultFormat: parsed.defaultFormat || 'mp3',
        defaultQuality: parsed.defaultQuality || 'best',
      };
    }
  } catch {
    // Fall through to defaults
  }
  return { defaultFormat: 'mp3', defaultQuality: 'best' };
}

function persist(state: { defaultFormat: DownloadFormat; defaultQuality: DownloadQuality }) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage unavailable
  }
}

export const useSettingsStore = create<SettingsState>((set) => {
  const initial = loadSettings();

  return {
    ...initial,

    setDefaultFormat: (defaultFormat) =>
      set((s) => {
        const next = { ...s, defaultFormat };
        persist(next);
        return { defaultFormat };
      }),

    setDefaultQuality: (defaultQuality) =>
      set((s) => {
        const next = { ...s, defaultQuality };
        persist(next);
        return { defaultQuality };
      }),
  };
});
