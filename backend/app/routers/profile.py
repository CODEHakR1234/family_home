from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import Optional
from app.database.connection import get_db
from app.models.user import User, UserUpdate, UserResponse
from app.utils.auth import get_current_user

router = APIRouter()

# 프로필 조회
@router.get("/me", response_model=UserResponse)
async def get_profile(current_user: User = Depends(get_current_user)):
    """현재 사용자의 프로필 정보 조회"""
    return current_user

# 프로필 수정
@router.put("/me", response_model=UserResponse)
async def update_profile(
    user_update: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """현재 사용자의 프로필 정보 수정"""
    
    # 업데이트할 필드들
    update_data = user_update.dict(exclude_unset=True)
    
    # 사용자명 변경 시 중복 확인
    if "username" in update_data and update_data["username"] != current_user.username:
        existing_user = db.query(User).filter(User.username == update_data["username"]).first()
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Username already exists"
            )
    
    # 이메일 변경 시 중복 확인
    if "email" in update_data and update_data["email"] != current_user.email:
        if update_data["email"]:
            existing_user = db.query(User).filter(User.email == update_data["email"]).first()
            if existing_user:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Email already exists"
                )
    
    # 업데이트 실행
    for field, value in update_data.items():
        setattr(current_user, field, value)
    
    db.commit()
    db.refresh(current_user)
    return current_user

# 프로필 통계
@router.get("/stats")
async def get_profile_stats(current_user: User = Depends(get_current_user)):
    """사용자 프로필 통계 정보"""
    return {
        "user_id": current_user.id,
        "username": current_user.username,
        "family_name": current_user.family_name,
        "role": current_user.role,
        "is_active": current_user.is_active,
        "created_at": current_user.created_at,
        "updated_at": current_user.updated_at,
        "stats": {
            "days_since_joined": (current_user.updated_at or current_user.created_at).date().isoformat(),
            "account_status": "활성" if current_user.is_active else "비활성",
            "user_type": "관리자" if current_user.role == "admin" else "일반 사용자"
        }
    }

# 계정 삭제 (자신의 계정만)
@router.delete("/me")
async def delete_my_account(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """현재 사용자의 계정 삭제"""
    
    # 관리자는 자신의 계정을 삭제할 수 없음 (보안상)
    if current_user.role == "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="관리자 계정은 삭제할 수 없습니다"
        )
    
    # 가족 그룹 정보 저장 (삭제 후 사용)
    family_id = current_user.family_id
    family_name = current_user.family_name
    
    # 사용자 삭제
    db.delete(current_user)
    db.commit()
    
    # 가족 그룹 확인 및 자동 삭제
    family = db.query(Family).filter(Family.id == family_id).first()
    if family and family.is_empty:
        # 가족 구성원이 없으면 가족 그룹도 삭제
        db.delete(family)
        db.commit()
        
        return {
            "message": "계정과 가족 그룹이 성공적으로 삭제되었습니다",
            "deleted_user": {
                "username": current_user.username,
                "family_name": family_name
            },
            "family_deleted": True,
            "family_name": family_name
        }
    
    return {
        "message": "계정이 성공적으로 삭제되었습니다",
        "deleted_user": {
            "username": current_user.username,
            "family_name": family_name
        },
        "family_deleted": False
    } 