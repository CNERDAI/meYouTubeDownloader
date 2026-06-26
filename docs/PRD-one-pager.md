# PRD One-Pager

## Document Control

- Product: `meYouTubeDownloader`
- Document ID: `PRD-MEYTDL-001-OP`
- Document Version: `1.0.0`
- Project Version Index (current): `1.1.22`
- Date: `2026-03-24`
- Status: `Draft`

## Product Summary

`meYouTubeDownloader` is a local-first desktop web app that converts a pasted YouTube URL into downloadable audio or video files. It provides metadata preview, format/quality selection, queue-based processing, and local history tracking, powered by a React frontend and a local Node proxy using `yt-dlp` and `ffmpeg`.

## Problem We Solve

Users need a reliable, transparent, and local alternative to ad-heavy or unreliable download tools. They need quick control over output formats and clear progress/error visibility without command-line complexity.

## Target Users

- Creators/editors downloading source media for production workflows.
- Technical users who want GUI simplicity with robust behavior.
- Developers/operators managing local media tooling.

## Goals

- Deliver a fast URL-to-file workflow with clear UI states.
- Support common output formats: `mp3`, `m4a`, `mp4`, `webm`.
- Make queue/progress/errors explicit and actionable.
- Keep execution local and easy to operate.

## Non-Goals

- Multi-user auth, cloud sync, or SaaS account model.
- Built-in media editing suite.
- Rights enforcement workflow beyond user responsibility notices.

## Core User Flow

1. Paste YouTube URL and validate.
2. Fetch and preview metadata.
3. Choose format/quality.
4. Start download (job queued and processed).
5. Monitor progress and status.
6. Save file via browser.
7. View completed item in Library.

## Key Requirements

- Validate YouTube URLs and surface clear inline errors.
- Show metadata preview (title, channel, duration, thumbnail).
- Provide audio quality and video merge-quality options.
- Support queueing with visible statuses and queue position.
- Persist local settings defaults and local download history.
- Expose health endpoint with app/tooling diagnostics.

## Architecture Snapshot

- Frontend: React + TypeScript + Vite + Tailwind.
- Backend: Node + Express local proxy.
- Download engine: `yt-dlp` (via `ytdlp-nodejs`).
- Media processing: `ffmpeg/ffprobe`.
- State: localStorage (settings/library), in-memory jobs, temp files.

## API Surface

- `GET /api/health`
- `GET /api/youtube/info/:videoId`
- `POST /api/youtube/jobs`
- `GET /api/youtube/jobs/:jobId/status`
- `GET /api/youtube/jobs/:jobId/file`

## Success Metrics

- Download start success rate.
- Download completion rate.
- Median time to metadata.
- Median time to first progress event.
- Error rate by failure category.

## Top Risks and Mitigations

- Upstream extraction changes -> keep yt-dlp refresh workflow current.
- Toolchain drift (`ffmpeg`/binary path issues) -> health diagnostics and startup checks.
- In-memory jobs lost on restart -> user messaging and future persistence option.
- UX visibility gaps on failure paths -> ensure all fatal errors are shown in UI.

## Current Gaps (Priority)

- Settings icon exists but panel entrypoint wiring is incomplete.
- Some enqueue failures are only logged, not shown to users.
- No formal automated test suite in package scripts.

## Next 90-Day Plan

- Month 1: UX/error completeness and settings wiring.
- Month 2: operational hardening and structured diagnostics.
- Month 3: automated API/queue regression coverage.

## Acceptance Criteria

- End-to-end URL-to-file flow works with visible status transitions.
- Queue behaves correctly under configured concurrency limits.
- Completed downloads appear in Library with expected metadata.
- Health endpoint reports accurate app and toolchain status.
- Common failures return actionable user-facing messages.
