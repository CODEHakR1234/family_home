from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from dotenv import load_dotenv

# .env 자동 로드 (uvicorn 직접 실행이나 개별 스크립트 실행 시 환경변수 보장)
load_dotenv()

# 데이터베이스 URL 설정 (PostgreSQL 전용)
# 예시 기본값은 로컬 PostgreSQL로 지정됩니다. 필요시 .env에서 덮어쓰세요.
DATABASE_URL = os.getenv("DATABASE_URL", f"postgresql+psycopg://{os.getenv('USER','postgres')}@localhost:5432/family_home")

if not DATABASE_URL.startswith("postgresql"):
    raise RuntimeError("DATABASE_URL must be PostgreSQL (e.g., postgresql+psycopg://user:pass@host:port/db)")

# PostgreSQL 커넥션 풀 설정
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    pool_size=5,
    max_overflow=10,
)

# 세션 팩토리 생성
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base 클래스 생성 (모델들이 상속받을 클래스)
Base = declarative_base()

# 데이터베이스 세션 의존성
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# 데이터베이스 초기화
def init_db():
    Base.metadata.create_all(bind=engine) 