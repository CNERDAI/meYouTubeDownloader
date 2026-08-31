# Setup

## Install
Run `npm install`. Install FFmpeg and a current Node.js 22 runtime for local
backend development.

## Run
- `npm run dev:full` — Vite and the YouTube proxy
- `npm run server` — proxy only
- `npm run dev` — frontend only

## Build
- `npm run build` — type-check and build `dist/`
- `docker build -f Dockerfile.prod --build-arg YTDLP_REFRESH_DATE="$(date -u +%Y-%m-%d)" -t meyoutubedownloader:local .`

## Test
- `npm run lint`
- `npm run smoke:download -- http://127.0.0.1:3000 1.1.24`
