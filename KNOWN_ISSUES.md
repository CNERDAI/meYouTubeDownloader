# Known Issues

## Current Issues
- YouTube can make extractor or media-delivery changes without notice. A fresh
  `yt-dlp` release may still be required between normal application releases.
- Rollback containers, images, and release directories are intentionally kept;
  no retention cleanup runs automatically.

## Risks
- Production currently depends on the Docker network `localwebserver_default`.
- The end-to-end smoke test uses a short CC BY 3.0 video documented by Wikimedia
  Commons and therefore still depends on YouTube availability.

## Workarounds
- Run `npm run deploy` to build against the latest verified stable `yt-dlp`.
- If a cutover fails, deployment restores the previous container automatically.
  Manual rollback instructions and exact artifacts are recorded per release in
  `/Users/michaelkintner/Services/meYouTubeDownloader-rollbacks/` on the server.
