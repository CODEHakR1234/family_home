from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import datetime
import psutil
import os
from sqlalchemy import text

from app.database.connection import get_db
from app.models.user import User
from app.models.event import Event
from app.models.post import Post
from app.models.album import Album

router = APIRouter()

@router.get("/health")
async def health_check():
    """기본 헬스체크"""
    return {
        "status": "healthy",
        "message": "API is running",
        "timestamp": datetime.now().isoformat()
    }

@router.get("/health/detailed")
async def detailed_health_check(db: Session = Depends(get_db)):
    """상세한 시스템 상태 확인"""
    try:
        # 데이터베이스 연결 확인 (SQLAlchemy 2.x 호환)
        db.execute(text("SELECT 1"))
        db_status = "healthy"
    except Exception as e:
        db_status = f"error: {str(e)}"

    # 시스템 리소스 정보
    cpu_percent = psutil.cpu_percent(interval=1)
    memory = psutil.virtual_memory()
    disk = psutil.disk_usage('/')

    # 데이터베이스 통계
    try:
        user_count = db.query(User).count()
        event_count = db.query(Event).count()
        post_count = db.query(Post).count()
        album_count = db.query(Album).count()
    except Exception as e:
        user_count = event_count = post_count = album_count = 0

    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "database": {
            "status": db_status,
            "users": user_count,
            "events": event_count,
            "posts": post_count,
            "albums": album_count,
        },
        "system": {
            "cpu_percent": cpu_percent,
            "memory_percent": memory.percent,
            "memory_available": f"{memory.available / (1024**3):.2f} GB",
            "disk_percent": disk.percent,
            "disk_free": f"{disk.free / (1024**3):.2f} GB"
        }
    }

@router.get("/health/realtime")
async def realtime_status(db: Session = Depends(get_db)):
    """실시간 데이터 상태"""
    try:
        # 최근 활동 통계 (현 기능만 반영)
        now = datetime.now()
        
        # 오늘 생성된 항목들
        today_events = db.query(Event).filter(
            Event.created_at >= now.replace(hour=0, minute=0, second=0, microsecond=0)
        ).count()
        
        today_posts = db.query(Post).filter(
            Post.created_at >= now.replace(hour=0, minute=0, second=0, microsecond=0)
        ).count()
        
        today_albums = db.query(Album).filter(
            Album.created_at >= now.replace(hour=0, minute=0, second=0, microsecond=0)
        ).count()
        
        return {
            "timestamp": now.isoformat(),
            "today_activity": {
                "events_created": today_events,
                "posts_created": today_posts,
                "albums_created": today_albums,
            },
            "total_counts": {
                "users": db.query(User).count(),
                "events": db.query(Event).count(),
                "posts": db.query(Post).count(),
                "albums": db.query(Album).count(),
            }
        }
    except Exception as e:
        return {
            "error": str(e),
            "timestamp": datetime.now().isoformat()
        } 