# Product Requirements Document (PRD)

## Document Control

- Product: `meYouTubeDownloader`
- Document ID: `PRD-MEYTDL-001`
- Document Version: `1.0.0`
- Project Version Index (current): `1.1.22`
- Date: `2026-03-24`
- Status: `Draft - Ready for Stakeholder Review`
- Primary Audience: Product, Engineering, QA, Operations, Security, Support
- Language: English

## Executive Summary

`meYouTubeDownloader` is a desktop-focused local web application for downloading YouTube media with a simple GUI. Users paste a YouTube URL, review metadata, select format and quality, then queue downloads that are processed by a local Node proxy powered by `yt-dlp` and `ffmpeg`. The product is optimized for speed, simplicity, and local control, with a secondary objective of clean handoff into downstream editing workflows.

This PRD defines product scope, functional and non-functional requirements, architecture assumptions, metrics, risks, rollout, and acceptance criteria for enterprise-grade planning and execution.

## Business Context

### Problem

Users need a trustworthy, low-friction way to download YouTube media files for lawful personal or production workflows. Existing alternatives frequently create operational issues:

- unsafe or ad-heavy online tools,
- poor transparency around progress and errors,
- weak format/quality control,
- limited local workflow integration.

### Opportunity

A local-first downloader with clear progress, explicit errors, and predictable outputs can serve creators and technical users who prioritize reliability and control.

### Value Proposition

- Faster path from URL to usable file.
- Better output control (`mp3`, `m4a`, `mp4`, `webm`).
- Transparent queue and status behavior.
- Local execution model and straightforward setup.

## Product Vision and Strategy

### Vision

Provide the most reliable local desktop intake workflow for YouTube media conversion and download.

### Strategic Pillars

1. Reliability under real-world extraction variability.
2. Clarity in user-facing status and error handling.
3. Operational simplicity for local development and production usage.
4. Compatibility with adjacent local media editing workflows.

## Scope

### In Scope

- URL intake and validation for YouTube links/IDs.
- Metadata fetch and preview.
- Format and quality selection.
- Download job creation, queuing, polling, and delivery.
- Local download history (Library).
- Health/version visibility.
- Local settings persistence for default choices.

### Out of Scope

- Multi-user identity, auth, and tenancy.
- Cloud sync of jobs/history.
- Rights enforcement workflows or legal adjudication.
- Full media editing capabilities.
- Enterprise SSO, RBAC, or centralized admin console.

## Personas and User Segments

### Persona A: Creator / Editor

- Needs rapid extraction of audio/video assets.
- Optimizes for turnaround time and predictable file output.

### Persona B: Technical Power User

- Wants GUI convenience without losing control over format behavior.
- Values explicit diagnostics and operational scripts.

### Persona C: Developer Operator

- Runs local tools and deploy scripts.
- Needs clear health checks and restart mechanics.

## User Journeys

### Journey 1: Download from URL

1. User enters a YouTube URL.
2. App validates the URL and extracts video ID.
3. App fetches metadata and displays preview.
4. User chooses format/quality.
5. User starts download.
6. User monitors queue progress.
7. User receives browser file save.
8. Entry is written to local Library.

### Journey 2: Batch Queueing

1. User repeats lookup and enqueue actions across videos.
2. Queue displays active, queued, completed, and failed states.
3. User clears completed rows when done.

### Journey 3: Review Download History

1. User opens Library tab.
2. User reviews metadata and source links.
3. User removes specific items or clears all.

## Current Product Surface

### UI Surfaces

- Top bar with tab switching (`Download`, `Library`) and settings icon.
- Download tab: URL input, compliance warning, preview, queue list.
- Library tab: local download history.
- Footer: active jobs indicator and version display.

### API Surface

- `GET /api/health`
- `GET /api/youtube/info/:videoId`
- `POST /api/youtube/jobs`
- `GET /api/youtube/jobs/:jobId/status`
- `GET /api/youtube/jobs/:jobId/file`

## Functional Requirements

### FR-01 URL Input and Validation

- The system shall accept standard `youtube.com` and `youtu.be` URLs.
- The system shall validate presence and structure of video IDs.
- The system shall provide actionable inline errors for invalid input.
- The system shall support Enter key submission in the URL field.

