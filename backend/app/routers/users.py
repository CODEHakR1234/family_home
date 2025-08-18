from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database.connection import get_db
from app.models.user import User, UserCreate, UserResponse, UserUpdate
from app.utils.auth import get_current_admin_user, get_password_hash

router = APIRouter()

# 사용자 목록 조회 (관리자만)
@router.get("/", response_model=List[UserResponse])
async def get_users(
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    users = db.query(User).all()
    return users

# 사용자 생성 (관리자만)
@router.post("/", response_model=UserResponse)
async def create_user(
    user: UserCreate,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    # 중복 사용자 확인
    db_user = db.query(User).filter(User.username == user.username).first()
    if db_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already exists"
        )
    
    # 이메일 중복 확인
    if user.email:
        db_user = db.query(User).filter(User.email == user.email).first()
        if db_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already exists"
            )
    
    # 새 사용자 생성
    hashed_password = get_password_hash(user.password)
    db_user = User(
        username=user.username,
        email=user.email,
        hashed_password=hashed_password,
        family_name=user.family_name,
        role=user.role
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

# 사용자 정보 수정 (관리자만)
@router.put("/{user_id}", response_model=UserResponse)
async def update_user(
    user_id: int,
    user_update: UserUpdate,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    db_user = db.query(User).filter(User.id == user_id).first()
    if not db_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # 업데이트할 필드들
    update_data = user_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_user, field, value)
    
    db.commit()
    db.refresh(db_user)
    return db_user

# 사용자 삭제 (관리자만)
@router.delete("/{user_id}")
async def delete_user(
    user_id: int,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    db_user = db.query(User).filter(User.id == user_id).first()
    if not db_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # 가족 그룹 정보 저장 (삭제 후 사용)
    family_id = db_user.family_id
    family_name = db_user.family_name
    
    # 사용자 삭제
    db.delete(db_user)
    db.commit()
    
    # 가족 그룹 확인 및 자동 삭제
    family = db.query(Family).filter(Family.id == family_id).first()
    if family and family.is_empty:
        # 가족 구성원이 없으면 가족 그룹도 삭제
        db.delete(family)
        db.commit()
        
        return {
            "message": "User and family group deleted successfully",
            "deleted_user": {
                "username": db_user.username,
                "family_name": family_name
            },
            "family_deleted": True,
            "family_name": family_name
        }
    
    return {
        "message": "User deleted successfully",
        "deleted_user": {
            "username": db_user.username,
            "family_name": family_name
        },
        "family_deleted": False
    } 