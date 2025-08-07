#!/bin/bash

# 가족 웹사이트 프로덕션 배포 스크립트

echo "🚀 가족 웹사이트 프로덕션 배포 시작..."

# 프로젝트 디렉토리로 이동
cd /Users/ihagmyeong/Documents/production/family-home

# 기존 프로세스 종료
echo "🛑 기존 서버 프로세스 종료 중..."
pkill -f "next start" || true
pkill -f "npm start" || true

# 의존성 설치
echo "📦 의존성 설치 중..."
npm install

# 프로덕션 빌드
echo "🔨 프로덕션 빌드 중..."
npm run build

# 로그 디렉토리 생성
mkdir -p /Users/ihagmyeong/Logs

# 서버 시작
echo "🌟 서버 시작 중..."
nohup npm start > /Users/ihagmyeong/Logs/family-home.log 2>&1 &

# 서버 상태 확인
sleep 5
if pgrep -f "next start" > /dev/null; then
    echo "✅ 서버가 성공적으로 시작되었습니다!"
    echo "🌐 접속 주소: http://localhost:3000"
    echo "📊 로그 파일: /Users/ihagmyeong/Logs/family-home.log"
else
    echo "❌ 서버 시작에 실패했습니다."
    echo "📋 로그를 확인해주세요: /Users/ihagmyeong/Logs/family-home.log"
fi 