### FR-02 Metadata Fetch and Preview

- The system shall retrieve metadata for valid video IDs.
- The system shall display title, channel, duration, and thumbnail.
- The system shall expose available video quality merge tiers when present.
- The system shall provide fallback behavior if quality tiers are absent.

### FR-03 Format and Quality Selection

- The system shall support output formats: `mp3`, `m4a`, `mp4`, `webm`.
- The system shall support quality selection for audio outputs.
- The system shall support merge quality selection for video outputs.
- The system shall initialize selectors using persisted defaults.

### FR-04 Download Job Lifecycle

- The system shall create a server-side job via API.
- The system shall represent states: queued, fetching/downloading, complete, error.
- The system shall poll job status and update visible progress indicators.
- The system shall present queue position when server slots are constrained.

### FR-05 File Retrieval and Cleanup

- The system shall retrieve completed file output from the server.
- The system shall initiate browser download with a valid filename.
- The system shall remove server job state and temporary artifacts after delivery.

### FR-06 Library Management

- The system shall persist a local record for completed downloads.
- The system shall display list entries with metadata and timestamps.
- The system shall allow removal of individual entries.
- The system shall allow clearing all entries.

### FR-07 Health and Version Reporting

- The system shall expose an API health endpoint.
- The system shall include app version and toolchain health indicators.
- The UI shall display current runtime version and active/ready status.

### FR-08 Settings Persistence

- The system shall persist default format and quality in local storage.
- The system shall apply defaults to subsequent download previews.

## Non-Functional Requirements

### NFR-01 Reliability

- Metadata fetch and download operations shall fail gracefully with clear errors.
- Queue orchestration shall remain stable under concurrent submissions.
- The app shall recover cleanly after process restart, acknowledging in-memory job loss.

### NFR-02 Performance

- Typical metadata fetch should complete within 3 seconds on healthy network.
- Queue state updates should remain responsive under active polling.
- UI interactions should remain fluid on mainstream desktop hardware.

### NFR-03 Security and Privacy

- The backend shall bind to localhost by default.
- The product shall avoid transmitting user media through third-party SaaS by design.
- The product shall avoid storing user credentials in application state.

### NFR-04 Operability

- The system shall provide scripts for local run, build, status, and restart.
- The health endpoint shall expose minimum operational diagnostics.
- Logs shall include sufficient data for first-level troubleshooting.

### NFR-05 Maintainability

- Frontend code shall remain typed and modularized by feature.
- Core constants and shared types shall remain centralized.
- Release process shall include explicit checklist validation.

## Technical Architecture and Constraints

### Frontend

- React + TypeScript + Vite + Tailwind.
- Single-page app with tab-based navigation (no router dependency required).
- Local storage persistence for settings and library history.

### Backend

- Node + Express proxy process.
- `yt-dlp` execution via `ytdlp-nodejs`.
- `ffmpeg/ffprobe` used for merge and media processing flows.
- In-memory job map with temp-file handling in OS temp directory.

### Concurrency Model

- Client controls local active download orchestration.
- Server enforces max concurrent yt-dlp jobs via queue and worker-slot counters.

### Deployment Model

- Local development with split frontend/backend.
- Production mode can serve built frontend + API from single process.
- SSH/rsync-based deployment script and service management scripts.

## Data and State Model

### Persistent Local State

- `meytdl-settings`: user default format/quality preferences.
- `meytdl-library`: completed download history.

### Ephemeral Runtime State

- In-memory server jobs map.
- Client download queue and progress state.
- Temporary downloaded files in OS temp path.

## Compliance and Legal Positioning

- Product UI and docs shall clearly state user responsibility for rights and terms of service.
- Product shall not claim legal entitlement to downloaded content.
- Product shall include compliance notice in primary download flow.

## Observability and Supportability

### Current Baseline

- Console logging for startup, processing, and error events.
- Health endpoint includes app/tooling diagnostics.

### Required Enterprise Enhancements (Roadmap)

