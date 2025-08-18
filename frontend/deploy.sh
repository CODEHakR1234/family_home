#!/bin/bash
# Frontend-only 24/7 deployment script for Family Home
# - Builds and starts Next.js in background with nohup
# - Uses PID file for stop/restart
# - Writes logs to a dedicated directory
# - Loads BACKEND_URL from frontend/.env.production.local or environment
# - Expects backend reachable at $BACKEND_URL (e.g., http://localhost:8000)

set -euo pipefail

# ========= Config =========
PROJECT_ROOT="/Users/ihagmyeong/Documents/production/family-home"
FRONTEND_DIR="$PROJECT_ROOT/frontend"
LOG_DIR="/Users/ihagmyeong/Logs/family-home"
PID_DIR="/tmp"
FRONTEND_PID_FILE="$PID_DIR/familyhome_frontend.pid"
FRONTEND_HOST="0.0.0.0"
FRONTEND_PORT="3000"
FRONTEND_ENV_FILE="$FRONTEND_DIR/.env.production.local"

# ========= Helpers =========
log() { echo "[$(date '+%Y-%m-%d %H:%M:%S')] $*"; }

stop_if_running() {
  local pid_file="$1"
  local name="$2"
  if [[ -f "$pid_file" ]]; then
    local pid
    pid="$(cat "$pid_file" || true)"
    if [[ -n "${pid}" ]] && kill -0 "$pid" 2>/dev/null; then
      log "🛑 Stopping $name (PID $pid)"
      kill "$pid" || true
      sleep 1
      if kill -0 "$pid" 2>/dev/null; then
        log "⚠️  Force killing $name (PID $pid)"
        kill -9 "$pid" || true
      fi
    fi
    rm -f "$pid_file" || true
  fi
}

health_check() {
  local url="$1"; shift
  local name="$1"; shift
  local retries=20
  local delay=0.5
  for i in $(seq 1 $retries); do
    if curl -sf "$url" >/dev/null 2>&1; then
      log "✅ $name is healthy: $url"
      return 0
    fi
    sleep "$delay"
  done
  log "❌ $name failed health check: $url"
  return 1
}

ensure_dir() { mkdir -p "$1"; }

# ========= Start =========
log "🚀 Frontend deploy start"
ensure_dir "$LOG_DIR"
cd "$FRONTEND_DIR"

# --- Load env for production (BACKEND_URL) ---
if [[ -f "$FRONTEND_ENV_FILE" ]]; then
  set -a
  # shellcheck disable=SC1090
  source "$FRONTEND_ENV_FILE"
  set +a
fi

# Ensure BACKEND_URL is set (proxy target for API routes)
BACKEND_URL="${BACKEND_URL:-}"
if [[ -z "$BACKEND_URL" ]]; then
  log "❌ BACKEND_URL is not set. Set it in frontend/.env.production.local or export and re-run."
  log "   Example: echo 'BACKEND_URL=http://localhost:8000' > $FRONTEND_ENV_FILE"
  exit 1
fi

# --- Stop existing process ---
stop_if_running "$FRONTEND_PID_FILE" "frontend(next)"

# --- Install & build ---
log "📦 Installing dependencies"
npm ci

log "🔨 Building Next.js (production)"
NODE_ENV=production npm run build

# --- Start ---
log "🌟 Starting frontend (Next.js)"
# Export BACKEND_URL for runtime usage by API route
BACKEND_URL="$BACKEND_URL" nohup npm start -- --port "$FRONTEND_PORT" --hostname "$FRONTEND_HOST" \
  >> "$LOG_DIR/frontend.log" 2>&1 & echo $! > "$FRONTEND_PID_FILE"

# Basic health (port reachability)
health_check "http://127.0.0.1:$FRONTEND_PORT" "Frontend"
log "🔗 Backend URL: $BACKEND_URL"

log "✅ Frontend deploy finished"
log "🌐 Frontend: http://127.0.0.1:$FRONTEND_PORT"
log "📜 Logs:     $LOG_DIR/frontend.log"
log "🧾 PID:      $FRONTEND_PID_FILE" 