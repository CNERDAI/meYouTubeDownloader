# meYouTubeDownloader

A desktop-focused YouTube downloader app with a React UI and local Node proxy.

## Try It

- Live app: [https://meyoutubedownloader.cnerd.ai/](https://meyoutubedownloader.cnerd.ai/)

## What it does

- Fetches YouTube video metadata quickly from a pasted URL.
- Downloads audio (`mp3`, `m4a`) and video (`mp4`, `webm`) via a local proxy.
- Shows full lifecycle progress from queue start to final file save.
- Supports concurrent job queueing and per-job status updates.

## Stack

- Frontend: React + TypeScript + Vite
- Backend/proxy: Node + Express + `ytdlp-nodejs`
- Download engine: `yt-dlp` (+ `ffmpeg` for merge/post-process flows)

## Local run

```bash
npm install
npm run dev:full
```

Useful scripts:

- `npm run dev` - frontend only
- `npm run server` - proxy only
- `npm run dev:status` - runtime health/status
- `npm run build` - production build + build version metadata
- `npm run smoke:download -- BASE_URL [APP_VERSION]` - health + real-download smoke test
- `npm run update:ytdlp` - refresh and verify the embedded `yt-dlp` binary
- `npm run start:prod` - serve built app and API on `127.0.0.1:3000`
- `npm run deploy` - staged Docker deployment with smoke tests and rollback

## API overview

- `GET /api/health`
- `GET /api/youtube/info/:videoId`
- `POST /api/youtube/jobs`
- `GET /api/youtube/jobs/:jobId/status`
- `GET /api/youtube/jobs/:jobId/file`

## Compatibility with meAudioEditor

`meYouTubeDownloader` works very well as a front-end content intake step for `meAudioEditor` workflows:

- Export `mp3` for direct edit/import in audio projects.
- Export `m4a` when you want compact AAC input with good quality.
- Use the metadata preview (title/channel/duration) to quickly identify source clips before import.
- The queue and progress phases help batch multiple source clips before moving them into `meAudioEditor`.

Recommended handoff path:

1. Download from `meYouTubeDownloader` as `mp3` or `m4a`.
2. Import the file into `meAudioEditor`.
3. Perform trim, cleanup, leveling, and final edit/export in `meAudioEditor`.

## Notes

- You are responsible for content rights and platform terms.
- If the proxy reports health issues, check `ffmpeg`/`yt-dlp` availability via `GET /api/health`.