- Structured logging format with request/job correlation IDs.
- Error taxonomy for support triage.
- Lightweight diagnostics export for bug reporting.

## Risk Register

### R-01 Upstream Extraction Instability

- Risk: YouTube behavior changes can break extraction flows.
- Impact: download failure spikes.
- Mitigation: regular yt-dlp refresh script, explicit error messaging, health diagnostics.

### R-02 Toolchain Drift (`ffmpeg`, binary pathing)

- Risk: local environment drift causes processing failures.
- Impact: inability to create jobs or merge outputs.
- Mitigation: startup checks, health endpoint visibility, improved install docs.

### R-03 In-Memory Job State Volatility

- Risk: restart drops pending/in-progress jobs.
- Impact: user confusion and perceived reliability loss.
- Mitigation: clear UX messaging; roadmap item for optional durable job ledger.

### R-04 UX Gaps in Error Surfacing

- Risk: silent failure paths reduce trust.
- Impact: increased support burden and abandonment.
- Mitigation: ensure all enqueue failures render user-visible messages.

## Dependencies

### Technical Dependencies

- Node runtime and npm.
- `yt-dlp` binary availability strategy.
- `ffmpeg/ffprobe` availability.
- Browser download API behavior.

### Process Dependencies

- Release checklist completion.
- Version discipline across package metadata and build artifacts.
- Operational scripts for service lifecycle.

## KPI Framework

### Primary KPIs

- Download Start Success Rate.
- Download Completion Rate.
- Median Time to Metadata.
- Median Time to First Progress.
- Median Time to Completion.

### Secondary KPIs

- Error Rate by category (validation, metadata, download, file-send).
- Queue Stall Incidence.
- Daily Active Usage Sessions (if telemetry added).

## Release Plan and Milestones

### Milestone 1: UX and Error Completeness

- Wire settings entrypoint.
- Ensure all fatal enqueue errors are user-visible.
- Improve mobile/touch discoverability for Library actions.

### Milestone 2: Operational Hardening

- Add structured logs and error codes.
- Improve health endpoint detail and startup diagnostics.
- Add guardrails for binary/tool misconfiguration.

### Milestone 3: Quality and Validation

- Add automated API and queue lifecycle tests.
- Add regression coverage for format/quality mapping and file validation.
- Formalize release gates and rollback checks.

## Acceptance Criteria

### Product-Level Acceptance

- Users can complete URL-to-file flow with visible state transitions.
- Queue reliably processes multiple jobs within configured concurrency.
- Completed downloads appear in Library with correct metadata.
- Health endpoint accurately reports runtime status and version.
- Key error conditions return actionable messages.

### Operational Acceptance

- Build and production startup scripts execute successfully.
- Release checklist can be completed without manual workaround steps.
- Version metadata remains consistent between app and build outputs.

## Open Issues and Known Gaps

- Settings icon is present but panel integration is incomplete.
- Certain enqueue failure paths are not shown directly in UI.
- Keyboard shortcut hook is present but not wired in current UI flow.
- No formal automated test suite is configured in current package scripts.

## Traceability Matrix

| Requirement | Primary Components |
|---|---|
| FR-01 | URL input component, URL parsing/validation service |
| FR-02 | Metadata API route, preview UI |
| FR-03 | Format/quality selectors, constants, settings store |
| FR-04 | Download manager, jobs API, queue UI |
| FR-05 | File endpoint, blob-save workflow, temp cleanup |
| FR-06 | Library store and library view |
| FR-07 | Health API, footer version logic |
| FR-08 | Settings store and preview defaults |

## Governance and Change Management

- PRD owner: Product/Engineering lead for `meYouTubeDownloader`.
- Change process: minor updates increment patch in Document Version; major scope/strategy updates increment minor/major.
- Review cadence: per milestone and before each production release.

## Appendix A: Glossary

- `yt-dlp`: command-line downloader used for metadata and media extraction.
- `ffmpeg`: media processing tool used for merge/transcode flows.
- Merge quality: abstraction layer mapping to video+audio format selection behavior.
- Library: local history list of completed downloads.

## Appendix B: Version Indexing Log

- `1.0.0` - Initial enterprise PRD creation for full project scope.
