#!/bin/bash
# Family Home - Full deploy (PostgreSQL + Backend + Frontend)
#
# What it does
# - Ensures Homebrew PostgreSQL@16 is installed and running
# - Prepares DB/user (idempotent)
# - Configures backend .env with DATABASE_URL (PostgreSQL)
# - Runs backend deploy (uvicorn, venv, deps, schema init)
# - Configures frontend BACKEND_URL and runs deploy (Next.js build/start)
#
# Usage
#   chmod +x deploy_all.sh
#   ./deploy_all.sh
#
# Endpoints
#   Backend:  http://localhost:8000
#   Frontend: http://localhost:3000

set -euo pipefail

PROJECT_ROOT="/Users/ihagmyeong/Documents/production/family-home"
BACKEND_DIR="$PROJECT_ROOT/backend"
FRONTEND_DIR="$PROJECT_ROOT/frontend"
LOG_DIR="/Users/ihagmyeong/Logs/family-home"

export PATH="/opt/homebrew/opt/postgresql@16/bin:$PATH"
export PG_CONFIG="/opt/homebrew/opt/postgresql@16/bin/pg_config"

log() { echo "[$(date '+%Y-%m-%d %H:%M:%S')] $*"; }
ensure_dir() { mkdir -p "$1"; }

ensure_postgres_installed() {
  if ! command -v psql >/dev/null 2>&1; then
    log "📦 Installing PostgreSQL@16 via Homebrew"
    brew install postgresql@16 || true
  fi
}

start_postgres() {
  ensure_dir "$LOG_DIR"
  log "🔌 Starting PostgreSQL@16"
  brew services start postgresql@16 || true
  if command -v pg_isready >/dev/null 2>&1; then
    if ! pg_isready -q; then
      log "🟡 pg_isready reports not ready; starting with pg_ctl"
      pg_ctl -D /opt/homebrew/var/postgresql@16 -l "$LOG_DIR/postgres.log" start || true
      sleep 2
    fi
  fi
}

prepare_database() {
  log "🗄️  Ensuring DB/user"
  createuser -s "$(whoami)" || true
  createdb family_home || true
}

configure_backend_env() {
  log "🧾 Configuring backend .env"
  cd "$BACKEND_DIR"
  test -f .env || cp env.example .env
  if grep -q '^DATABASE_URL=' .env; then
    sed -i '' -e "s|^DATABASE_URL=.*|DATABASE_URL=postgresql+psycopg://$(whoami)@localhost:5432/family_home|" .env
  else
    echo "DATABASE_URL=postgresql+psycopg://$(whoami)@localhost:5432/family_home" >> .env
  fi
}

run_backend() {
  log "🚀 Deploying backend"
  cd "$BACKEND_DIR"
  chmod +x deploy_backend.sh
  ./deploy_backend.sh
}

configure_frontend_env() {
  log "🧾 Configuring frontend env"
  cd "$FRONTEND_DIR"
  echo "BACKEND_URL=http://localhost:8000" > .env.production.local
}

run_frontend() {
  log "🚀 Deploying frontend"
  cd "$FRONTEND_DIR"
  chmod +x deploy.sh
  ./deploy.sh
}

main() {
  ensure_dir "$LOG_DIR"
  ensure_postgres_installed
  start_postgres
  prepare_database
  configure_backend_env
  run_backend
  configure_frontend_env
  run_frontend
  log "✅ All services deployed"
  log "🩺 Backend:  http://localhost:8000/health"
  log "🌐 Frontend: http://localhost:3000"
}

main "$@"
