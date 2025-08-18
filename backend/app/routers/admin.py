from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime
import os
import subprocess
import json
from pathlib import Path

from app.database.connection import get_db
from app.models.user import User
from app.models.family import Family
from app.models.event import Event
from app.models.post import Post, Comment
from app.models.restaurant import Restaurant
from app.models.album import Album, Photo
from app.utils.auth import get_current_admin_user

router = APIRouter()

# 시스템 통계 조회
@router.get("/stats")
async def get_stats(
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    # 사용자 통계
    total_users = db.query(User).count()
    admin_users = db.query(User).filter(User.role == "admin").count()
    regular_users = db.query(User).filter(User.role == "user").count()
    
    # 가족 수 계산
    family_count = db.query(func.count(func.distinct(User.family_name))).scalar()
    
    # 시스템 정보 (실제로는 시스템 명령어로 가져와야 함)
    stats = {
        "totalUsers": total_users,
        "adminUsers": admin_users,
        "regularUsers": regular_users,
        "totalFamilies": family_count,
        "serverStatus": "정상",
        "lastBackup": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "systemUptime": "3일 12시간 30분",
        "memoryUsage": "45% (2.3GB / 5.1GB)",
        "diskUsage": "23% (12GB / 52GB)"
    }
    
    return {"success": True, "stats": stats}

# 백업 목록 조회
@router.get("/backups")
async def get_backups(
    current_user: User = Depends(get_current_admin_user)
):
    backups = []
    
    # 애플리케이션 백업 데이터 읽기
    backup_file = Path("data/backups.json")
    if backup_file.exists():
        try:
            with open(backup_file, 'r', encoding='utf-8') as f:
                backups = json.load(f)
        except Exception as e:
            pass
    
    # 시스템 백업 정보 추가
    system_backup_dir = Path(os.getenv("SYSTEM_BACKUP_DIR", "/Users/ihagmyeong/backup/family-home"))
    if system_backup_dir.exists():
        try:
            system_backups = []
            for backup_dir in system_backup_dir.iterdir():
                if backup_dir.is_dir() and backup_dir.name.startswith("family-home-backup-"):
                    stats = backup_dir.stat()
                    size = sum(f.stat().st_size for f in backup_dir.rglob('*') if f.is_file())
                    
                    system_backups.append({
                        "id": f"system-{backup_dir.name}",
                        "name": f"시스템 백업 - {backup_dir.name.replace('family-home-backup-', '')}",
                        "size": f"{(size / 1024 / 1024):.1f}MB",
                        "createdAt": datetime.fromtimestamp(stats.st_mtime).isoformat(),
                        "status": "성공",
                        "type": "시스템",
                        "isSystemBackup": True
                    })
            
            # 최신 순으로 정렬
            system_backups.sort(key=lambda x: x["createdAt"], reverse=True)
            backups = system_backups[:5] + backups  # 최근 5개 시스템 백업 + 앱 백업
        except Exception as e:
            pass
    
    return {"success": True, "backups": backups}

# 백업 생성
@router.post("/backups")
async def create_backup(
    backup_type: str = "manual",
    current_user: User = Depends(get_current_admin_user)
):
    if backup_type == "system":
        # 시스템 백업 스크립트 실행
        try:
            backup_script = Path("backup-script.sh")
            if backup_script.exists():
                result = subprocess.run(
                    ["bash", str(backup_script)],
                    capture_output=True,
                    text=True,
                    check=True
                )
                
                # 최신 시스템 백업 찾기
                system_backup_dir = Path("/Users/ihagmyeong/backup/family-home")
                if system_backup_dir.exists():
                    system_backups = []
                    for backup_dir in system_backup_dir.iterdir():
                        if backup_dir.is_dir() and backup_dir.name.startswith("family-home-backup-"):
                            stats = backup_dir.stat()
                            size = sum(f.stat().st_size for f in backup_dir.rglob('*') if f.is_file())
                            
                            system_backups.append({
                                "dir": backup_dir,
                                "stats": stats,
                                "size": size
                            })
                    
                    if system_backups:
                        # 최신 백업
                        latest = max(system_backups, key=lambda x: x["stats"].st_mtime)
                        
                        new_backup = {
                            "id": f"system-{latest['dir'].name}",
                            "name": f"시스템 백업 - {latest['dir'].name.replace('family-home-backup-', '')}",
                            "size": f"{(latest['size'] / 1024 / 1024):.1f}MB",
                            "createdAt": datetime.fromtimestamp(latest["stats"].st_mtime).isoformat(),
                            "status": "성공",
                            "type": "시스템",
                            "isSystemBackup": True
                        }
                        
                        return {"success": True, "backup": new_backup, "message": "System backup created successfully"}
            else:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Backup script not found"
                )
        except subprocess.CalledProcessError as e:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Failed to create system backup: {e.stderr}"
            )
    else:
        # 애플리케이션 백업 생성
        backup_id = f"backup-{int(datetime.now().timestamp())}"
        backup_name = f"백업_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        
        # 데이터 디렉토리 크기 계산
        data_dir = Path("data")
        total_size = 0
        if data_dir.exists():
            for file_path in data_dir.rglob("*.json"):
                total_size += file_path.stat().st_size
        
        new_backup = {
            "id": backup_id,
            "name": backup_name,
            "size": f"{(total_size / 1024 / 1024):.1f}MB",
            "createdAt": datetime.now().isoformat(),
            "status": "성공",
            "type": "수동",
            "isSystemBackup": False
        }
        
        # 백업 데이터 저장
        backup_file = Path("data/backups.json")
        backup_file.parent.mkdir(exist_ok=True)
        
        backups = []
        if backup_file.exists():
            try:
                with open(backup_file, 'r', encoding='utf-8') as f:
                    backups = json.load(f)
            except Exception:
                backups = []
        
        backups.insert(0, new_backup)
        
        with open(backup_file, 'w', encoding='utf-8') as f:
            json.dump(backups, f, ensure_ascii=False, indent=2)
        
        # 실제 데이터 파일들을 백업 폴더에 복사
        backup_dir = Path("backups") / backup_id
        backup_dir.mkdir(parents=True, exist_ok=True)
        
        if data_dir.exists():
            for file_path in data_dir.glob("*.json"):
                import shutil
                shutil.copy2(file_path, backup_dir / file_path.name)
        
        return {"success": True, "backup": new_backup, "message": "Backup created successfully"}

