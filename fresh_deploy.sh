#!/bin/bash
# Family Home - Fresh Deploy (완전 초기화 및 새로 배포)
#
# What it does
# - Stops all running services
# - Drops and recreates database
# - Clears all uploads
# - Removes all generated files
# - Fresh deployment from scratch
# - Production-ready deployment
#
# Usage
#   chmod +x fresh_deploy.sh
#   ./fresh_deploy.sh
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

stop_all_services() {
  log "🛑 모든 서비스 중지 중..."
  
  # Backend 프로세스 중지
  pkill -f "uvicorn.*family-home\|uvicorn.*app.main" || true
  pkill -f "python.*run.py" || true
  
  # Frontend 프로세스 중지
  pkill -f "next\|npm.*start" || true
  
  # PID 파일들 정리
  rm -f /tmp/familyhome_*.pid || true
  
  log "✅ 모든 서비스가 중지되었습니다"
}

ensure_postgres_running() {
  log "🔌 PostgreSQL 시작 중..."
  
  # 기존 PostgreSQL 프로세스 강제 종료
  pkill -f postgres || true
  sleep 2
  
  # PostgreSQL 서비스 시작
  if ! brew services start postgresql@16; then
    log "❌ PostgreSQL 서비스 시작 실패"
    return 1
  fi
  
  # 연결 확인 (더 긴 대기 시간)
  local retries=30
  local delay=2
  for i in $(seq 1 $retries); do
    if pg_isready -q; then
      log "✅ PostgreSQL가 실행 중입니다"
      return 0
    fi
    log "🟡 PostgreSQL 시작 대기 중... ($i/$retries)"
    sleep "$delay"
  done
  
  log "❌ PostgreSQL 시작 실패"
  return 1
}

reset_database() {
  log "🗄️ 데이터베이스 완전 초기화 중..."
  
  # 기존 연결 강제 종료
  log "🔌 기존 데이터베이스 연결 종료 중..."
  psql -d postgres -c "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = 'family_home' AND pid <> pg_backend_pid();" || true
  
  # 기존 데이터베이스 삭제
  if dropdb family_home 2>/dev/null; then
    log "✅ 기존 데이터베이스가 삭제되었습니다"
  else
    log "🟡 기존 데이터베이스가 없거나 삭제할 수 없습니다"
  fi
  
  # 새 데이터베이스 생성
  if createdb family_home; then
    log "✅ 새 데이터베이스가 생성되었습니다"
  else
    log "❌ 새 데이터베이스 생성 실패"
    return 1
  fi
  
  log "✅ 데이터베이스가 초기화되었습니다"
}

clear_uploads() {
  log "📁 업로드 파일들 정리 중..."
  
  # uploads 폴더 내용 삭제 (더 안전한 방법)
  if [ -d "$BACKEND_DIR/uploads" ]; then
    find "$BACKEND_DIR/uploads" -mindepth 1 -delete 2>/dev/null || true
    log "✅ 기존 업로드 파일들이 삭제되었습니다"
  fi
  
  # uploads 폴더 재생성
  mkdir -p "$BACKEND_DIR/uploads/photos"
  
  log "✅ 업로드 파일들이 정리되었습니다"
}

remove_generated_files() {
  log "🧹 생성된 파일들 정리 중..."
  
  # Backend
  rm -rf "$BACKEND_DIR/.venv" 2>/dev/null || true
  rm -f "$BACKEND_DIR/.env" 2>/dev/null || true
  
  # Frontend
  rm -rf "$FRONTEND_DIR/.next" 2>/dev/null || true
  rm -rf "$FRONTEND_DIR/node_modules" 2>/dev/null || true
  rm -f "$FRONTEND_DIR/package-lock.json" 2>/dev/null || true
  rm -f "$FRONTEND_DIR/tsconfig.tsbuildinfo" 2>/dev/null || true
  rm -f "$FRONTEND_DIR/.env.production.local" 2>/dev/null || true
  
  log "✅ 생성된 파일들이 정리되었습니다"
}

