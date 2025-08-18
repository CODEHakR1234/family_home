from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import timedelta

from app.database.connection import get_db
from app.models.user import User, UserCreate, UserLogin, Token, UserResponse
from app.models.family import Family
from app.utils.auth import (
    get_password_hash, verify_password, create_access_token, 
    authenticate_user, get_current_user, get_current_admin_user,
    ACCESS_TOKEN_EXPIRE_MINUTES
)
from app.utils.responses import success_response, error_response
from app.utils.exceptions import ValidationError, AuthenticationError, AuthorizationError

router = APIRouter()

# 회원가입
@router.post("/register")
def register(user: UserCreate, db: Session = Depends(get_db)):
    try:
        # 중복 사용자 확인
        db_user = db.query(User).filter(User.username == user.username).first()
        if db_user:
            raise ValidationError("이미 등록된 사용자명입니다")
        
        # 이메일 중복 확인
        if user.email:
            db_user = db.query(User).filter(User.email == user.email).first()
            if db_user:
                raise ValidationError("이미 등록된 이메일입니다")
        
        # 기존 가족 그룹이 있는지 확인
        existing_family = db.query(Family).filter(Family.name == user.family_name).first()
        
        if existing_family:
            # 기존 가족 그룹에 추가
            family_id = existing_family.id
            family_status = "existing"  # 기존 가족에 추가됨
            family_message = f"기존 '{user.family_name}' 가족 그룹에 가입되었습니다"
        else:
            # 새로운 가족 그룹 생성
            new_family = Family(
                name=user.family_name,  # 사용자가 입력한 가족명
                description=f"{user.family_name} 가족 그룹"
            )
            db.add(new_family)
            db.commit()
            db.refresh(new_family)
            family_id = new_family.id
            family_status = "new"  # 새로운 가족 그룹 생성됨
            family_message = f"새로운 '{user.family_name}' 가족 그룹이 생성되었습니다"

        # 새 사용자 생성
        hashed_password = get_password_hash(user.password)
        db_user = User(
            username=user.username,
            email=user.email,
            hashed_password=hashed_password,
            family_name=user.family_name,
            role=user.role,
            family_id=family_id,  # 기존 또는 새로 생성된 가족 ID
        )
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
        
        # 사용자 정보를 Pydantic 모델로 직렬화하여 반환
        user_response = UserResponse.from_orm(db_user)
        
        # 가족 상태 정보를 포함한 응답
        response_data = {
            "user": user_response,
            "family_status": family_status,
            "family_message": family_message,
            "family_id": family_id
        }
        
        return success_response(response_data, "사용자가 성공적으로 등록되었습니다")
        
    except Exception as e:
        db.rollback()
        raise e

# 로그인
@router.post("/login", response_model=Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = authenticate_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # 관리자 로그인 확인
    if user.role == "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Please use admin login endpoint"
        )
    
    # family_id가 없으면 에러 (회원가입 시 이미 설정되어야 함)
    if user.family_id is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="사용자 정보에 가족 그룹이 설정되지 않았습니다"
        )
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    
    # 사용자 정보를 Pydantic 모델로 직렬화
    from app.models.user import UserResponse
    user_response = UserResponse.from_orm(user)
    
    return {"access_token": access_token, "token_type": "bearer", "user": user_response}

# 관리자 로그인
@router.post("/admin-login", response_model=Token)
def admin_login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = authenticate_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # 관리자 권한 확인
    if user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin privileges required"
        )
    
    # family_id가 없으면 에러 (회원가입 시 이미 설정되어야 함)
    if user.family_id is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="사용자 정보에 가족 그룹이 설정되지 않았습니다"
        )
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    
    # 사용자 정보를 Pydantic 모델로 직렬화
    user_response = UserResponse.from_orm(user)
    
    return {"access_token": access_token, "token_type": "bearer", "user": user_response}

# 현재 사용자 정보
@router.get("/me", response_model=UserResponse)
async def read_users_me(current_user: User = Depends(get_current_user)):
    return current_user 