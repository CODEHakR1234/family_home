from sqlalchemy import Column, Integer, String, DateTime, Boolean, ForeignKey, Text
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database.connection import Base
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

# SQLAlchemy 모델 (데이터베이스 테이블)
class Post(Base):
    __tablename__ = "posts"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    content = Column(Text, nullable=False)
    family_id = Column(Integer, ForeignKey("families.id"), nullable=False)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    likes_count = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # 관계 설정
    family = relationship("Family", back_populates="posts")
    creator = relationship("User", backref="created_posts")
    comments = relationship("Comment", back_populates="post", cascade="all, delete-orphan")

class Comment(Base):
    __tablename__ = "comments"

    id = Column(Integer, primary_key=True, index=True)
    content = Column(Text, nullable=False)
    post_id = Column(Integer, ForeignKey("posts.id"), nullable=False)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # 관계 설정
    post = relationship("Post", back_populates="comments")
    creator = relationship("User", backref="created_comments")

# Pydantic 모델 (API 요청/응답)
class CommentBase(BaseModel):
    content: str

class CommentCreate(CommentBase):
    pass

class CommentUpdate(BaseModel):
    content: Optional[str] = None

class CommentResponse(CommentBase):
    id: int
    post_id: int
    created_by: int
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None
    creator_name: Optional[str] = None

    class Config:
        from_attributes = True

class PostBase(BaseModel):
    title: str
    content: str

class PostCreate(PostBase):
    family_id: int

class PostUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None

class PostResponse(PostBase):
    id: int
    family_id: int
    created_by: int
    likes_count: int
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None
    creator_name: Optional[str] = None
    family_name: Optional[str] = None
    comments: List[CommentResponse] = Field(default_factory=list)
    comment_count: Optional[int] = None

    class Config:
        from_attributes = True 