#!/usr/bin/env python3
"""
데이터베이스 초기화 스크립트
"""

from app.database.connection import init_db, SessionLocal
from app.models.user import User
from app.routers.auth import get_password_hash

def create_initial_users():
    """초기 사용자 생성"""
    db = SessionLocal()
    
    try:
        # 관리자 계정 생성
        admin_user = db.query(User).filter(User.username == "admin").first()
        if not admin_user:
            admin_user = User(
                username="admin",
                email="admin@family-home.com",
                hashed_password=get_password_hash("admin1234"),
                family_name="관리자",
                role="admin"
            )
            db.add(admin_user)
            print("✅ 관리자 계정 생성됨: admin / admin1234")
        
        # 일반 사용자 계정 생성
        family_user = db.query(User).filter(User.username == "family").first()
        if not family_user:
            family_user = User(
                username="family",
                email="family@family-home.com",
                hashed_password=get_password_hash("1234"),
                family_name="김가족",
                role="user"
            )
            db.add(family_user)
            print("✅ 일반 사용자 계정 생성됨: family / 1234")
        
        db.commit()
        print("✅ 초기 사용자 생성 완료")
        
    except Exception as e:
        print(f"❌ 사용자 생성 중 오류: {e}")
        db.rollback()
    finally:
        db.close()

def main():
    """메인 함수"""
    print("🚀 데이터베이스 초기화 시작...")
    
    # 데이터베이스 테이블 생성
    init_db()
    print("✅ 데이터베이스 테이블 생성 완료")
    
    # 초기 사용자 생성
    create_initial_users()
    
    print("🎉 데이터베이스 초기화 완료!")
    print("\n📋 생성된 계정:")
    print("   관리자: admin / admin1234")
    print("   일반사용자: family / 1234")

if __name__ == "__main__":
    main() 