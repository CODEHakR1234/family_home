#!/usr/bin/env python3
"""
데이터베이스 초기화 스크립트
"""

from app.database.connection import init_db, SessionLocal
from app.models.user import User
from app.models.family import Family
from app.utils.auth import get_password_hash

def create_initial_users():
    """초기 사용자 생성"""
    db = SessionLocal()
    
    try:
        # 관리자 계정 생성
        admin_user = db.query(User).filter(User.username == "admin").first()
        if not admin_user:
            # 관리자용 가족 그룹 생성
            admin_family = Family(name="관리자", description="관리자 가족 그룹")
            db.add(admin_family)
            db.commit()
            db.refresh(admin_family)
            
            admin_user = User(
                username="admin",
                email="admin@family-home.com",
                hashed_password=get_password_hash("admin1234"),
                family_name="관리자",
                role="admin",
                family_id=admin_family.id,
            )
            db.add(admin_user)
        
        # 일반 사용자 계정 생성
        family_user = db.query(User).filter(User.username == "family").first()
        if not family_user:
            # 일반 사용자용 가족 그룹 생성
            family_group = Family(name="김가족", description="김가족 그룹")
            db.add(family_group)
            db.commit()
            db.refresh(family_group)
            
            family_user = User(
                username="family",
                email="family@family-home.com",
                hashed_password=get_password_hash("1234"),
                family_name="김가족",
                role="user",
                family_id=family_group.id,
            )
            db.add(family_user)
        
        db.commit()
        
    except Exception as e:
        db.rollback()
        print(f"Error creating initial users: {e}")
    finally:
        db.close()

def main():
    """메인 함수"""
    
    # 데이터베이스 테이블 생성
    init_db()
    
    # 초기 사용자 생성
    create_initial_users()

if __name__ == "__main__":
    main() 