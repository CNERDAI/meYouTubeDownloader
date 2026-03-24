/** Injected from package.json in vite.config.ts — bump version only in package.json. */
export const APP_VERSION = __APP_VERSION__;

/**
 * Version from the `build-version` meta tag in index.html (injected at build/dev by Vite).
 * Prefer this for first paint so a cached JS file cannot show an old number while HTML is fresh.
 */
export function readVersionFromIndexHtml(): string {
  if (typeof document === 'undefined') return APP_VERSION;
  const el = document.querySelector('meta[name="build-version"]');
  const v = el?.getAttribute('content')?.trim();
  return v && v.length > 0 ? v : APP_VERSION;
}

/** Same-origin in both dev (Vite proxy) and production (Express serves everything). */
export const PROXY_BASE = '';

export const FORMAT_LABELS: Record<string, string> = {
  mp3: 'MP3 (Audio)',
  m4a: 'M4A (Audio)',
  mp4: 'MP4 (Video)',
  webm: 'WebM (Video)',
};

export const QUALITY_LABELS: Record<string, string> = {
  best: 'Best Available',
  high: 'High (720p / 192kbps)',
  medium: 'Medium (480p / 128kbps)',
  low: 'Low (360p / 64kbps)',
};

export const MAX_CONCURRENT_DOWNLOADS = 3;
