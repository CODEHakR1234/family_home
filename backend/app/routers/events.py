from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime, date
from app.database.connection import get_db
from app.models import Event, EventCreate, EventUpdate, EventResponse, User
from app.utils.auth import get_current_user

router = APIRouter(prefix="/events", tags=["events"])

@router.post("/", response_model=EventResponse)
def create_event(
    event: EventCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """일정 생성"""
    if current_user.family_id is None:
        raise HTTPException(status_code=400, detail="사용자의 가족 정보가 설정되어 있지 않습니다")

    db_event = Event(
        title=event.title,
        description=event.description,
        event_date=event.event_date,
        family_id=current_user.family_id,
        created_by=current_user.id,
        color=event.color
    )
    db.add(db_event)
    db.commit()
    db.refresh(db_event)
    
    response = EventResponse.from_orm(db_event)
    response.creator_name = current_user.username
    response.family_name = current_user.family_name
    
    return response

@router.get("/", response_model=List[EventResponse])
def get_events(
    family_id: Optional[int] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """일정 목록 조회"""
    query = db.query(Event).filter(Event.is_active == True)
    
    if family_id:
        query = query.filter(Event.family_id == family_id)
    else:
        query = query.filter(Event.family_id == current_user.family_id)
    
    if start_date:
        query = query.filter(Event.event_date >= start_date)
    
    if end_date:
        query = query.filter(Event.event_date <= end_date)
    
    events = query.order_by(Event.event_date).all()
    
    responses = []
    for event in events:
        response = EventResponse.from_orm(event)
        response.creator_name = event.creator.username if event.creator else None
        response.family_name = event.family.name if event.family else None
        responses.append(response)
    
    return responses

@router.get("/{event_id}", response_model=EventResponse)
def get_event(
    event_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """일정 상세 조회"""
    event = db.query(Event).filter(Event.id == event_id, Event.is_active == True).first()
    if not event:
        raise HTTPException(status_code=404, detail="일정을 찾을 수 없습니다")
    
    response = EventResponse.from_orm(event)
    response.creator_name = event.creator.username if event.creator else None
    response.family_name = event.family.name if event.family else None
    
    return response

@router.put("/{event_id}", response_model=EventResponse)
def update_event(
    event_id: int,
    event_update: EventUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """일정 수정"""
    event = db.query(Event).filter(Event.id == event_id, Event.is_active == True).first()
    if not event:
        raise HTTPException(status_code=404, detail="일정을 찾을 수 없습니다")
    
    if event.created_by != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="수정 권한이 없습니다")
    
    for field, value in event_update.dict(exclude_unset=True).items():
        setattr(event, field, value)
    
    db.commit()
    db.refresh(event)
    
    response = EventResponse.from_orm(event)
    response.creator_name = event.creator.username if event.creator else None
    response.family_name = event.family.name if event.family else None
    
    return response

@router.delete("/{event_id}")
def delete_event(
    event_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """일정 삭제"""
    event = db.query(Event).filter(Event.id == event_id, Event.is_active == True).first()
    if not event:
        raise HTTPException(status_code=404, detail="일정을 찾을 수 없습니다")
    
    if event.created_by != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="삭제 권한이 없습니다")
    
    event.is_active = False
    db.commit()
    
    return {"message": "일정이 삭제되었습니다"}

@router.get("/calendar/{year}/{month}", response_model=List[EventResponse])
def get_events_by_month(
    year: int,
    month: int,
    family_id: Optional[int] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """월별 일정 조회"""
    start_date = date(year, month, 1)
    if month == 12:
        end_date = date(year + 1, 1, 1) - date.resolution
    else:
        end_date = date(year, month + 1, 1) - date.resolution
    
    query = db.query(Event).filter(
        Event.is_active == True,
        Event.event_date >= start_date,
        Event.event_date <= end_date
    )
    
    if family_id:
        query = query.filter(Event.family_id == family_id)
    else:
        query = query.filter(Event.family_id == current_user.family_id)
    
    events = query.order_by(Event.event_date).all()
    
    responses = []
    for event in events:
        response = EventResponse.from_orm(event)
        response.creator_name = event.creator.username if event.creator else None
        response.family_name = event.family.name if event.family else None
        responses.append(response)
    
    return responses 