deploy_backend() {
  log "🚀 백엔드 배포 중..."
  
  cd "$BACKEND_DIR"
  
  # Python 가상환경 생성
  python3 -m venv .venv
  
  # 가상환경 활성화
  source .venv/bin/activate
  
  # 의존성 설치
  pip install -r requirements.txt
  
  # 환경변수 설정
  cp env.example .env
  sed -i '' -e "s|^DATABASE_URL=.*|DATABASE_URL=postgresql+psycopg://$(whoami)@localhost:5432/family_home|" .env
  
  # 데이터베이스 스키마 생성
  python init_db.py
  
  log "✅ 백엔드 배포가 완료되었습니다"
}

deploy_frontend() {
  log "🚀 프론트엔드 배포 중..."
  
  cd "$FRONTEND_DIR"
  
  # 의존성 설치
  npm install
  
  # 환경변수 설정
  echo "BACKEND_URL=http://localhost:8000" > .env.production.local
  
  # 프로덕션 빌드
  npm run build
  
  log "✅ 프론트엔드 배포가 완료되었습니다"
}

start_production_services() {
  log "🌟 프로덕션 서비스 시작 중..."
  
  # Backend 시작 (프로덕션 모드)
  cd "$BACKEND_DIR"
  source .venv/bin/activate
  nohup uvicorn app.main:app --host 127.0.0.1 --port 8000 --workers 1 >> "$LOG_DIR/backend.log" 2>&1 &
  echo $! > /tmp/familyhome_backend.pid
  
  # Frontend 시작 (프로덕션 모드)
  cd "$FRONTEND_DIR"
  nohup npm start -- --port 3000 --hostname 0.0.0.0 >> "$LOG_DIR/frontend.log" 2>&1 &
  echo $! > /tmp/familyhome_frontend.pid
  
  log "✅ 프로덕션 서비스가 시작되었습니다"
}

health_check() {
  log "🩺 서비스 상태 확인 중..."
  
  # Backend 헬스체크
  local backend_retries=20
  local backend_delay=1
  for i in $(seq 1 $backend_retries); do
    if curl -sf "http://127.0.0.1:8000/health" >/dev/null 2>&1; then
      log "✅ Backend가 정상 실행 중입니다"
      break
    fi
    if [ $i -eq $backend_retries ]; then
      log "❌ Backend 시작 실패"
      return 1
    fi
    sleep "$backend_delay"
  done
  
  # Frontend 헬스체크
  local frontend_retries=20
  local frontend_delay=1
  for i in $(seq 1 $frontend_retries); do
    if curl -sf "http://127.0.0.1:3000" >/dev/null 2>&1; then
      log "✅ Frontend가 정상 실행 중입니다"
      break
    fi
    if [ $i -eq $frontend_retries ]; then
      log "❌ Frontend 시작 실패"
      return 1
    fi
    sleep "$frontend_delay"
  done
  
  return 0
}

show_deployment_info() {
  log "📊 배포 정보"
  log "🩺 Backend:  http://127.0.0.1:8000/health"
  log "🌐 Frontend: http://127.0.0.1:3000"
  log "📊 관리자 계정: admin / admin1234"
  log "👥 테스트 계정: family / 1234"
  log "📋 로그 위치: $LOG_DIR/"
  log "🔄 서비스 재시작: ./restart_services.sh"
  log "🛑 서비스 중지: ./stop_services.sh"
}

main() {
  log "🚀 Family Home 완전 초기화 및 새로 배포"
  
  ensure_dir "$LOG_DIR"
  
  # 1. 모든 서비스 중지
  stop_all_services
  
  # 2. PostgreSQL 시작
  if ! ensure_postgres_running; then
    log "❌ PostgreSQL 시작에 실패했습니다. 스크립트를 중단합니다."
    exit 1
  fi
  
  # 3. 데이터베이스 초기화
  if ! reset_database; then
    log "❌ 데이터베이스 초기화에 실패했습니다. 스크립트를 중단합니다."
    exit 1
  fi
  
  # 4. 업로드 파일 정리
  clear_uploads
  
  # 5. 생성된 파일들 정리
  remove_generated_files
  
  # 6. 백엔드 배포
  deploy_backend
  
  # 7. 프론트엔드 배포
  deploy_frontend
  
  # 8. 프로덕션 서비스 시작
  start_production_services
  
  # 9. 헬스체크
  if health_check; then
    log "🎉 모든 서비스가 성공적으로 배포되었습니다!"
    show_deployment_info
  else
    log "❌ 일부 서비스 배포에 실패했습니다"
    log "📋 로그를 확인해주세요: $LOG_DIR/"
    exit 1
  fi
}

main "$@"
