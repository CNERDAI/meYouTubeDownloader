# Architecture

## Overview
The React client calls same-origin Express endpoints. Express owns metadata
extraction, a bounded download queue, temporary media files, and delivery to the
browser. `yt-dlp` handles YouTube extraction; FFmpeg handles merging and audio
post-processing.

## Frontend
React + TypeScript under `src/`. Zustand stores manage settings, queue state,
and browser-local download history.

## Backend
`server/youtube-proxy.js` serves the production frontend and `/api/youtube/*`.
It resolves a `yt-dlp` binary, supplies the Node JavaScript runtime, validates
formats, limits concurrent jobs, and exposes runtime details through
`/api/health`.

## Database
None. Completed history and settings are browser-local; active jobs and output
paths are held in server memory.

## Authentication
None. Network access is controlled outside the app by the deployment platform.

## Storage
Media is written to the operating system temporary directory and removed after
successful delivery. No persistent media library exists on the server.

## Deployment
`scripts/deploy.sh` stages an immutable release directory on MacMiniServer1 and
invokes `scripts/remote-docker-deploy.sh`. The remote script preserves the
current image/configuration, builds a versioned image, tests it on port 3001,
then switches the `meyoutubedownloader` container on port 3000. Verification
failure automatically restores the previous container.

## Important Files
- `server/youtube-proxy.js` — API and download worker
- `Dockerfile.prod` — production image and health check
- `scripts/update-ytdlp.mjs` — checksum and freshness enforcement
- `scripts/smoke-download.mjs` — end-to-end health/download verification
- `scripts/deploy.sh` — workstation deployment entry point
- `scripts/remote-docker-deploy.sh` — staged production cutover/rollback
