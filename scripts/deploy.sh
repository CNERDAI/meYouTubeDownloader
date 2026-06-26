#!/usr/bin/env bash
# Deploy meYouTubeDownloader to MacMiniServer1 via Cloudflare Tunnel SSH.
#
#   npm run deploy            – build, sync, install deps, restart service
#   npm run deploy -- --skip-build   – sync + restart only (if you already built)
#
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

REMOTE="deploy-server"
REMOTE_DIR="/Users/michaelkintner/meYouTubeDownloader"
LABEL="com.meyoutubedownloader.dev"

SKIP_BUILD=false
for arg in "$@"; do
  case "$arg" in
    --skip-build) SKIP_BUILD=true ;;
  esac
done

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  meYouTubeDownloader — deploy"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# 1. Build
if [ "$SKIP_BUILD" = false ]; then
  echo "▸ Building production bundle…"
  npm run build
  echo ""
else
  echo "▸ Skipping build (--skip-build)"
  if [ ! -d "$ROOT/dist" ]; then
    echo "  ERROR: dist/ not found. Run npm run build first." >&2
    exit 1
  fi
  echo ""
fi

# 2. Verify SSH connectivity
echo "▸ Verifying SSH to ${REMOTE}…"
if ! ssh -o ConnectTimeout=10 "$REMOTE" echo "ok" &>/dev/null; then
  echo "  ERROR: Cannot reach ${REMOTE}. Check:" >&2
  echo "    • cloudflared is installed (brew install cloudflared)" >&2
  echo "    • ~/.ssh/config has the deploy-server host entry" >&2
  echo "    • The Cloudflare Tunnel on MacMiniServer1 is running" >&2
  echo "    • ssh.cnerd.ai DNS record exists" >&2
  exit 1
fi
echo "  Connected."
echo ""

# 3. Ensure remote directory exists
ssh "$REMOTE" "mkdir -p '${REMOTE_DIR}'"

# 4. Sync files
echo "▸ Syncing files to ${REMOTE}:${REMOTE_DIR}/…"
rsync -az --delete \
  --exclude 'node_modules' \
  --exclude '.git' \
  --exclude '.env.local' \
  --exclude '.DS_Store' \
  -e ssh \
  "$ROOT/" "${REMOTE}:${REMOTE_DIR}/"
echo "  Done."
echo ""

# 5. Install production deps on server
echo "▸ Installing production dependencies…"
ssh "$REMOTE" "export PATH=/opt/homebrew/bin:/usr/local/bin:\$PATH && cd '${REMOTE_DIR}' && npm install --omit=dev --no-audit --no-fund 2>&1"
echo ""

# 5b. Refresh embedded yt-dlp binary (YouTube breaks old builds often)
echo "▸ Updating embedded yt-dlp on server…"
ssh "$REMOTE" "export PATH=/opt/homebrew/bin:/usr/local/bin:\$PATH && cd '${REMOTE_DIR}' && node scripts/update-ytdlp.mjs" || true
echo ""

# 6. Restart the LaunchAgent
echo "▸ Restarting service…"
ssh "$REMOTE" "export PATH=/opt/homebrew/bin:/usr/local/bin:\$PATH && UID_NUM=\$(id -u) && DOMAIN=\"gui/\${UID_NUM}/${LABEL}\" && if launchctl print \"\${DOMAIN}\" >/dev/null 2>&1; then launchctl kickstart -k \"\${DOMAIN}\" && echo '  Service restarted.'; else echo '  WARNING: LaunchAgent not loaded. Run on server: cd ${REMOTE_DIR} && npm run install:prod-service'; fi"
echo ""

# 7. Health check (give the server a moment to start)
echo "▸ Waiting for health check…"
sleep 3
HEALTH=$(ssh "$REMOTE" "export PATH=/opt/homebrew/bin:/usr/local/bin:\$PATH && curl -sf --connect-timeout 5 http://127.0.0.1:3000/api/health 2>/dev/null" || echo "FAIL")
if echo "$HEALTH" | grep -q '"ok"'; then
  echo "  Health check passed."
else
  echo "  WARNING: Health check did not return ok. Check server logs:"
  echo "    ssh deploy-server 'tail -30 ~/Library/Logs/meyoutubedownloader/meyoutubedownloader-err.log'"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  Deploy complete!"
echo "  https://meyoutubedownloader.cnerd.ai"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
