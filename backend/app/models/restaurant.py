from sqlalchemy import Column, Integer, String, DateTime, Boolean, ForeignKey, Text, Float, Enum
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database.connection import Base
from pydantic import BaseModel
from typing import Optional
from datetime import datetime
import enum

# 가격대 열거형 (프론트와 일치: 4단계)
class PriceRange(str, enum.Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    LUXURY = "LUXURY"

# 카테고리 열거형 (프론트와 일치: 영문)
class Category(str, enum.Enum):
    KOREAN = "KOREAN"
    CHINESE = "CHINESE"
    JAPANESE = "JAPANESE"
    WESTERN = "WESTERN"
    CAFE = "CAFE"
    DESSERT = "DESSERT"
    OTHER = "OTHER"

# SQLAlchemy 모델 (데이터베이스 테이블)
class Restaurant(Base):
    __tablename__ = "restaurants"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    category = Column(Enum(Category), default=Category.KOREAN)
    address = Column(String, nullable=False)
    phone = Column(String, nullable=True)
    rating = Column(Float, default=5.0)  # 1.0 ~ 5.0
    price_range = Column(Enum(PriceRange), default=PriceRange.MEDIUM)
    description = Column(Text, nullable=True)
    notes = Column(Text, nullable=True)  # 메모, 추천 메뉴 등
    family_id = Column(Integer, ForeignKey("families.id"), nullable=False)
    added_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    favorite = Column(Boolean, default=False)
    visited = Column(Boolean, default=False)
    visited_at = Column(DateTime, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # 관계 설정
    family = relationship("Family", back_populates="restaurants")
    creator = relationship("User", backref="added_restaurants")

# Pydantic 모델 (API 요청/응답)
class RestaurantBase(BaseModel):
    name: str
    category: Category = Category.KOREAN
    address: str
    phone: Optional[str] = None
    rating: float = 5.0
    price_range: PriceRange = PriceRange.MEDIUM
    description: Optional[str] = None
    notes: Optional[str] = None

class RestaurantCreate(RestaurantBase):
    family_id: int

class RestaurantUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[Category] = None
    address: Optional[str] = None
    phone: Optional[str] = None
    rating: Optional[float] = None
    price_range: Optional[PriceRange] = None
    description: Optional[str] = None
    notes: Optional[str] = None
    favorite: Optional[bool] = None
    visited: Optional[bool] = None
    visited_at: Optional[datetime] = None
    is_active: Optional[bool] = None

class RestaurantResponse(RestaurantBase):
    id: int
    family_id: int
    added_by: int
    favorite: bool
    visited: bool
    visited_at: Optional[datetime] = None
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None
    creator_name: Optional[str] = None
    family_name: Optional[str] = None

    class Config:
        from_attributes = True 