# Roadmap

- [x] Recover Webshare tunnel failures during lookup and media download without changing concurrent jobs.

## Phase 1
- [x] Review current project structure and stack.
- [x] Confirm build/run commands.
- [x] Document the active Docker production topology.

## Phase 2
- [x] Stabilize the download queue and progress flow.
- [x] Add a verified `yt-dlp` refresh during image builds.
- [x] Add candidate and production download smoke tests.
- [ ] Continue UI/UX and accessibility improvements.

## Phase 3
- [x] Add a staged production deployment with automatic rollback.
- [x] Preserve versioned rollback images, containers, and inspection evidence.
- [x] Make completed-file delivery retryable across transient network failures.
- [ ] Add scheduled monitoring for `yt-dlp` release freshness.
- [ ] Add automated API tests beyond the deployment smoke test.

## 1.2.0
- [x] Implement optional metadata/transcripts and copy controls.
- [x] Upgrade browser Library and connect Settings.
- [x] Validate Linux image, production extraction route, core flows and deploy v1.2.0.
- [x] Ship the tested VTT cleanup in the 1.2.3 caption-repair release.

## 1.2.1
- [x] Add Text/Markdown exports alongside clipboard actions.
- [x] Verify actual downloads, duplicate names, Library persistence, and responsive controls.
- [x] Verify staged candidate and live release before marking delivery complete.

1.2.1 delivery confirmed: public health/version and actual TXT/MD exports verified. See docs/releases/1.2.1-acceptance.md.

## 1.2.2
- [x] Add Details only alongside existing audio/video formats.
- [x] Show metadata/description while captions load; retain Copy and Text/Markdown Save actions.
- [x] Test lazy audio fallback, cleanup, no browser media delivery, and Library persistence.
- [x] Complete candidate/live Details-only acceptance.

## 1.2.3
- [x] Add full timestamped TXT/Markdown and structured JSON exports with completeness checks.
- [x] Reuse metadata for captions, coalesce lookups, pace requests and apply rate-limit cooldowns.
- [x] Ship the tested rolling-VTT cleanup with this caption-repair release.
- [x] Verify candidate/live downloads, captions, real audio transcription, details-only cleanup and browser export files.

## 1.2.4
- [x] Add full-audio transcription as an explicit source.
- [x] Verify complete exports as flat TXT, Markdown and JSON.
- [x] Deploy and verify 1.2.4 on production.

## 1.2.5
- [x] Add a single TLS-verified H.264 retry for 1080p MP4 certificate failures.
- [x] Verify the retry and full MP4 decode with the reported video.
- [x] Complete candidate and live acceptance.

## 1.2.6
- [x] Focus the Download page on the newest job and leave older saved results in Library.
- [x] Deploy and verify the transition with two videos on the live site.

## 1.2.9

- [x] Add the switcher between the public YouTube and Facebook apps and verify existing YouTube Library entries.

## Downloader shortcuts

- [x] Add direct toolbar shortcuts for all four downloaders.

## MP3 delivery reliability

- [x] Reproduce the reported 403 and verify a complete MP3 on the staged VPS worker with a consistent proxy session.
- [x] Apply the downloader-specific setting and verify both MP3 files through the public site.
