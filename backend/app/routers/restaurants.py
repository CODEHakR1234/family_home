from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database.connection import get_db
from app.models import Restaurant, RestaurantCreate, RestaurantUpdate, RestaurantResponse, RestaurantCategory, PriceRange, User
from app.utils.auth import get_current_user

router = APIRouter(prefix="/restaurants", tags=["restaurants"])

@router.post("/", response_model=RestaurantResponse)
def create_restaurant(
    restaurant: RestaurantCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """맛집 정보 생성"""
    if current_user.family_id is None:
        raise HTTPException(status_code=400, detail="사용자의 가족 정보가 설정되어 있지 않습니다")

    db_restaurant = Restaurant(
        name=restaurant.name,
        description=restaurant.description,
        address=restaurant.address,
        phone=restaurant.phone,
        category=restaurant.category,
        price_range=restaurant.price_range,
        rating=restaurant.rating,
        family_id=current_user.family_id,
        added_by=current_user.id,
        website=getattr(restaurant, 'website', None),
        opening_hours=getattr(restaurant, 'opening_hours', None),
        notes=restaurant.notes
    )
    db.add(db_restaurant)
    db.commit()
    db.refresh(db_restaurant)
    
    response = RestaurantResponse.from_orm(db_restaurant)
    response.creator_name = current_user.username
    response.family_name = current_user.family_name
    
    return response

@router.get("/", response_model=List[RestaurantResponse])
def get_restaurants(
    family_id: Optional[int] = None,
    category: Optional[RestaurantCategory] = None,
    price_range: Optional[PriceRange] = None,
    min_rating: Optional[float] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """맛집 목록 조회"""
    query = db.query(Restaurant).filter(Restaurant.is_active == True)
    
    if family_id:
        query = query.filter(Restaurant.family_id == family_id)
    else:
        query = query.filter(Restaurant.family_id == current_user.family_id)
    
    if category:
        query = query.filter(Restaurant.category == category)
    
    if price_range:
        query = query.filter(Restaurant.price_range == price_range)
    
    if min_rating is not None:
        query = query.filter(Restaurant.rating >= float(min_rating))
    
    restaurants = query.order_by(Restaurant.rating.desc(), Restaurant.created_at.desc()).all()
    
    responses = []
    for restaurant in restaurants:
        response = RestaurantResponse.from_orm(restaurant)
        response.creator_name = restaurant.creator.username if restaurant.creator else None
        response.family_name = restaurant.family.name if restaurant.family else None
        responses.append(response)
    
    return responses

@router.get("/{restaurant_id}", response_model=RestaurantResponse)
def get_restaurant(
    restaurant_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """맛집 상세 조회"""
    restaurant = db.query(Restaurant).filter(Restaurant.id == restaurant_id, Restaurant.is_active == True).first()
    if not restaurant:
        raise HTTPException(status_code=404, detail="맛집을 찾을 수 없습니다")
    
    response = RestaurantResponse.from_orm(restaurant)
    response.creator_name = restaurant.creator.username if restaurant.creator else None
    response.family_name = restaurant.family.name if restaurant.family else None
    
    return response

@router.put("/{restaurant_id}", response_model=RestaurantResponse)
def update_restaurant(
    restaurant_id: int,
    restaurant_update: RestaurantUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """맛집 정보 수정"""
    restaurant = db.query(Restaurant).filter(Restaurant.id == restaurant_id, Restaurant.is_active == True).first()
    if not restaurant:
        raise HTTPException(status_code=404, detail="맛집을 찾을 수 없습니다")
    
    if restaurant.added_by != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="수정 권한이 없습니다")
    
    for field, value in restaurant_update.dict(exclude_unset=True).items():
        setattr(restaurant, field, value)
    
    db.commit()
    db.refresh(restaurant)
    
    response = RestaurantResponse.from_orm(restaurant)
    response.creator_name = restaurant.creator.username if restaurant.creator else None
    response.family_name = restaurant.family.name if restaurant.family else None
    
    return response

@router.delete("/{restaurant_id}")
def delete_restaurant(
    restaurant_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """맛집 정보 삭제"""
    restaurant = db.query(Restaurant).filter(Restaurant.id == restaurant_id, Restaurant.is_active == True).first()
    if not restaurant:
        raise HTTPException(status_code=404, detail="맛집을 찾을 수 없습니다")
    
    if restaurant.added_by != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="삭제 권한이 없습니다")
    
    restaurant.is_active = False
    db.commit()
    
    return {"message": "맛집 정보가 삭제되었습니다"}

@router.patch("/{restaurant_id}/rate")
def rate_restaurant(
    restaurant_id: int,
    rating: float,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """맛집 평점 업데이트"""
    if not 0.0 <= rating <= 5.0:
        raise HTTPException(status_code=400, detail="평점은 0.0에서 5.0 사이여야 합니다")
    
    restaurant = db.query(Restaurant).filter(Restaurant.id == restaurant_id, Restaurant.is_active == True).first()
    if not restaurant:
        raise HTTPException(status_code=404, detail="맛집을 찾을 수 없습니다")
    
    restaurant.rating = rating
    db.commit()
    
    return {"message": "평점이 업데이트되었습니다", "rating": rating}

@router.get("/search/")
def search_restaurants(
    q: str,
    family_id: Optional[int] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """맛집 검색"""
    query = db.query(Restaurant).filter(
        Restaurant.is_active == True,
        (Restaurant.name.contains(q)) | (Restaurant.description.contains(q))
    )
    
    if family_id:
        query = query.filter(Restaurant.family_id == family_id)
    else:
        query = query.filter(Restaurant.family_id == current_user.family_id)
    
    restaurants = query.order_by(Restaurant.rating.desc()).all()
    
    responses = []
    for restaurant in restaurants:
        response = RestaurantResponse.from_orm(restaurant)
        response.creator_name = restaurant.creator.username if restaurant.creator else None
        response.family_name = restaurant.family.name if restaurant.family else None
        responses.append(response)
    
    return responses

@router.get("/stats/summary")
def get_restaurant_stats(
    family_id: Optional[int] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """맛집 통계 조회"""
    query = db.query(Restaurant).filter(Restaurant.is_active == True)
    
    if family_id:
        query = query.filter(Restaurant.family_id == family_id)
    else:
        query = query.filter(Restaurant.family_id == current_user.family_id)
    
    total_restaurants = query.count()
    
    # 카테고리별 통계
    categories = {}
    for category in RestaurantCategory:
        count = query.filter(Restaurant.category == category).count()
        if count > 0:
            categories[category.value] = count
    
    # 가격대별 통계
    price_ranges = {}
    for price_range in PriceRange:
        count = query.filter(Restaurant.price_range == price_range).count()
        if count > 0:
            price_ranges[price_range.value] = count
    
    # 평균 평점
    avg_rating = db.query(db.func.avg(Restaurant.rating)).filter(
        Restaurant.is_active == True,
        Restaurant.family_id == (family_id or current_user.family_id)
    ).scalar()
    
    return {
        "total": total_restaurants,
        "average_rating": round(avg_rating, 1) if avg_rating else 0.0,
        "categories": categories,
        "price_ranges": price_ranges
    } 