#!/usr/bin/env bash
# Runs on the production Mac mini. scripts/deploy.sh supplies the immutable
# source path and release identity.

set -Eeuo pipefail

if [ "$#" -ne 5 ]; then
  echo "Usage: $0 SOURCE_DIR RELEASE_ID IMAGE APP_VERSION NETWORK" >&2
  exit 2
fi

SOURCE_DIR="$1"
RELEASE_ID="$2"
IMAGE="$3"
APP_VERSION="$4"
NETWORK="$5"

export PATH="/opt/homebrew/bin:/usr/local/bin:/Applications/Docker.app/Contents/Resources/bin:${PATH}"

CONTAINER="meyoutubedownloader"
CANDIDATE="meyoutubedownloader-candidate-${RELEASE_ID}"
ROLLBACK_CONTAINER="meyoutubedownloader-rollback-${RELEASE_ID}"
ROLLBACK_IMAGE="meyoutubedownloader:rollback-${RELEASE_ID}"
ROLLBACK_DIR="/Users/michaelkintner/Services/meYouTubeDownloader-rollbacks/${RELEASE_ID}"
CANDIDATE_URL="http://127.0.0.1:3001"
PRODUCTION_URL="http://127.0.0.1:3000"

CUTOVER_STARTED=0
OLD_RENAMED=0
NEW_STARTED=0

container_exists() {
  docker container inspect "$1" >/dev/null 2>&1
}

wait_for_health() {
  local url="$1"
  local attempts="${2:-45}"
  local i
  for ((i = 1; i <= attempts; i += 1)); do
    if curl -fsS --max-time 3 "${url}/api/health" >/dev/null 2>&1; then
      return 0
    fi
    sleep 1
  done
  return 1
}

cleanup_candidate() {
  set +e
  if container_exists "$CANDIDATE"; then
    docker rm -f "$CANDIDATE" >/dev/null
  fi
  set -e
}

restore_previous() {
  local original_status="$1"
  trap - ERR
  set +e
  echo "ERROR: Deployment verification failed; restoring the previous container." >&2

  if [ "$NEW_STARTED" -eq 1 ] && container_exists "$CONTAINER"; then
    docker logs --tail 120 "$CONTAINER" >&2 || true
    docker rm -f "$CONTAINER" >/dev/null 2>&1 || true
  fi

  if [ "$OLD_RENAMED" -eq 1 ] && container_exists "$ROLLBACK_CONTAINER"; then
    docker rename "$ROLLBACK_CONTAINER" "$CONTAINER" || true
    docker start "$CONTAINER" >/dev/null || true
  elif container_exists "$CONTAINER"; then
    docker start "$CONTAINER" >/dev/null || true
  fi

  if wait_for_health "$PRODUCTION_URL" 30; then
    echo "  Previous production container restored and healthy." >&2
  else
    echo "  CRITICAL: Previous container did not return healthy; inspect ${ROLLBACK_DIR}." >&2
  fi

  cleanup_candidate
  exit "$original_status"
}

handle_error() {
  local status="$?"
  if [ "$CUTOVER_STARTED" -eq 1 ]; then
    restore_previous "$status"
  fi
  cleanup_candidate
  exit "$status"
}

trap handle_error ERR
trap cleanup_candidate EXIT

test -f "${SOURCE_DIR}/Dockerfile.prod"
test -f "${SOURCE_DIR}/scripts/smoke-download.mjs"
test -f "${SOURCE_DIR}/scripts/update-ytdlp.mjs"
container_exists "$CONTAINER"
test "$(docker inspect "$CONTAINER" --format '{{.State.Running}}')" = "true"
docker network inspect "$NETWORK" >/dev/null

if lsof -nP -iTCP:3001 -sTCP:LISTEN >/dev/null 2>&1; then
  echo "ERROR: Candidate port 3001 is already in use." >&2
  exit 1
fi
if container_exists "$CANDIDATE" || container_exists "$ROLLBACK_CONTAINER"; then
  echo "ERROR: A container already exists for release ${RELEASE_ID}." >&2
  exit 1
fi

CURRENT_IMAGE="$(docker inspect "$CONTAINER" --format '{{.Image}}')"
mkdir -p "$ROLLBACK_DIR"
docker inspect "$CONTAINER" >"${ROLLBACK_DIR}/container-before.json"
docker image inspect "$CURRENT_IMAGE" >"${ROLLBACK_DIR}/image-before.json"
docker tag "$CURRENT_IMAGE" "$ROLLBACK_IMAGE"
printf 'release=%s\nprevious_image=%s\nrollback_image=%s\nrollback_container=%s\n' \
  "$RELEASE_ID" "$CURRENT_IMAGE" "$ROLLBACK_IMAGE" "$ROLLBACK_CONTAINER" \
  >"${ROLLBACK_DIR}/rollback.txt"
echo "  Rollback captured: ${ROLLBACK_IMAGE} (${CURRENT_IMAGE})"

docker build --pull \
  --build-arg "YTDLP_REFRESH_DATE=${RELEASE_ID}" \
  --label "com.cnerd.app=meyoutubedownloader" \
  --label "com.cnerd.release=${RELEASE_ID}" \
  -f "${SOURCE_DIR}/Dockerfile.prod" \
  -t "$IMAGE" \
  "$SOURCE_DIR"

docker run -d \
  --name "$CANDIDATE" \
  --network "$NETWORK" \
  --restart no \
  -p 127.0.0.1:3001:3000 \
  -e NODE_ENV=production \
  -e PORT=3000 \
  -e HOME=/tmp \
  -e LISTEN_HOST=0.0.0.0 \
  "$IMAGE" >/dev/null

wait_for_health "$CANDIDATE_URL" 45
node "${SOURCE_DIR}/scripts/smoke-download.mjs" "$CANDIDATE_URL" "$APP_VERSION"
echo "  Candidate image passed health and download smoke tests."

CUTOVER_STARTED=1
docker stop --time 15 "$CONTAINER" >/dev/null
docker rename "$CONTAINER" "$ROLLBACK_CONTAINER"
OLD_RENAMED=1

docker run -d \
  --name "$CONTAINER" \
  --network "$NETWORK" \
  --restart unless-stopped \
  -p 127.0.0.1:3000:3000 \
  -e NODE_ENV=production \
  -e PORT=3000 \
  -e HOME=/tmp \
  -e LISTEN_HOST=0.0.0.0 \
  --label "com.cnerd.app=meyoutubedownloader" \
  --label "com.cnerd.release=${RELEASE_ID}" \
  "$IMAGE" >/dev/null
NEW_STARTED=1

wait_for_health "$PRODUCTION_URL" 45
node "${SOURCE_DIR}/scripts/smoke-download.mjs" "$PRODUCTION_URL" "$APP_VERSION"

CUTOVER_STARTED=0
cleanup_candidate

echo "  Production container: ${CONTAINER}"
echo "  Production image: ${IMAGE}"
echo "  Rollback container: ${ROLLBACK_CONTAINER} (stopped)"
echo "  Rollback evidence: ${ROLLBACK_DIR}"
