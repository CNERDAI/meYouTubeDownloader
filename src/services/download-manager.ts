import { useDownloadStore } from '../state/download-store';
import { useLibraryStore } from '../state/library-store';
import {
  getVideoInfo,
  downloadMedia,
  triggerBrowserDownload,
  extractVideoId,
  checkProxyHealth,
} from './youtube-service';
import type { DownloadFormat, DownloadQuality, LibraryEntry } from '../types';
import { MAX_CONCURRENT_DOWNLOADS } from '../constants';
import type { JobStatusExtra } from './youtube-service';

let processing = false;

export async function enqueueDownload(
  url: string,
  format: DownloadFormat,
  quality: DownloadQuality,
  mergeQuality?: string | null,
  mergeQualityLabel?: string | null,
) {
  const videoId = extractVideoId(url);
  if (!videoId) throw new Error('Invalid YouTube URL');

  const healthy = await checkProxyHealth();
  if (!healthy) {
    throw new Error(
      'YouTube proxy server is not running.\n\n' +
      'Start it with: npm run server\n' +
      'Or run both together: npm run dev:full',
    );
  }

  const store = useDownloadStore.getState();
  const id = store.addDownload({
    videoId,
    url,
    title: `Loading... (${videoId})`,
    channelName: '',
    thumbnailUrl: '',
    duration: 0,
    format,
    quality,
    mergeQuality: format === 'mp4' || format === 'webm' ? mergeQuality ?? null : null,
    mergeQualityLabel: format === 'mp4' || format === 'webm' ? mergeQualityLabel ?? null : null,
  });
  store.updateProgress(id, 'Queued…');
  store.updateProgressPct(id, 2);

  processQueue();
}

export function processQueue() {
  if (processing) return;
  processing = true;
  _processLoop().finally(() => { processing = false; });
}

async function _processLoop() {
  const store = useDownloadStore.getState;

  while (true) {
    const active = store().getActiveDownloads();
    const queued = store().getQueuedDownloads();

    if (queued.length === 0) break;
    if (active.length >= MAX_CONCURRENT_DOWNLOADS) break;

    const next = queued[0];
    processItem(next.id).catch(() => {});

    await new Promise((r) => setTimeout(r, 200));
  }
}

async function processItem(id: string) {
  const store = useDownloadStore.getState();
  const item = store.downloads.find((d) => d.id === id);
  if (!item || item.status !== 'queued') return;

  try {
    store.updateStatus(id, 'fetching-info');
    store.updateProgress(id, 'Fetching video info…');
    store.updateProgressPct(id, 8);

    const info = await getVideoInfo(item.videoId);

    useDownloadStore.setState((s) => ({
      downloads: s.downloads.map((d) =>
        d.id === id
          ? {
              ...d,
              title: info.title,
              channelName: info.channelName,
              thumbnailUrl: info.thumbnailUrl,
              duration: info.duration,
            }
          : d,
      ),
    }));

    store.updateStatus(id, 'downloading');
    store.updateProgress(id, 'Preparing download…');
    store.updateProgressPct(id, 15);

    const mapPhasePct = (jobPct: number, status?: string): number => {
      if (status === 'queued') return 15;
      if (status === 'fetching-file') return 96;
      if (status === 'saving-file') return 99;
      if (status === 'ready') return 100;
      const bounded = Math.max(0, Math.min(100, jobPct));
      // Map server job progress into the middle of the full client flow.
      return Math.round(15 + (bounded * 80) / 100);
    };

    const { blob, filename, fileSize } = await downloadMedia(
      item.videoId,
      item.format,
      item.quality,
      (pct, progressIndeterminate, extra?: JobStatusExtra) => {
        const uiPct = mapPhasePct(pct, extra?.status);
        useDownloadStore.getState().updateJobProgress(id, uiPct, progressIndeterminate);
        let line = 'Preparing download…';
        if (extra?.status === 'queued' && extra.queuePosition > 0) {
          line = `Waiting for a server slot… #${extra.queuePosition} in queue (${extra.activeJobs}/${extra.maxConcurrentJobs} active)`;
        } else if (extra?.status === 'fetching-file') {
          line = 'Finalizing and fetching file…';
        } else if (extra?.status === 'saving-file') {
          line = 'Saving file…';
        } else if (progressIndeterminate) {
          line = 'Downloading…';
        } else if (pct > 0) {
          line = `Downloading… ${Math.max(0, Math.min(100, pct))}%`;
        }
        useDownloadStore.getState().updateProgress(id, line);
      },
      item.mergeQuality ?? undefined,
    );

    triggerBrowserDownload(blob, filename);

    store.setComplete(id, fileSize);

    const libraryEntry: LibraryEntry = {
      id: crypto.randomUUID(),
      videoId: item.videoId,
      title: info.title,
      channelName: info.channelName,
      thumbnailUrl: info.thumbnailUrl,
      duration: info.duration,
      format: item.format,
      quality: item.quality,
      mergeQuality: item.mergeQuality ?? null,
      mergeQualityLabel: item.mergeQualityLabel ?? null,
      fileSize,
      downloadedAt: Date.now(),
    };
    useLibraryStore.getState().addEntry(libraryEntry);

    processQueue();
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Download failed';
    useDownloadStore.getState().setError(id, msg);
    processQueue();
  }
}
