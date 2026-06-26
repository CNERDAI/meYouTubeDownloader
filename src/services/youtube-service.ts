/**
 * YouTube download client via a local proxy server.
 *
 * A small Express server (server/youtube-proxy.js) runs alongside
 * the Vite dev server on port 3001. It uses yt-dlp to fetch
 * video/audio streams directly from YouTube.
 *
 * COMPLIANCE NOTE:
 * - Users must only download content they have the right to use
 * - User is responsible for YouTube ToS and copyright compliance
 */

import { PROXY_BASE } from '../constants';
import type { VideoInfo, DownloadFormat, DownloadQuality } from '../types';

/** Extra fields from GET .../jobs/:id/status (server queue + progress). */
export interface JobStatusExtra {
  status: string;
  queuePosition: number;
  queueLength: number;
  activeJobs: number;
  maxConcurrentJobs: number;
}

function statusExtra(status: string): JobStatusExtra {
  return {
    status,
    queuePosition: 0,
    queueLength: 0,
    activeJobs: 0,
    maxConcurrentJobs: 1,
  };
}

const YT_HOSTS = new Set([
  'youtube.com',
  'youtu.be',
  'm.youtube.com',
  'music.youtube.com',
]);

export function isYouTubeUrl(url: string): boolean {
  try {
    const host = new URL(url).hostname.replace('www.', '');
    return YT_HOSTS.has(host);
  } catch {
    return false;
  }
}

export function extractVideoId(url: string): string | null {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace('www.', '');

    if (host === 'youtu.be') {
      return parsed.pathname.slice(1).split('/')[0] || null;
    }

    if (YT_HOSTS.has(host)) {
      const vParam = parsed.searchParams.get('v');
      if (vParam) return vParam;

      const pathParts = parsed.pathname.split('/');
      for (const key of ['embed', 'shorts', 'live']) {
        const idx = pathParts.indexOf(key);
        if (idx !== -1 && pathParts[idx + 1]) return pathParts[idx + 1];
      }
    }
  } catch {
    // Invalid URL
  }
  return null;
}

export function validateYouTubeUrl(url: string): string | null {
  if (!url.trim()) return 'Please enter a YouTube video URL';
  if (!isYouTubeUrl(url)) return 'Not a valid YouTube URL';
  if (!extractVideoId(url)) return 'Could not find a video ID in this URL';
  return null;
}

export async function checkProxyHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${PROXY_BASE}/api/health`, { signal: AbortSignal.timeout(3000) });
    return res.ok;
  } catch {
    return false;
  }
}

/** Version running on the API (package.json / build-version.json), not the JS bundle. */
export async function fetchRuntimeAppVersion(): Promise<string | null> {
  try {
    const res = await fetch(`${PROXY_BASE}/api/health`, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return null;
    const data = (await res.json()) as { appVersion?: string };
    const v = data.appVersion;
    return typeof v === 'string' && v.length > 0 ? v : null;
  } catch {
    return null;
  }
}

export async function getVideoInfo(videoId: string): Promise<VideoInfo> {
  const res = await fetch(`${PROXY_BASE}/api/youtube/info/${videoId}`);
  if (!res.ok) {
    const raw = await res.text().catch(() => '');
    let message = '';
    if (raw) {
      try {
        const body = JSON.parse(raw) as { error?: string };
        if (typeof body.error === 'string' && body.error.trim()) {
          message = body.error.trim();
        } else {
          message = raw.trim();
        }
      } catch {
        message = raw.trim();
      }
    }
    const statusLabel = `HTTP ${res.status}${res.statusText ? ` ${res.statusText}` : ''}`;
    throw new Error(message || statusLabel);
  }
  const data = (await res.json()) as VideoInfo & { availableVideoQualities?: VideoInfo['availableVideoQualities'] };
  return {
    ...data,
    availableVideoQualities:
      Array.isArray(data.availableVideoQualities) && data.availableVideoQualities.length > 0
        ? data.availableVideoQualities
        : [{ mergeQuality: 'highest', label: 'Best available', height: 0 }],
  };
}

async function waitForJobComplete(
  jobId: string,
  onProgress?: (pct: number, progressIndeterminate: boolean, extra?: JobStatusExtra) => void,
): Promise<void> {
  const base = PROXY_BASE || '';
  const qid = encodeURIComponent(jobId);
  for (;;) {
    const res = await fetch(`${base}/api/youtube/jobs/${qid}/status`);
    if (!res.ok) {
      const ct = res.headers.get('content-type') || '';
      if (res.status === 404 && !ct.includes('application/json')) {
        throw new Error(
          'Download server is running an old build (missing /status). Stop Node on port 3001 and run: npm run dev:full',
        );
      }
      const errBody = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(errBody.error || `Progress status failed (${res.status})`);
    }
    const data = (await res.json()) as {
      pct: number;
      status: string;
      error: string | null;
      progressIndeterminate?: boolean;
      queuePosition?: number;
      queueLength?: number;
      activeJobs?: number;
      maxConcurrentJobs?: number;
    };
    if (data.status === 'error') {
      throw new Error(data.error || 'Download failed');
    }
    const extra: JobStatusExtra = {
      status: data.status,
      queuePosition: typeof data.queuePosition === 'number' ? data.queuePosition : 0,
      queueLength: typeof data.queueLength === 'number' ? data.queueLength : 0,
      activeJobs: typeof data.activeJobs === 'number' ? data.activeJobs : 0,
      maxConcurrentJobs: typeof data.maxConcurrentJobs === 'number' ? data.maxConcurrentJobs : 1,
    };
    onProgress?.(
      typeof data.pct === 'number' ? data.pct : 0,
      data.progressIndeterminate === true,
      extra,
    );
    if (data.status === 'ready') return;
    await new Promise((r) => setTimeout(r, 250));
  }
}

export async function downloadMedia(
  videoId: string,
  format: DownloadFormat,
  quality: DownloadQuality,
  onProgress?: (pct: number, progressIndeterminate: boolean, extra?: JobStatusExtra) => void,
  mergeQuality?: string | null,
): Promise<{ blob: Blob; filename: string; fileSize: number }> {
  const base = PROXY_BASE || '';
  const body: Record<string, unknown> = { videoId, format, quality };
  if (mergeQuality && (format === 'mp4' || format === 'webm')) {
    body.mergeQuality = mergeQuality;
  }
  const start = await fetch(`${base}/api/youtube/jobs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const startBody = (await start.json().catch(() => ({}))) as {
    jobId?: string;
    error?: string;
  };
  if (!start.ok) {
    throw new Error(startBody.error || `HTTP ${start.status}`);
  }

  const jobId = startBody.jobId;
  if (!jobId) throw new Error('Server did not return a job id');

  await waitForJobComplete(jobId, onProgress);
  onProgress?.(95, true, statusExtra('fetching-file'));

  const fileRes = await fetch(`${base}/api/youtube/jobs/${encodeURIComponent(jobId)}/file`);
  if (!fileRes.ok) {
    const body = await fileRes.json().catch(() => ({ error: 'Download failed' }));
    throw new Error(body.error || `HTTP ${fileRes.status}`);
  }

  const blob = await fileRes.blob();
  onProgress?.(99, false, statusExtra('saving-file'));
  if (blob.size < 1000) {
    throw new Error('Downloaded file is too small — extraction may have failed');
  }

  const disposition = fileRes.headers.get('Content-Disposition') || '';
  const match = disposition.match(/filename="?([^"]+)"?/);
  const filename = match?.[1] || `youtube-${videoId}.${format}`;

  return { blob, filename, fileSize: blob.size };
}

export function triggerBrowserDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
