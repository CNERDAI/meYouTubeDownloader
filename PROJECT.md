# meYouTubeDownloader

## Purpose
Provide a local-first web interface for downloading authorized YouTube audio or
video through a server-side `yt-dlp` worker.

## Current Status
Version 1.1.24 is deployed as a Docker container on MacMiniServer1. The core
metadata, queue, progress, download, and local-history flows are operational.

## Tech Stack
- React 19, TypeScript, Vite, Tailwind CSS
- Node.js 22, Express, `ytdlp-nodejs`
- `yt-dlp` and FFmpeg
- Docker Desktop on MacMiniServer1, exposed through Cloudflare Tunnel

## Primary Goal
Keep the download engine resilient to upstream YouTube changes while preserving
a simple, verifiable production deployment and rollback path.

## Owner
Michael Kintner

## Notes
Production deployments build a versioned image, refresh and checksum-verify
`yt-dlp`, smoke-test a candidate, and retain the previous container and image.
