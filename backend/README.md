# Family Home Backend

FastAPI 기반의 가족 웹사이트 백엔드 API

## 🚀 시작하기

### 1. 가상환경 활성화
```bash
source .venv/bin/activate
```

### 2. 의존성 설치
```bash
pip install -r requirements.txt
```

### 3. 환경 변수 설정
```bash
cp env.example .env
# .env 파일을 편집하여 필요한 설정을 변경하세요
```

### 4. 데이터베이스 초기화
```bash
python init_db.py
```

### 5. 서버 실행
```bash
python run.py
```

또는 uvicorn 직접 사용:
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

## 📚 API 문서

서버 실행 후 다음 URL에서 API 문서를 확인할 수 있습니다:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## 🔐 인증

JWT 토큰 기반 인증을 사용합니다.

### 기본 계정
- **관리자**: admin / admin1234
- **일반사용자**: family / 1234

## 📁 프로젝트 구조

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI 앱 메인
│   ├── database/
│   │   ├── __init__.py
│   │   └── connection.py    # 데이터베이스 연결
│   ├── models/
│   │   ├── __init__.py
│   │   └── user.py          # 사용자 모델
│   ├── routers/
│   │   ├── __init__.py
│   │   ├── auth.py          # 인증 라우터
│   │   ├── users.py         # 사용자 관리 라우터
│   │   └── admin.py         # 관리자 기능 라우터
│   └── utils/
│       └── __init__.py
├── requirements.txt         # Python 의존성
├── init_db.py              # 데이터베이스 초기화
├── run.py                  # 서버 실행 스크립트
└── env.example             # 환경 변수 예제
```

## 🔧 API 엔드포인트

### 인증
- `POST /api/auth/register` - 회원가입
- `POST /api/auth/login` - 일반 로그인
- `POST /api/auth/admin-login` - 관리자 로그인
- `GET /api/auth/me` - 현재 사용자 정보

### 사용자 관리 (관리자만)
- `GET /api/users` - 사용자 목록
- `POST /api/users` - 사용자 생성
- `PUT /api/users/{user_id}` - 사용자 정보 수정
- `DELETE /api/users/{user_id}` - 사용자 삭제

### 관리자 기능
- `GET /api/admin/stats` - 시스템 통계
- `GET /api/admin/backups` - 백업 목록
- `POST /api/admin/backups` - 백업 생성

## 🛠️ 개발

### 새로운 라우터 추가
1. `app/routers/` 폴더에 새 라우터 파일 생성
2. `app/main.py`에서 라우터 등록
3. 필요한 모델을 `app/models/`에 추가

### 데이터베이스 마이그레이션
현재는 SQLite를 사용하므로 테이블 구조 변경 시:
1. 기존 데이터베이스 파일 삭제
2. `python init_db.py` 실행

## 🔒 보안

- 비밀번호는 bcrypt로 해시화
- JWT 토큰 사용
- CORS 설정으로 프론트엔드 접근 제한
- 관리자 권한 검증

## 📝 로그

서버 로그는 콘솔에 출력됩니다. 프로덕션에서는 로그 파일로 리다이렉트하는 것을 권장합니다. 