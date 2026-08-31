#!/usr/bin/env bash
# Build and deploy a versioned Docker release to MacMiniServer1.
#
#   npm run deploy
#   npm run deploy -- --skip-build   # reuse an already verified dist/
#
# The remote deploy stages and smoke-tests a candidate before replacing the
# live container. The previous image and stopped container are retained.

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

REMOTE="${DEPLOY_REMOTE:-deploy-server}"
APP_VERSION="$(node -e "const fs=require('node:fs'); console.log(JSON.parse(fs.readFileSync('package.json','utf8')).version)")"
RELEASE_ID="v${APP_VERSION}-$(date -u +%Y%m%dT%H%M%SZ)"
REMOTE_DIR="/Users/michaelkintner/Services/meYouTubeDownloader-releases/${RELEASE_ID}/source"
IMAGE="meyoutubedownloader:${RELEASE_ID}"
NETWORK="${DEPLOY_DOCKER_NETWORK:-localwebserver_default}"

SKIP_BUILD=false
for arg in "$@"; do
  case "$arg" in
    --skip-build) SKIP_BUILD=true ;;
    *)
      echo "ERROR: Unknown deploy argument: $arg" >&2
      exit 2
      ;;
  esac
done

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  meYouTubeDownloader — ${RELEASE_ID}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

if [ "$SKIP_BUILD" = false ]; then
  echo "▸ Building production bundle…"
  npm run build
  echo ""
else
  echo "▸ Reusing production bundle (--skip-build)"
  if [ ! -f "$ROOT/dist/index.html" ] || [ ! -f "$ROOT/dist/build-version.json" ]; then
    echo "ERROR: verified dist output is missing. Run npm run build first." >&2
    exit 1
  fi
  DIST_VERSION="$(node -e "const fs=require('node:fs'); console.log(JSON.parse(fs.readFileSync('dist/build-version.json','utf8')).version)")"
  if [ "$DIST_VERSION" != "$APP_VERSION" ]; then
    echo "ERROR: dist version ${DIST_VERSION} does not match package version ${APP_VERSION}." >&2
    exit 1
  fi
  echo ""
fi

echo "▸ Verifying production target…"
if ! ssh -o ConnectTimeout=10 "$REMOTE" \
  "export PATH=/opt/homebrew/bin:/usr/local/bin:/Applications/Docker.app/Contents/Resources/bin:\$PATH; docker inspect meyoutubedownloader >/dev/null && docker network inspect '${NETWORK}' >/dev/null"; then
  echo "ERROR: The live container or Docker network is unavailable on ${REMOTE}." >&2
  exit 1
fi
echo "  Target: ${REMOTE} / container meyoutubedownloader / network ${NETWORK}"
echo ""

echo "▸ Staging immutable release source…"
ssh "$REMOTE" "mkdir -p '${REMOTE_DIR}'"
rsync -az \
  --exclude 'node_modules' \
  --exclude '.git' \
  --exclude '.env*' \
  --exclude '.DS_Store' \
  --exclude '.agents' \
  --exclude '.cnerd' \
  -e ssh \
  "$ROOT/" "${REMOTE}:${REMOTE_DIR}/"
echo "  Staged: ${REMOTE}:${REMOTE_DIR}"
echo ""

echo "▸ Building, smoke-testing, and switching the production container…"
ssh "$REMOTE" \
  "bash '${REMOTE_DIR}/scripts/remote-docker-deploy.sh' '${REMOTE_DIR}' '${RELEASE_ID}' '${IMAGE}' '${APP_VERSION}' '${NETWORK}'"
echo ""

echo "▸ Verifying the public endpoint…"
PUBLIC_HEALTH="$(curl -fsS --max-time 15 https://meyoutubedownloader.cnerd.ai/api/health)"
node -e '
  const health = JSON.parse(process.argv[1]);
  const expected = process.argv[2];
  if (health.status !== "ok") throw new Error(`unexpected status: ${health.status}`);
  if (health.appVersion !== expected) {
    throw new Error(`expected app ${expected}, received ${health.appVersion}`);
  }
  if (!/^\d{4}\.\d{2}\.\d{2}/u.test(health.ytdlpVersion || "")) {
    throw new Error(`invalid yt-dlp version: ${health.ytdlpVersion}`);
  }
  console.log(`  Public health passed: app=${health.appVersion} yt-dlp=${health.ytdlpVersion}`);
' "$PUBLIC_HEALTH" "$APP_VERSION"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  Deploy complete: ${RELEASE_ID}"
echo "  https://meyoutubedownloader.cnerd.ai"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
