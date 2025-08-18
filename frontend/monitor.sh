#!/bin/bash
# Frontend monitor: restarts via deploy.sh if down
set -euo pipefail

PID_FILE="/tmp/familyhome_frontend.pid"
LOG_FILE="/Users/ihagmyeong/Logs/family-home/frontend.log"
FRONTEND_DIR="/Users/ihagmyeong/Documents/production/family-home/frontend"

log() { echo "[$(date '+%Y-%m-%d %H:%M:%S')] $*"; }

while true; do
  if [[ -f "$PID_FILE" ]]; then
    PID="$(cat "$PID_FILE" || true)"
    if [[ -n "${PID}" ]] && kill -0 "$PID" 2>/dev/null; then
      sleep 10
      continue
    fi
  fi
  log "⚠️  Frontend not running. Restarting..."
  cd "$FRONTEND_DIR"
  chmod +x ./deploy.sh
  ./deploy.sh >> "$LOG_FILE" 2>&1 || true
  sleep 10
done