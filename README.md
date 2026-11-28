# meYouTubeDownloader

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js 22+](https://img.shields.io/badge/Node.js-22%2B-339933.svg)](https://nodejs.org/)
[![Docker ready](https://img.shields.io/badge/Docker-ready-2496ED.svg)](#host-it-yourself)
[![Live demo](https://img.shields.io/badge/Live-demo-e11d48.svg)](https://meyoutubedownloader.cnerd.ai/)

**A powerful tool to preserve videos before YouTube takes them down.**

Some videos do not stay up. Keep your own copy of sensitive videos that YouTube might remove because they tell too much of the story.

Save the audio or video, plus the full description, details, and transcript, in one step. It is a great way to review creator content, study it closely, and really understand what was said. It is also a power tool for learning and for building training material for AI.

Paste a link, pick a format, and download. Run it on your own computer or host it on your own server.

**Try it:** [https://meyoutubedownloader.cnerd.ai/](https://meyoutubedownloader.cnerd.ai/)

> Only download content you have the right to use. You are responsible for following YouTube's Terms of Service and copyright law.

## Screenshots

**Pick your format, quality, and transcript source**

![Download options: format, audio quality, and transcript source](docs/images/download-options.jpg)

**Get the video, description, details, and full transcript**

![Finished download with copy and save buttons and the transcript](docs/images/details-transcript.jpg)

*Screenshot credit: the video shown is "Hermes Agent, but 100% uncensored... it's insane" by [David Ondrej](https://www.youtube.com/@DavidOndrej) on YouTube. The video, thumbnail, and transcript belong to the creator and are shown only to demonstrate the app.*

## Contents

- [Screenshots](#screenshots)
- [What it does](#what-it-does)
- [Quick start](#quick-start-your-own-computer)
- [Proxy setup](#proxy-setup)
- [Host it yourself](#host-it-yourself)
- [Settings](#settings)
- [Commands](#commands)
- [API](#api)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [Security](#security)
- [License](#license)

## What it does

- **Audio and video downloads:** MP3, M4A, MP4, and WebM with quality choices.
- **Video details:** title, channel, description, and metadata.
- **Transcripts:** pulled from YouTube captions first. If a video has no captions, the server can transcribe the audio with whisper.cpp.
- **Details only mode:** get the description, metadata, and transcript without downloading the media file.
- **Exports:** copy to clipboard or save as Text, Markdown, or JSON, with timestamps.
- **Library:** past results are saved in your browser on your device.
- **Queue with live progress:** see each job from start to finished file.

## Quick start (your own computer)

You need [Node.js 22](https://nodejs.org/) or newer and [FFmpeg](https://ffmpeg.org/download.html).

```bash
git clone https://github.com/CNERDAI/meYouTubeDownloader.git
cd meYouTubeDownloader
npm install
npm run dev:full
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000).

On a home internet connection you usually do not need a proxy. On a hosted server you usually do. See the next section.

## Proxy setup

YouTube often blocks requests from data center IP addresses (VPS and cloud servers). The fix is to send the YouTube traffic through a proxy account.

### 1. Get a proxy account

This project is built and tested with Webshare:

**[Get a Webshare proxy account](https://www.webshare.io/?referral_code=1k4676t93mma)**

*Disclosure: this is an affiliate link. If you sign up through it, the project owner may earn a commission at no extra cost to you. It helps support this project.*

Any provider that gives you a standard HTTP or SOCKS5 proxy URL will also work.

### 2. Add it to your `.env` file

```bash
cp .env.example .env
```

Open `.env` and set your proxy URL:

```bash
YTDLP_PROXY=http://USERNAME:PASSWORD@HOST:PORT
```

For a Webshare rotating proxy it looks like this. Copy the exact username, password, host, and port from your Webshare dashboard:

```bash
YTDLP_PROXY=http://USERNAME-rotate:PASSWORD@p.webshare.io:80
```

### 3. Restart and check

Restart the server, then open **Settings** in the app. The Proxy section shows whether a proxy is set. You can also check the API:

```bash
curl http://127.0.0.1:3000/api/health
```

Look for `"proxyConfigured": true`.

Your proxy login stays on your server. It is passed to yt-dlp through the environment and is never written to logs or returned by the API. The `.env` file is ignored by git, so it will not be pushed to GitHub.

## Host it yourself

You need a server that can run Docker, such as a VPS (Hostinger VPS, DigitalOcean, and similar). Basic shared web hosting will not work because the app needs a long-running Node server, FFmpeg, and yt-dlp.

### Option A: Docker (recommended)

```bash
git clone https://github.com/CNERDAI/meYouTubeDownloader.git
cd meYouTubeDownloader
cp .env.example .env        # add your YTDLP_PROXY
npm ci
npm run build               # creates dist/
docker compose up -d --build
```

The app runs at `http://127.0.0.1:3000` on the server. The image includes FFmpeg, a fresh checksum-verified yt-dlp, and whisper.cpp with the `small` model for transcripts. The first build takes a while because it compiles whisper.cpp and downloads the model.

To update later:

```bash
git pull
npm ci && npm run build
YTDLP_REFRESH_DATE=$(date -u +%Y-%m-%d) docker compose up -d --build
```

Setting `YTDLP_REFRESH_DATE` forces a new yt-dlp download. Do this when downloads start failing, since YouTube changes often.

### Option B: Node without Docker

```bash
npm ci
npm run build
cp .env.example .env        # add your YTDLP_PROXY
npm run start:prod
```

Install FFmpeg on the server first. Transcript fallback also needs [whisper.cpp](https://github.com/ggml-org/whisper.cpp). Set `WHISPER_BINARY` and `WHISPER_MODEL` in `.env`. Without them, captions-based transcripts still work.

### Putting it on the internet

The server listens on `127.0.0.1` only. To reach it from a domain name, put one of these in front of it:

- A reverse proxy such as Caddy or Nginx with HTTPS
- A Cloudflare Tunnel

**Add a login in front of it.** The app has no user accounts. Anyone who can reach it can use your server and your proxy data. Cloudflare Access or basic auth on your reverse proxy both work.

## Settings

All settings are optional and go in `.env` or your server environment.

| Setting | Default | What it does |
| --- | --- | --- |
| `YTDLP_PROXY` | none | Proxy URL for YouTube traffic |
| `PORT` | `3000` (built), `3001` (dev) | Server port |
| `LISTEN_HOST` | `127.0.0.1` | Address to listen on. The Docker image uses `0.0.0.0` |
| `MAX_CONCURRENT_YTDLP_JOBS` | `2` | Downloads that run at the same time |
| `READY_JOB_TTL_MS` | `900000` | How long finished files stay on the server (15 minutes) |
| `YTDLP_BINARY` | auto | Path to a specific yt-dlp |
| `FFMPEG_LOCATION` | auto | Folder that holds ffmpeg and ffprobe |
| `WHISPER_BINARY` | `/usr/local/bin/whisper-cli` | whisper.cpp program for transcript fallback |
| `WHISPER_MODEL` | `/opt/whisper/ggml-small.bin` | whisper.cpp model file |

If you already set `HTTP_PROXY` and `HTTPS_PROXY` on your server, the app uses those when `YTDLP_PROXY` is empty.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev:full` | Start the app and API for development |
| `npm run build` | Build the production app into `dist/` |
| `npm run start:prod` | Serve the built app and API on port 3000 |
| `npm test` | Run the tests |
| `npm run lint` | Check code style |
| `npm run update:ytdlp` | Refresh and verify the bundled yt-dlp |
| `npm run smoke:download -- http://127.0.0.1:3000` | Run a real download check against a running server |

The `npm run deploy` commands call the owner's private server scripts, which are not part of this repository. Use the Docker steps above instead.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Server status, versions, proxy and transcript readiness |
| GET | `/api/youtube/info/:videoId` | Video metadata |
| POST | `/api/youtube/jobs` | Start a download or details job |
| GET | `/api/youtube/jobs/:jobId/status` | Job progress |
| GET | `/api/youtube/jobs/:jobId/file` | Download the finished file |
| GET | `/api/youtube/jobs/:jobId/details` | Description, metadata, and transcript |
| POST | `/api/youtube/jobs/:jobId/details/retry` | Retry details collection |
| POST | `/api/youtube/jobs/:jobId/complete` | Tell the server the file was received so it can clean up |

## Troubleshooting

| Problem | What to try |
| --- | --- |
| "Sign in to confirm you're not a bot" or HTTP 429 | Set `YTDLP_PROXY`. If it is already set, wait a minute and retry. YouTube limits some requests even through a proxy. |
| Downloads worked, then stopped | Rebuild with a new `YTDLP_REFRESH_DATE`, or run `npm run update:ytdlp`. |
| Proxy shows "not set" | Check that `.env` is in the project folder and restart the server. With Docker, run `docker compose up -d` again. |
| No transcript | The video may have no captions. Check that `transcription.ready` is `true` in `/api/health` for audio fallback. |
| "YouTube proxy server is not running" | Start the API with `npm run dev:full` or `npm run start:prod`. |

## How it is built

- Frontend: React, TypeScript, Vite, Tailwind CSS
- Server: Node.js and Express (`server/youtube-proxy.js`)
- Download engine: [yt-dlp](https://github.com/yt-dlp/yt-dlp) and FFmpeg
- Transcript fallback: [whisper.cpp](https://github.com/ggml-org/whisper.cpp)

## Works with meAudioEditor

Download as MP3 or M4A here, then import the file into meAudioEditor to trim, clean up, and export.

## Contributing

Bug reports and pull requests are welcome.

1. Open an [issue](https://github.com/CNERDAI/meYouTubeDownloader/issues) first for larger changes so we can agree on the approach.
2. Fork the repo and create a branch for your change.
3. Run `npm run lint` and `npm test` before you open a pull request.
4. Keep pull requests small and explain what changed and why.

See [CHANGELOG.md](CHANGELOG.md) for release history and [ROADMAP.md](ROADMAP.md) for planned work.

## Security

- Never commit your `.env` file or proxy login. `.env` is ignored by git.
- Do not paste proxy URLs, passwords, or tokens into issues or pull requests.
- If you find a security problem, please report it privately through [GitHub security advisories](https://github.com/CNERDAI/meYouTubeDownloader/security/advisories/new) and not in a public issue.

## License

[MIT](LICENSE). Developed by CNerd dba of LandWorks Services LLC by Michael Kintner.

This project is not affiliated with or endorsed by YouTube or Google.
