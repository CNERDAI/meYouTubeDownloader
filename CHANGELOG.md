# Changelog

## 1.2.13 - 2026-12-22

- Retry failed Webshare tunnels once with a fresh session for video lookup and media downloads. Keep retry files separate from partial downloads.

## 1.2.12 - 2026-12-03

- Versioned the production MP3 repair. The downloader uses a Webshare session with a consistent exit IP to retrieve source audio that returned HTTP 403 through the rotating proxy.

## 1.2.11

- Added one-click toolbar shortcuts for YouTube, Facebook, LinkedIn, and X. The downloader menu includes all four apps.

## 1.2.10

- Added LinkedIn Downloader to the upper-left app switcher.

## 1.2.9

- Added an upper-left switcher between the YouTube and Facebook downloaders.

## Unreleased
- AI documentation scaffold added.

## 1.2.8 - 2026-11-28
- Footer now reads "Developed by CNerd dba of LandWorks Services LLC by Michael Kintner" and includes a GitHub link.
- README: added badges, table of contents, contributing, and security sections.

## 1.2.7 - 2026-11-28
- Added the `YTDLP_PROXY` setting and optional `.env` file so anyone can run the app with their own proxy account. The proxy URL is passed to yt-dlp through the environment and is never logged or returned by the API.
- `/api/health` now reports `proxyConfigured` (true or false only).
- Settings shows proxy status and a link to get a proxy account.
- Added `.env.example`, `docker-compose.yml`, an MIT license, and a new README with usage and self-hosting steps.
- Removed owner-specific deploy scripts and internal notes from the public repository.

## 1.2.6 - 2026-11-05
- Keep the Download page focused on the latest job. Older finished jobs and their details leave the page when a new job queues; Library history is preserved.

## 1.1.26 - 2026-10-04
- Replaced in-memory browser blob transfers with native streamed downloads.
- Added completed filename and file-size metadata to ready job status responses.
- Kept the v1.1.25 transient polling retries and 15-minute server-side retention.

## 1.1.25 - 2026-10-04
- Added bounded retries for transient status and completed-file fetch failures.
- Reduced status polling frequency from four requests per second to approximately
  one request every 750 milliseconds.
- Retained completed files for up to 15 minutes so interrupted browser fetches
  can retry, with explicit cleanup after a successful fetch.
- Delayed object URL revocation so browser download handoff can complete reliably.

## 1.1.24 - 2026-08-29
- Fixed production YouTube HTTP 403 failures caused by stale `yt-dlp` 2026.03.17.
- Added checksum-verified `yt-dlp` refresh and a 90-day freshness gate to Docker builds.
- Replaced the stale LaunchAgent deployment path with the active Docker target.
- Added staged candidate testing, real-download smoke tests, versioned releases,
  public health verification, and automatic rollback.
- Added a container health check and documented production architecture.

## 1.2.0 - 2026-11-04 (core release live; VTT follow-up pending)
- Added opt-in metadata, captions-first transcripts and downloaded-audio fallback with whisper.cpp/small.
- Added full text copy controls, timestamp view and partial-result/error recovery.
- Migrated Library to IndexedDB while preserving legacy history recovery copies.
- Connected Settings navigation and persisted enrichment preference.
- Protected temporary media during transcription/file delivery; added release environment/mount preservation and public verification inside rollback.

## 1.2.0 live delivery - 2026-11-04
- Corrected project-scoped SSH connection to the existing Ubuntu VPS account/key and replaced the stale Mac deployment route with a Compose-aware staged release.
- Deployed and live-tested metadata/transcripts, copy controls, browser Library and Settings.
- Added endpoint-specific metadata smoke timeout, Docker drain compatibility and preserved rollback evidence.
- Additional VTT rolling-caption cleanup is locally tested but held before cutover by Webshare's bandwidthlimit response; see the live acceptance receipt.

### Proxy upgrade verification
- User-provided and live-server Webshare checks passed after the owner upgrade; no credentials were stored or changed.
- Caption-cleanup candidates passed, but a subsequent live YouTube 429 triggered verified automatic rollback to the earlier v1.2.0. The cleanup remains held.
- Prepared the deployment runner to replace a restored container that lacks Compose labels, preserving its captured rollback first.

## 1.2.1 - 2026-11-04
- Added Save Description, Save Metadata, Save Transcript, and Save All with Text/Markdown selection.
- Added portable title-based filenames, complete snapshot exports, and browser download status messages.
- Reused existing clipboard payloads, controls, and native browser download delivery.

1.2.1 delivery confirmed: public health/version and actual TXT/MD exports verified. See docs/releases/1.2.1-acceptance.md.

## 1.2.2 - 2026-11-04
- Added Details only to the existing preview selector, with Get details action and no media quality controls.
- Reused recently found metadata for fast collection; opened descriptions while transcripts continue.
- Added lazy temporary-audio fallback and cleanup without exposing a downloadable media file.
- Updated activity/Library labels and details-only progress; retained Copy and Text/Markdown exports.

1.2.2 delivery verified on the established VPS; see docs/releases/1.2.2-acceptance.md for checks and retained rollback. Native-browser zoom and broader no-caption real-world video qualification remain unverified.

## 1.2.3 - 2026-11-04
- Expanded Save All to video details, nested metadata, full description/transcript and all start/end timestamps. Added JSON, collection status, character/segment counts, coverage and TXT/MD end markers.
- Disabled Save All while collecting; individual sections remain available, and failed exports are labeled incomplete.
- Added shared bounded metadata cache/coalescing, extraction pacing, 90-second metadata process deadline, client timeout, 60-second cooldown for classified 429/bot responses and safe errors.
- Caption retrieval reuses private temporary metadata JSON instead of re-extracting the video. Added request sleeps/socket timeouts and shipped the existing tested rolling-VTT cleanup.
- Candidate/live media, captions, real whisper.cpp, details-only/no-media/cleanup checks passed. Public JSON and local TXT/MD/JSON downloads were inspected.

## 1.2.4 - 2026-11-05
- Added Always transcribe audio for details collection and media jobs with transcripts.
- Added Transcribe from audio to create a separate result from a saved caption entry.
- Formatted TXT with plain labels and timestamp lines. Markdown uses headings and lists, and JSON preserves nested data.

## 1.2.5 - 2026-11-05
- Retry 1080p MP4 once with direct HTTPS H.264 video and AAC audio when the first yt-dlp media attempt fails certificate verification. Keep certificate verification enabled and use a fresh temporary output.
