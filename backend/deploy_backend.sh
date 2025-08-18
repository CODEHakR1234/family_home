#!/bin/bash
# Backend 24/7 deployment script (FastAPI + Uvicorn, PostgreSQL only)
# - Creates/uses Python venv, installs deps
# - Initializes PostgreSQL schema (idempotent)
# - Starts uvicorn in background with nohup
# - Manages PID/log file and health check

set -euo pipefail

# Ensure Homebrew PostgreSQL@16 binaries are on PATH for psycopg build and CLI tools
export PATH="/opt/homebrew/opt/postgresql@16/bin:$PATH"
export PG_CONFIG="/opt/homebrew/opt/postgresql@16/bin/pg_config"

# ========= Config =========
PROJECT_ROOT="/Users/ihagmyeong/Documents/production/family-home"
BACKEND_DIR="$PROJECT_ROOT/backend"
BACKEND_VENV="$BACKEND_DIR/.venv"
LOG_DIR="/Users/ihagmyeong/Logs/family-home"
PID_DIR="/tmp"
BACKEND_PID_FILE="$PID_DIR/familyhome_backend.pid"
BACKEND_HOST="127.0.0.1"
BACKEND_PORT="8000"
ENV_FILE_BACKEND="$BACKEND_DIR/.env"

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

ensure_postgres_running() {
  if command -v pg_isready >/dev/null 2>&1; then
    if ! pg_isready -q; then
      log "🟡 PostgreSQL not running. Attempting to start with pg_ctl..."
      pg_ctl -D /opt/homebrew/var/postgresql@16 -l "$LOG_DIR/postgres.log" start || true
      sleep 2
    fi
  fi
}

require_postgres_url() {
  if [[ -z "${DATABASE_URL:-}" ]]; then
    log "❌ DATABASE_URL is not set in $ENV_FILE_BACKEND"
    exit 1
  fi
  if [[ "$DATABASE_URL" != postgresql* ]]; then
    log "❌ DATABASE_URL must start with 'postgresql' (got: $DATABASE_URL)"
    exit 1
  fi
}

# ========= Start =========
log "🚀 Backend deploy start"
ensure_dir "$LOG_DIR"
cd "$BACKEND_DIR"

# --- Stop existing process (if any) ---
stop_if_running "$BACKEND_PID_FILE" "backend(uvicorn)"

# --- Ensure PostgreSQL is running (best effort) ---
ensure_postgres_running

# --- Venv & Deps ---
if [[ ! -d "$BACKEND_VENV" ]]; then
  log "🔧 Creating Python venv"
  /usr/bin/python3 -m venv "$BACKEND_VENV"
fi
"$BACKEND_VENV/bin/pip" install -q --upgrade pip >/dev/null 2>&1 || true
"$BACKEND_VENV/bin/pip" install -q -r "$BACKEND_DIR/requirements.txt"

# --- Load env ---
if [[ -f "$ENV_FILE_BACKEND" ]]; then
  # shellcheck disable=SC1090
  source "$ENV_FILE_BACKEND"
fi

# --- Validate DB URL (PostgreSQL only) ---
require_postgres_url

# --- Init DB (idempotent) ---
log "🗄️  Initializing database schema (idempotent)"
INIT_OK=0
for i in $(seq 1 10); do
  if "$BACKEND_VENV/bin/python" init_db.py >/dev/null 2>&1; then
    INIT_OK=1; break
  else
    log "⏳ init_db.py attempt $i failed; retrying in 1s"
    sleep 1
  fi
done
if [[ $INIT_OK -ne 1 ]]; then
  log "❌ Failed to initialize database after retries"
  exit 1
fi

# --- Start Uvicorn ---
log "🖥️  Starting backend (uvicorn)"
nohup "$BACKEND_VENV/bin/uvicorn" app.main:app \
  --host "$BACKEND_HOST" --port "$BACKEND_PORT" \
  --workers 2 --proxy-headers --log-level info \
  >> "$LOG_DIR/backend.log" 2>&1 & echo $! > "$BACKEND_PID_FILE"

# --- Health Check ---
health_check "http://$BACKEND_HOST:$BACKEND_PORT/api/health" "Backend"

log "✅ Backend deploy finished"
log "🩺 Docs: http://$BACKEND_HOST:$BACKEND_PORT/docs"
log "📜 Log:  $LOG_DIR/backend.log"
log "🧾 PID:  $BACKEND_PID_FILE" 