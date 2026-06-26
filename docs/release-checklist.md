# Release Checklist

This checklist is for preparing `meYouTubeDownloader` for a safe GitHub submission and release.

## 1) Code and behavior verification

- Confirm critical flows manually:
  - URL lookup (`Find`) succeeds for known valid IDs.
  - Download queue progresses end-to-end (queued -> info -> download -> finalize -> complete).
  - Invalid video IDs return expected user-facing errors.
- Confirm footer/version display is correct in the UI.

## 2) Local quality gates

Run from project root:

```bash
npm run lint
npm run build
npm run dev:status
```

Expected:

- Lint has no errors.
- Build completes and regenerates `dist/build-version.json`.
- App/API status is healthy.

## 3) Security and secrets check

- Ensure no secrets are present in tracked files:
  - API keys, tokens, private keys, credentials JSON, `.env` values.
- Verify `.gitignore` includes:
  - `node_modules/`
  - `dist/`
  - `.env*`
  - local logs/temp artifacts
  - editor/tooling local state (`.cursor/`, etc.)

Optional scan examples:

```bash
rg -n "API_KEY|SECRET|TOKEN|PRIVATE KEY|SUPABASE_SERVICE_ROLE_KEY|CLOUDFLARE_API_TOKEN" .
```

## 4) Dependency risk check

```bash
npm audit --omit=dev
```

If findings appear, resolve high/critical issues before publish.

## 5) Version and build metadata

For behavior/UI/API changes, bump patch version in:

- `package.json`
- `package-lock.json` (root `version` and `packages[""]` version)

Then run:

```bash
npm run build
```

And restart proxy/runtime so `api/health` reports the same version.

## 6) Runtime/API smoke test

```bash
curl -sS http://127.0.0.1:3000/api/health
curl -i -sS http://127.0.0.1:3000/api/youtube/info/IbqogLT2RDc
```

Expected:

- `/api/health` returns `status: ok`.
- `/api/youtube/info/:videoId` returns `200` with metadata for valid IDs.

## 7) GitHub submission flow

If repo not initialized:

```bash
git init
git add .
git status
git commit -m "Initial release-ready snapshot"
```

Create and publish with GitHub CLI:

```bash
gh repo create meYouTubeDownloader --private --source=. --remote=origin --push
```

Use `--public` only when you are ready for public visibility.

## 8) Pre-release documentation check

- Ensure `README.md` is current:
  - setup instructions
  - scripts
  - API overview
  - compatibility notes (including `meAudioEditor` workflow guidance)

## 9) Optional release hardening

- Tag release after publish:

```bash
git tag -a vX.Y.Z -m "Release vX.Y.Z"
git push origin --tags
```

- Add a changelog entry summarizing user-visible changes.
