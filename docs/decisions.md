# Decisions

## 2026-08-29 — Verified Docker deployment

Production uses versioned Docker images rather than the legacy LaunchAgent.
Each release refreshes and checksum-verifies `yt-dlp`, rejects a binary older
than 90 days, tests a candidate container with a real short download, and keeps
the previous container/image plus inspection evidence for rollback.

Document important technical and business decisions here.

## Decision Log
