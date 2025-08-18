from sqlalchemy import Column, Integer, String, DateTime, Boolean, ForeignKey, Text
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database.connection import Base
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

# SQLAlchemy 모델 (데이터베이스 테이블)
class Event(Base):
    __tablename__ = "events"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    event_date = Column(DateTime, nullable=False)
    family_id = Column(Integer, ForeignKey("families.id"), nullable=False)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    color = Column(String, default="#3B82F6")  # 기본 파란색
    is_all_day = Column(Boolean, default=False)
    location = Column(String, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # 관계 설정
    family = relationship("Family", back_populates="events")
    creator = relationship("User", backref="created_events")

# Pydantic 모델 (API 요청/응답)
class EventBase(BaseModel):
    title: str
    description: Optional[str] = None
    event_date: datetime
    color: Optional[str] = "#3B82F6"
    is_all_day: Optional[bool] = False
    location: Optional[str] = None

class EventCreate(EventBase):
    family_id: int

class EventUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    event_date: Optional[datetime] = None
    color: Optional[str] = None
    is_all_day: Optional[bool] = None
    location: Optional[str] = None
    is_active: Optional[bool] = None

class EventResponse(EventBase):
    id: int
    family_id: int
    created_by: int
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None
    creator_name: Optional[str] = None
    family_name: Optional[str] = None

    class Config:
        from_attributes = True 