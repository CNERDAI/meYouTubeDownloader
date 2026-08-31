# Deployment

## Platform
Production runs in Docker Desktop on MacMiniServer1. Cloudflare Tunnel forwards
the public hostname to `127.0.0.1:3000`. The live container is named
`meyoutubedownloader` and joins `localwebserver_default`.

## Environment Variables
- `DEPLOY_REMOTE` — SSH host alias; defaults to `deploy-server`.
- `DEPLOY_DOCKER_NETWORK` — Docker network; defaults to `localwebserver_default`.
- `YTDLP_MAX_AGE_DAYS` — updater freshness limit; defaults to 90.
- `SMOKE_VIDEO_ID` — optional smoke-test video override.
- `SMOKE_MAX_WAIT_MS` — optional smoke-test timeout; defaults to 120000.

## Deploy Steps
1. Run `npm run lint` and `npm run build`.
2. Run `npm run deploy`.
3. The deploy script stages a release-specific source directory on the server.
4. The current container/image configuration is captured and tagged for rollback.
5. Docker builds a versioned image and forces a verified `yt-dlp` refresh.
6. A candidate runs on `127.0.0.1:3001` and completes a real download test.
7. The live container is stopped and retained under a release-specific rollback name.
8. The new image starts on port 3000 and repeats the download test.
9. The public `/api/health` response must report the expected app and `yt-dlp` versions.

Any failure after cutover begins removes the failed new container, restores the
previous container name, restarts it, and verifies its health. Rollback evidence
is stored under `/Users/michaelkintner/Services/meYouTubeDownloader-rollbacks/`.
