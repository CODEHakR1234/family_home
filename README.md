# 👨‍👩‍👧‍👦 Family Home

가족만의 특별한 웹사이트 - 일정 공유, TODO 관리, 게시판, 장보기, 맛집 공유 등 가족 생활을 더욱 편리하게 만들어주는 웹 애플리케이션입니다.

## 🏗️ 프로젝트 구조

```
family-home/
├── frontend/          # Next.js 프론트엔드
├── backend/           # FastAPI 백엔드
├── shared/            # 공유 파일들
├── data/              # 데이터 파일들
└── README.md
```

## 🚀 빠른 시작

### 1. 백엔드 실행

```bash
cd backend

# 가상환경 활성화
source .venv/bin/activate

# 의존성 설치
pip install -r requirements.txt

# 환경 변수 설정
cp env.example .env

# 데이터베이스 초기화
python init_db.py

# 서버 실행
python run.py
```

백엔드 서버가 http://localhost:8000 에서 실행됩니다.

### 2. 프론트엔드 실행

```bash
cd frontend

# 의존성 설치
npm install

# 개발 서버 실행
npm run dev
```

프론트엔드가 http://localhost:3000 에서 실행됩니다.

## 🔐 기본 계정

- **관리자**: admin / admin1234
- **일반사용자**: family / 1234

## 🛠️ 기술 스택

### Frontend
- **Framework**: Next.js 15.4.5
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React Hooks

### Backend
- **Framework**: FastAPI
- **Language**: Python 3.13
- **Database**: SQLite (개발) / PostgreSQL (프로덕션)
- **ORM**: SQLAlchemy
- **Authentication**: JWT
- **Password Hashing**: bcrypt

## 📱 주요 기능

### 👥 사용자 관리
- 회원가입/로그인
- 가족별 사용자 관리
- 관리자 권한 시스템

### 📅 일정 관리
- 가족 일정 공유
- 캘린더 뷰
- 일정 알림

### ✅ TODO 관리
- 가족 할 일 목록
- 완료 상태 관리
- 우선순위 설정

### 📝 게시판
- 가족 이야기 공간
- 사진 첨부
- 댓글 기능

### 🛒 장보기
- 쇼핑 리스트 관리
- 물품 체크리스트
- 가족별 구매 담당

### 🍽️ 맛집 공유
- 가족 맛집 정보
- 리뷰 및 평점
- 위치 정보

### 🔧 관리자 기능
- 사용자 관리
- 시스템 통계
- 데이터 백업

## 🔧 개발

### 백엔드 API 문서
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

### 환경 변수
백엔드에서 `.env` 파일을 생성하고 필요한 설정을 추가하세요:

```bash
# 데이터베이스
DATABASE_URL=sqlite:///./family_home.db

# JWT
SECRET_KEY=your-super-secret-key
ACCESS_TOKEN_EXPIRE_MINUTES=30

# CORS
ALLOWED_ORIGINS=http://localhost:3000
```

### 데이터베이스
현재 SQLite를 사용하고 있습니다. 프로덕션에서는 PostgreSQL 사용을 권장합니다.

## 🚀 배포

### 백엔드 배포
```bash
cd backend
python run.py
```

### 프론트엔드 배포
```bash
cd frontend
npm run build
npm start
```

## 📝 스크립트

### 백업
```bash
./backup-script.sh
```

### 모니터링
```bash
./monitor.sh
```

### 배포
```bash
./deploy.sh
```

## 🔒 보안

- JWT 토큰 기반 인증
- 비밀번호 bcrypt 해시화
- CORS 설정
- 관리자 권한 검증

## 📞 지원

문제가 발생하면 다음을 확인해주세요:
1. 로그 확인
2. 데이터베이스 연결 상태
3. 환경 변수 설정
4. API 문서 참조

## 📄 라이선스

이 프로젝트는 MIT 라이선스 하에 배포됩니다.

---

**👨‍👩‍👧‍👦 가족의 소중한 시간을 더욱 특별하게 만들어주는 웹사이트입니다!**