# 사용자 목록 조회
@router.get("/users")
async def get_users(
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    users = db.query(User).all()
    
    user_list = []
    for user in users:
        user_list.append({
            "id": str(user.id),
            "username": user.username,
            "familyName": user.family_name,
            "email": user.email,
            "role": user.role,
            "createdAt": user.created_at.isoformat() if user.created_at else None
        })
    
    return {"success": True, "users": user_list}

# 사용자 정보 수정
@router.patch("/users/{user_id}")
async def update_user(
    user_id: str,
    user_data: dict,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    try:
        user = db.query(User).filter(User.id == int(user_id)).first()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        # 역할 업데이트
        if "role" in user_data:
            user.role = user_data["role"]
        
        # 이메일 업데이트
        if "email" in user_data:
            user.email = user_data["email"]
        
        # 가족명 업데이트
        if "familyName" in user_data:
            user.family_name = user_data["familyName"]
        
        db.commit()
        db.refresh(user)
        
        return {
            "success": True,
            "message": "User updated successfully",
            "user": {
                "id": str(user.id),
                "username": user.username,
                "familyName": user.family_name,
                "email": user.email,
                "role": user.role,
                "createdAt": user.created_at.isoformat() if user.created_at else None
            }
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update user: {str(e)}"
        )

# 사용자 삭제
@router.delete("/users/{user_id}")
async def delete_user(
    user_id: str,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    try:
        user = db.query(User).filter(User.id == int(user_id)).first()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        # 관리자는 자신을 삭제할 수 없음
        if user.id == current_user.id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot delete yourself"
            )
        
        db.delete(user)
        db.commit()
        
        return {"success": True, "message": "User deleted successfully"}
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete user: {str(e)}"
        )

# 가족별 상세 통계 조회
@router.get("/families/stats")
async def get_family_stats(
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """가족별 상세 통계 정보"""
    try:
        families = db.query(Family).all()
        family_stats = []
        
        for family in families:
            # 가족 구성원 수
            member_count = family.member_count
            
            # 가족별 활동 통계
            events_count = db.query(Event).filter(Event.family_id == family.id).count()
            posts_count = db.query(Post).filter(Post.family_id == family.id).count()
            comments_count = db.query(Comment).join(Post).filter(Post.family_id == family.id).count()
            restaurants_count = db.query(Restaurant).filter(Restaurant.family_id == family.id).count()
            albums_count = db.query(Album).filter(Album.family_id == family.id).count()
            photos_count = db.query(Photo).filter(Photo.family_id == family.id).count()
            
            # 최근 활동 (7일 내)
            from datetime import datetime, timedelta
            week_ago = datetime.now() - timedelta(days=7)
            
            recent_events = db.query(Event).filter(
                Event.family_id == family.id,
                Event.created_at >= week_ago
            ).count()
            
            recent_posts = db.query(Post).filter(
                Post.family_id == family.id,
                Post.created_at >= week_ago
            ).count()
            
            recent_photos = db.query(Photo).filter(
                Photo.family_id == family.id,
                Photo.created_at >= week_ago
            ).count()
            
            family_stats.append({
                "id": family.id,
                "name": family.name,
                "description": family.description,
                "member_count": member_count,
                "created_at": family.created_at.isoformat() if family.created_at else None,
                "is_active": family.is_active,
                "activity_summary": {
                    "total_events": events_count,
                    "total_posts": posts_count,
                    "total_comments": comments_count,
                    "total_restaurants": restaurants_count,
                    "total_albums": albums_count,
                    "total_photos": photos_count
                },
                "recent_activity": {
                    "events_7days": recent_events,
                    "posts_7days": recent_posts,
                    "photos_7days": recent_photos
                }
            })
        
        # 구성원 수 기준으로 정렬 (많은 순)
        family_stats.sort(key=lambda x: x["member_count"], reverse=True)
        
        return {
            "success": True,
            "total_families": len(family_stats),
            "families": family_stats
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get family stats: {str(e)}"
        )

# 가족별 사용자 목록 조회
@router.get("/families/{family_id}/users")
async def get_family_users(
    family_id: int,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """특정 가족의 구성원 목록"""
    try:
        family = db.query(Family).filter(Family.id == family_id).first()
        if not family:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Family not found"
            )
        
        users = db.query(User).filter(User.family_id == family_id).all()
        user_list = []
        
        for user in users:
            # 사용자별 활동 통계
            events_count = db.query(Event).filter(Event.created_by == user.id).count()
            posts_count = db.query(Post).filter(Post.created_by == user.id).count()
            comments_count = db.query(Comment).filter(Comment.created_by == user.id).count()
            restaurants_count = db.query(Restaurant).filter(Restaurant.added_by == user.id).count()
            albums_count = db.query(Album).filter(Album.created_by == user.id).count()
            photos_count = db.query(Photo).filter(Photo.uploaded_by == user.id).count()
            
            user_list.append({
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "role": user.role,
                "is_active": user.is_active,
                "created_at": user.created_at.isoformat() if user.created_at else None,
                "activity_summary": {
                    "events_created": events_count,
                    "posts_created": posts_count,
                    "comments_created": comments_count,
                    "restaurants_added": restaurants_count,
                    "albums_created": albums_count,
                    "photos_uploaded": photos_count
                }
            })
        
        return {
            "success": True,
            "family": {
                "id": family.id,
                "name": family.name,
                "description": family.description
            },
            "users": user_list,
            "total_users": len(user_list)
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get family users: {str(e)}"
        )

# 가족 그룹 삭제 (관리자만)
@router.delete("/families/{family_id}")
async def delete_family(
    family_id: int,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """가족 그룹 삭제 (모든 구성원과 데이터 포함)"""
    try:
        family = db.query(Family).filter(Family.id == family_id).first()
        if not family:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Family not found"
            )
        
        # 가족 구성원 수 확인
        member_count = family.member_count
        
        # 가족 그룹 삭제 (CASCADE로 모든 관련 데이터도 삭제됨)
        db.delete(family)
        db.commit()
        
        return {
            "success": True,
            "message": f"Family '{family.name}' deleted successfully",
            "deleted_family": {
                "id": family_id,
                "name": family.name,
                "member_count": member_count
            }
        }
        
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete family: {str(e)}"
        ) 