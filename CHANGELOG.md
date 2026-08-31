# Changelog

## Unreleased
- AI documentation scaffold added.

## 1.1.24 - 2026-08-29
- Fixed production YouTube HTTP 403 failures caused by stale `yt-dlp` 2026.03.17.
- Added checksum-verified `yt-dlp` refresh and a 90-day freshness gate to Docker builds.
- Replaced the stale LaunchAgent deployment path with the active Docker target.
- Added staged candidate testing, real-download smoke tests, versioned releases,
  public health verification, and automatic rollback.
- Added a container health check and documented production architecture.
