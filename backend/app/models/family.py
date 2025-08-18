from sqlalchemy import Column, Integer, String, DateTime, Boolean
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database.connection import Base
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

# SQLAlchemy 모델 (데이터베이스 테이블)
class Family(Base):
    __tablename__ = "families"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, unique=True)
    description = Column(String, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # 관계 설정 (CASCADE DELETE로 가족 삭제 시 관련 데이터도 함께 삭제)
    users = relationship("User", back_populates="family", cascade="all, delete-orphan")
    events = relationship("Event", back_populates="family", cascade="all, delete-orphan")
    posts = relationship("Post", back_populates="family", cascade="all, delete-orphan")
    restaurants = relationship("Restaurant", back_populates="family", cascade="all, delete-orphan")
    albums = relationship("Album", back_populates="family", cascade="all, delete-orphan")
    photos = relationship("Photo", back_populates="family", cascade="all, delete-orphan")
    
    @property
    def member_count(self):
        """현재 가족 구성원 수"""
        return len(self.users) if self.users else 0
    
    @property
    def is_empty(self):
        """가족 구성원이 없는지 확인"""
        return self.member_count == 0

# Pydantic 모델 (API 요청/응답)
class FamilyBase(BaseModel):
    name: str
    description: Optional[str] = None

class FamilyCreate(FamilyBase):
    pass

class FamilyUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    is_active: Optional[bool] = None

class FamilyResponse(FamilyBase):
    id: int
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None
    user_count: Optional[int] = None

    class Config:
        from_attributes = True 