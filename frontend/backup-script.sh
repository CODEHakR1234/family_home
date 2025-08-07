#!/bin/bash

# 가족 웹사이트 자동 백업 스크립트

# 설정
PROJECT_DIR="/Users/ihagmyeong/Documents/production/family-home"
BACKUP_DIR="/Users/ihagmyeong/backup/family-home"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_NAME="family-home-backup-$DATE"

# 백업 디렉토리 생성
mkdir -p "$BACKUP_DIR"

# 데이터 폴더 백업
if [ -d "$PROJECT_DIR/data" ]; then
    echo "📁 데이터 백업 중..."
    cp -r "$PROJECT_DIR/data" "$BACKUP_DIR/$BACKUP_NAME"
    echo "✅ 백업 완료: $BACKUP_DIR/$BACKUP_NAME"
else
    echo "❌ 데이터 폴더를 찾을 수 없습니다: $PROJECT_DIR/data"
fi

# 30일 이상 된 백업 삭제
echo "🧹 오래된 백업 정리 중..."
find "$BACKUP_DIR" -name "family-home-backup-*" -type d -mtime +30 -exec rm -rf {} \;

# 백업 결과 로그
echo "📊 백업 완료: $(date)"
echo "📁 백업 위치: $BACKUP_DIR"
echo "📅 백업 이름: $BACKUP_NAME" 