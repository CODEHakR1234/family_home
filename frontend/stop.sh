#!/bin/bash
set -euo pipefail
PID_FILE="/tmp/familyhome_frontend.pid"

log() { echo "[$(date '+%Y-%m-%d %H:%M:%S')] $*"; }

if [[ -f "$PID_FILE" ]]; then
  PID="$(cat "$PID_FILE" || true)"
  if [[ -n "${PID}" ]] && kill -0 "$PID" 2>/dev/null; then
    log "🛑 Stopping frontend (PID $PID)"
    kill "$PID" || true
    sleep 1
    if kill -0 "$PID" 2>/dev/null; then
      log "⚠️  Force killing frontend (PID $PID)"
      kill -9 "$PID" || true
    fi
  else
    log "ℹ️  No running process for PID in $PID_FILE"
  fi
  rm -f "$PID_FILE" || true
  log "✅ Stopped"
else
  log "ℹ️  No PID file at $PID_FILE"
fi 