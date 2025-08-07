from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Dict, Any
from datetime import datetime
import os
import subprocess
import json
from pathlib import Path

from app.database.connection import get_db
from app.models.user import User
from app.routers.auth import get_current_admin_user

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
    
    # 가족 수 계산 (같은 family_name을 가진 사용자들을 하나의 가족으로 계산)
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
            print(f"Error reading backup file: {e}")
    
    # 시스템 백업 정보 추가
    system_backup_dir = Path("/Users/ihagmyeong/backup/family-home")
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
            print(f"Error reading system backups: {e}")
    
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