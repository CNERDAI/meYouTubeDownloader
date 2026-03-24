#!/usr/bin/env node
/**
 * Pull latest yt-dlp release into ytdlp-nodejs/bin (deploy / manual).
 * YouTube changes often; stale binaries cause extraction failures.
 */
import { YtDlp } from 'ytdlp-nodejs';

const y = new YtDlp();
try {
  const r = await y.updateYtDlpAsync();
  console.log('[update-ytdlp]', r.version || r.binaryPath);
} catch (e) {
  console.error('[update-ytdlp] failed (non-fatal):', e?.message || e);
  process.exit(0);
}
