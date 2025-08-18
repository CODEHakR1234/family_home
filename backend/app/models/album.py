from sqlalchemy import Column, Integer, String, DateTime, Boolean, ForeignKey, Text
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database.connection import Base
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

# SQLAlchemy 모델 (데이터베이스 테이블)
class Album(Base):
    __tablename__ = "albums"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    family_id = Column(Integer, ForeignKey("families.id"), nullable=False)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # 관계 설정
    family = relationship("Family", back_populates="albums")
    creator = relationship("User", foreign_keys=[created_by], backref="created_albums")
    photos = relationship("Photo", back_populates="album", cascade="all, delete-orphan")

class Photo(Base):
    __tablename__ = "photos"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    image_url = Column(String, nullable=False)  # 이미지 파일 경로 또는 URL
    image_thumbnail_url = Column(String, nullable=True)  # 썸네일 이미지 URL
    album_id = Column(Integer, ForeignKey("albums.id"), nullable=False)
    family_id = Column(Integer, ForeignKey("families.id"), nullable=False)
    uploaded_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    photo_date = Column(DateTime, nullable=True)  # 사진 촬영일
    file_size = Column(Integer, nullable=True)  # 파일 크기 (bytes)
    file_type = Column(String, nullable=True)  # 파일 타입 (jpg, png 등)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # 관계 설정
    album = relationship("Album", back_populates="photos")
    family = relationship("Family", back_populates="photos")
    uploader = relationship("User", foreign_keys=[uploaded_by], backref="uploaded_photos")

# Pydantic 모델 (API 요청/응답)
class AlbumBase(BaseModel):
    title: str
    description: Optional[str] = None

class AlbumCreate(AlbumBase):
    family_id: int

class AlbumUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None

class AlbumResponse(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    family_id: int
    created_by: int
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None
    creator_name: Optional[str] = None
    family_name: Optional[str] = None
    photo_count: Optional[int] = None
    # photos 필드 제거 (직렬화 에러 원인)

    class Config:
        from_attributes = True

class PhotoBase(BaseModel):
    title: str
    description: Optional[str] = None
    image_url: str
    image_thumbnail_url: Optional[str] = None
    photo_date: Optional[datetime] = None

class PhotoCreate(PhotoBase):
    album_id: int
    family_id: int

class PhotoUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    image_thumbnail_url: Optional[str] = None
    photo_date: Optional[datetime] = None

class PhotoResponse(PhotoBase):
    id: int
    album_id: int
    family_id: int
    uploaded_by: int
    file_size: Optional[int] = None
    file_type: Optional[str] = None
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None
    uploader_name: Optional[str] = None
    album_title: Optional[str] = None
    family_name: Optional[str] = None
    image_thumbnail_url: Optional[str] = None  # 썸네일 URL 추가

    class Config:
        from_attributes = True 