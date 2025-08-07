#!/bin/bash

# 가족 웹사이트 서버 모니터링 스크립트

PROJECT_DIR="/Users/ihagmyeong/Documents/production/family-home"
LOG_FILE="/Users/ihagmyeong/Logs/family-home.log"
BACKUP_SCRIPT="$PROJECT_DIR/backup-script.sh"

echo "📊 가족 웹사이트 서버 모니터링 시작..."
echo "⏰ 현재 시간: $(date)"
echo ""

# 서버 프로세스 확인
if pgrep -f "next start" > /dev/null; then
    echo "✅ 서버 상태: 실행 중"
    PID=$(pgrep -f "next start")
    echo "🆔 프로세스 ID: $PID"
    
    # 메모리 사용량 확인
    MEMORY=$(ps -o rss= -p $PID | awk '{print $1/1024 " MB"}')
    echo "💾 메모리 사용량: $MEMORY"
    
    # CPU 사용량 확인
    CPU=$(ps -o %cpu= -p $PID)
    echo "🖥️ CPU 사용량: $CPU%"
else
    echo "❌ 서버 상태: 중지됨"
    echo "🔄 서버 재시작 시도 중..."
    cd $PROJECT_DIR
    nohup npm start > $LOG_FILE 2>&1 &
    sleep 3
    if pgrep -f "next start" > /dev/null; then
        echo "✅ 서버 재시작 성공!"
    else
        echo "❌ 서버 재시작 실패!"
    fi
fi

echo ""

# 디스크 사용량 확인
echo "💿 디스크 사용량:"
df -h | grep -E "(Filesystem|/Users)"

echo ""

# 데이터 폴더 크기 확인
if [ -d "$PROJECT_DIR/data" ]; then
    DATA_SIZE=$(du -sh "$PROJECT_DIR/data" | cut -f1)
    echo "📁 데이터 폴더 크기: $DATA_SIZE"
else
    echo "❌ 데이터 폴더가 존재하지 않습니다."
fi

echo ""

# 최근 로그 확인
echo "📋 최근 로그 (마지막 10줄):"
if [ -f "$LOG_FILE" ]; then
    tail -10 "$LOG_FILE"
else
    echo "로그 파일이 존재하지 않습니다."
fi

echo ""
echo "🔍 모니터링 완료: $(date)" 