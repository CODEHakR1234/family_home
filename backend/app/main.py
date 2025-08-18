from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.utils.middleware import LoggingMiddleware
import os

# FastAPI 앱 생성
app = FastAPI(
    title="Family Home API",
    description="가족 웹사이트 백엔드 API",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# 로깅 미들웨어 추가
app.add_middleware(LoggingMiddleware)

# CORS 설정 (프론트엔드에서 접근 허용)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",  # Next.js 개발 서버
        "http://127.0.0.1:3000",
        "http://localhost:3001",  # Next.js 개발 서버 (포트 3001)
        "http://127.0.0.1:3001",
        # 프로덕션 도메인
        "https://cklsfamily.com",
        "https://www.cklsfamily.com",
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["*"],
)

# 정적 파일 서빙 (이미지 등)
if os.path.exists("static"):
    app.mount("/static", StaticFiles(directory="static"), name="static")

# 업로드된 파일 서빙
if os.path.exists("uploads"):
    app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# 루트 엔드포인트
@app.get("/")
async def root():
    return {
        "message": "Family Home API",
        "version": "1.0.0",
        "docs": "/docs",
        "status": "running"
    }

# 헬스 체크
@app.get("/health")
async def health_check():
    return {"status": "healthy", "message": "API is running"}

# API 정보
@app.get("/api/info")
async def api_info():
    return {
        "name": "Family Home API",
        "version": "1.0.0",
        "description": "가족 웹사이트 백엔드 API",
        "endpoints": {
            "auth": "/api/auth",
            "users": "/api/users", 
            "events": "/api/events",
            "posts": "/api/posts",
            "restaurants": "/api/restaurants",

            "albums": "/api/albums",
            "admin": "/api/admin",
            "profile": "/api/profile",
            "health": "/api/health"
        }
    }

# 라우터들 등록
from app.routers import auth, users, admin, profile, events, posts, restaurants, albums, health

app.include_router(auth.router, prefix="/api/auth", tags=["인증"])
app.include_router(users.router, prefix="/api/users", tags=["사용자"])
app.include_router(admin.router, prefix="/api/admin", tags=["관리자"])
app.include_router(profile.router, prefix="/api/profile", tags=["프로필"])
app.include_router(events.router, prefix="/api", tags=["일정"])
app.include_router(posts.router, prefix="/api", tags=["게시판"])
app.include_router(restaurants.router, prefix="/api", tags=["맛집"])
app.include_router(albums.router, prefix="/api", tags=["앨범"])
app.include_router(health.router, prefix="/api", tags=["시스템"])

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
