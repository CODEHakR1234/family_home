from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session, joinedload
from typing import List, Optional
from app.database.connection import get_db
from app.models import (
    Album, AlbumCreate, AlbumUpdate, AlbumResponse,
    Photo, PhotoCreate, PhotoUpdate, PhotoResponse,
    User
)
from app.utils.auth import get_current_user
import os
from datetime import datetime
from uuid import uuid4
import mimetypes

router = APIRouter(prefix="/albums", tags=["albums"])

# 파일 업로드 설정
UPLOAD_DIR = "uploads/photos"
os.makedirs(UPLOAD_DIR, exist_ok=True)
MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024  # 10MB 제한
CHUNK_SIZE = 1024 * 1024  # 1MB
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".gif", ".bmp"}
ALLOWED_MIME_PREFIXES = ("image/",)

@router.post("/", response_model=AlbumResponse)
def create_album(
    album: AlbumCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """앨범 생성"""
    print(f"=== CREATE ALBUM DEBUG ===")
    print(f"Album data: {album}")
    print(f"Current user: {current_user.username} (ID: {current_user.id})")
    print(f"Current user family_id: {current_user.family_id}")
    
    # family_id 검증 (게시글과 동일한 방식으로 완화)
    if current_user.family_id is None:
        # 사용자에 family_id가 없으면 기본값 1 사용
        if album.family_id != 1:
            print(f"ERROR: User has no family_id, but requested {album.family_id}")
            raise HTTPException(
                status_code=400, 
                detail=f"사용자의 가족 정보가 설정되어 있지 않습니다. 기본 가족 ID 1을 사용하세요."
            )
        print(f"User has no family_id, using default family_id: 1")
    else:
        # 사용자에 family_id가 있으면 일치하는지 확인
        if album.family_id != current_user.family_id:
            print(f"ERROR: Family ID mismatch. User: {current_user.family_id}, Request: {album.family_id}")
            raise HTTPException(
                status_code=400, 
                detail=f"가족 ID가 일치하지 않습니다. 사용자 가족 ID: {current_user.family_id}, 요청 가족 ID: {album.family_id}"
            )
        print(f"Family ID verified: {album.family_id}")
    
    # 가족이 실제로 존재하는지 확인
    from app.models.family import Family
    family = db.query(Family).filter(Family.id == album.family_id).first()
    if not family:
        print(f"ERROR: Family with ID {album.family_id} does not exist")
        raise HTTPException(status_code=400, detail=f"가족 ID {album.family_id}가 존재하지 않습니다")
    
    print(f"Family found: {family.name} (ID: {family.id})")
    
    db_album = Album(
        title=album.title,
        description=album.description,
        family_id=album.family_id,
        created_by=current_user.id
    )
    
    print(f"Creating album: {db_album.title} for family {db_album.family_id} by user {db_album.created_by}")
    
    db.add(db_album)
    db.commit()
    db.refresh(db_album)
    
    print(f"Album created successfully: {db_album.id}")
    
    # 응답에 추가 정보 포함
    response = AlbumResponse.from_orm(db_album)
    response.creator_name = current_user.username
    response.family_name = family.name
    response.photo_count = 0
    
    print(f"Response: {response}")
    print(f"=== END CREATE ALBUM DEBUG ===")
    
    return response

@router.get("/", response_model=List[AlbumResponse])
def get_albums(
    family_id: Optional[int] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """앨범 목록 조회"""
    print(f"=== GET ALBUMS DEBUG ===")
    print(f"Request family_id: {family_id}")
    print(f"Current user: {current_user.username} (ID: {current_user.id})")
    print(f"Current user family_id: {current_user.family_id}")
    
    # family_id가 없으면 사용자의 family_id 사용, 그것도 없으면 기본값 1 사용
    if family_id is None:
        family_id = current_user.family_id or 1
    
    print(f"Final family_id to use: {family_id}")
    
    # 관계를 명시적으로 로드
    query = db.query(Album).options(
        joinedload(Album.creator),
        joinedload(Album.family),
        joinedload(Album.photos)
    ).filter(Album.is_active == True)
    
    query = query.filter(Album.family_id == family_id)
    
    print(f"SQL Query: {query}")
    
    albums = query.all()
    print(f"Found {len(albums)} albums")
    
    # 각 앨범 정보 출력
    for i, album in enumerate(albums):
        print(f"Album {i+1}: ID={album.id}, Title='{album.title}', Family_ID={album.family_id}, Created_By={album.created_by}")
    
    # 응답에 추가 정보 포함
    responses = []
    for album in albums:
        response = AlbumResponse.from_orm(album)
        # 안전한 관계 접근
        response.creator_name = getattr(album.creator, 'username', None) if album.creator else None
        response.family_name = getattr(album.family, 'name', None) if album.family else None
        response.photo_count = len(album.photos) if album.photos else 0
        responses.append(response)
        
        print(f"Response {i+1}: {response}")
    
    print(f"=== END GET ALBUMS DEBUG ===")
    return responses

@router.get("/{album_id}", response_model=AlbumResponse)
def get_album(
    album_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """앨범 상세 조회"""
    # 관계를 명시적으로 로드
    album = db.query(Album).options(
        joinedload(Album.creator),
        joinedload(Album.family),
        joinedload(Album.photos)
    ).filter(Album.id == album_id, Album.is_active == True).first()
    
    if not album:
        raise HTTPException(status_code=404, detail="앨범을 찾을 수 없습니다")
    
    response = AlbumResponse.from_orm(album)
    # 안전한 관계 접근
    response.creator_name = getattr(album.creator, 'username', None) if album.creator else None
    response.family_name = getattr(album.family, 'name', None) if album.family else None
    response.photo_count = len(album.photos) if album.photos else 0
    
    return response

@router.put("/{album_id}", response_model=AlbumResponse)
def update_album(
    album_id: int,
    album_update: AlbumUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """앨범 수정"""
    # 관계를 명시적으로 로드
    album = db.query(Album).options(
        joinedload(Album.creator),
        joinedload(Album.family),
        joinedload(Album.photos)
    ).filter(Album.id == album_id, Album.is_active == True).first()
    
    if not album:
        raise HTTPException(status_code=404, detail="앨범을 찾을 수 없습니다")
    
    if album.created_by != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="수정 권한이 없습니다")
    
    for field, value in album_update.dict(exclude_unset=True).items():
        setattr(album, field, value)
    
    db.commit()
    db.refresh(album)
    
    response = AlbumResponse.from_orm(album)
    # 안전한 관계 접근
    response.creator_name = getattr(album.creator, 'username', None) if album.creator else None
    response.family_name = getattr(album.family, 'name', None) if album.family else None
    response.photo_count = len(album.photos) if album.photos else 0
    
    return response

@router.delete("/{album_id}")
def delete_album(
    album_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """앨범 삭제"""
    album = db.query(Album).filter(Album.id == album_id, Album.is_active == True).first()
    if not album:
        raise HTTPException(status_code=404, detail="앨범을 찾을 수 없습니다")
    
    if album.created_by != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="삭제 권한이 없습니다")
    
    album.is_active = False
    db.commit()
    
    return {"message": "앨범이 삭제되었습니다"}

# Photo 관련 엔드포인트
@router.post("/{album_id}/photos", response_model=PhotoResponse)
async def upload_photo(
    album_id: int,
    title: str = Form(...),
    description: Optional[str] = Form(None),
    photo_date: Optional[datetime] = Form(None),
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """사진 업로드"""
    # 앨범 확인
    album = db.query(Album).filter(Album.id == album_id, Album.is_active == True).first()
    if not album:
        raise HTTPException(status_code=404, detail="앨범을 찾을 수 없습니다")
    
    # 파일 확장자/콘텐츠타입 확인
    file_extension = os.path.splitext(file.filename or "")[1].lower()
    if file_extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail="지원하지 않는 파일 형식입니다")
    if not (file.content_type and file.content_type.startswith(ALLOWED_MIME_PREFIXES)):
        raise HTTPException(status_code=400, detail="유효하지 않은 콘텐츠 타입입니다")
    
    # 안전한 파일명 생성(uuid)
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    safe_name = f"{timestamp}_{uuid4().hex}{file_extension}"
    file_path = os.path.join(UPLOAD_DIR, safe_name)
    
    # 파일 저장(스트리밍) + 크기 제한
    total_written = 0
    try:
        with open(file_path, "wb") as buffer:
            while True:
                chunk = await file.read(CHUNK_SIZE)
                if not chunk:
                    break
                total_written += len(chunk)
                if total_written > MAX_FILE_SIZE_BYTES:
                    # 용량 초과 시 중단 및 파일 삭제
                    buffer.close()
                    try:
                        os.remove(file_path)
                    except Exception:
                        pass
                    raise HTTPException(status_code=413, detail="파일 크기 제한(10MB)을 초과했습니다")
                buffer.write(chunk)
    except HTTPException:
        raise
    except Exception as e:
        # 저장 실패 시 정리
        try:
            if os.path.exists(file_path):
                os.remove(file_path)
        except Exception:
            pass
        raise HTTPException(status_code=500, detail="파일 저장 중 오류가 발생했습니다")
    
    # 데이터베이스에 저장
    photo = Photo(
        title=title,
        description=description,
        image_url=f"/uploads/photos/{safe_name}",
        album_id=album_id,
        family_id=current_user.family_id,
        uploaded_by=current_user.id,
        photo_date=photo_date,
        file_size=total_written,
        file_type=file_extension[1:]  # . 제거
    )
    
    db.add(photo)
    db.commit()
    db.refresh(photo)
    
    response = PhotoResponse.from_orm(photo)
    response.uploader_name = current_user.username
    response.album_title = album.title
    response.family_name = current_user.family_name
    
    return response


@router.post("/{album_id}/photos/batch", response_model=List[PhotoResponse])
async def upload_photos_batch(
    album_id: int,
    files: List[UploadFile] = File(...),
    title_prefix: Optional[str] = Form(""),
    description: Optional[str] = Form(None),
    photo_date: Optional[datetime] = Form(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """여러 장의 사진을 한 번에 업로드"""
    # 앨범 확인
    album = db.query(Album).filter(Album.id == album_id, Album.is_active == True).first()
    if not album:
        raise HTTPException(status_code=404, detail="앨범을 찾을 수 없습니다")

    responses: List[PhotoResponse] = []

    for idx, file in enumerate(files, start=1):
        file_extension = os.path.splitext(file.filename or "")[1].lower()
        if file_extension not in ALLOWED_EXTENSIONS:
            raise HTTPException(status_code=400, detail=f"지원하지 않는 파일 형식: {file.filename}")
        if not (file.content_type and file.content_type.startswith(ALLOWED_MIME_PREFIXES)):
            raise HTTPException(status_code=400, detail=f"유효하지 않은 콘텐츠 타입: {file.filename}")

        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        safe_name = f"{timestamp}_{uuid4().hex}{file_extension}"
        file_path = os.path.join(UPLOAD_DIR, safe_name)

        total_written = 0
        try:
            with open(file_path, "wb") as buffer:
                while True:
                    chunk = await file.read(CHUNK_SIZE)
                    if not chunk:
                        break
                    total_written += len(chunk)
                    if total_written > MAX_FILE_SIZE_BYTES:
                        buffer.close()
                        try:
                            os.remove(file_path)
                        except Exception:
                            pass
                        raise HTTPException(status_code=413, detail=f"파일 크기 제한(10MB) 초과: {file.filename}")
                    buffer.write(chunk)
        except HTTPException:
            raise
        except Exception:
            try:
                if os.path.exists(file_path):
                    os.remove(file_path)
            except Exception:
                pass
            raise HTTPException(status_code=500, detail=f"파일 저장 중 오류: {file.filename}")

        # 제목은 제공된 접두사 + 원본 파일명 기반 자동 생성
        base_title = title_prefix.strip() if title_prefix else ""
        auto_title = os.path.splitext(file.filename or f"photo_{idx}")[0]
        final_title = (base_title + " " if base_title else "") + auto_title

        photo = Photo(
            title=final_title,
            description=description,
            image_url=f"/uploads/photos/{safe_name}",
            album_id=album_id,
            family_id=current_user.family_id,
            uploaded_by=current_user.id,
            photo_date=photo_date,
            file_size=total_written,
            file_type=file_extension[1:],
        )

        db.add(photo)
        db.commit()
        db.refresh(photo)

        resp = PhotoResponse.from_orm(photo)
        resp.uploader_name = current_user.username
        resp.album_title = album.title
        resp.family_name = current_user.family_name
        responses.append(resp)

    return responses

@router.get("/{album_id}/photos", response_model=List[PhotoResponse])
def get_photos(
    album_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """앨범의 사진 목록 조회"""
    album = db.query(Album).filter(Album.id == album_id, Album.is_active == True).first()
    if not album:
        raise HTTPException(status_code=404, detail="앨범을 찾을 수 없습니다")
    
    photos = db.query(Photo).filter(Photo.album_id == album_id, Photo.is_active == True).all()
    
    responses = []
    for photo in photos:
        response = PhotoResponse.from_orm(photo)
        response.uploader_name = photo.uploader.username if photo.uploader else None
        response.album_title = album.title
        response.family_name = photo.family.name if photo.family else None
        responses.append(response)
    
    return responses

@router.get("/photos/{photo_id}", response_model=PhotoResponse)
def get_photo(
    photo_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """사진 상세 조회"""
    photo = db.query(Photo).filter(Photo.id == photo_id, Photo.is_active == True).first()
    if not photo:
        raise HTTPException(status_code=404, detail="사진을 찾을 수 없습니다")
    
    response = PhotoResponse.from_orm(photo)
    response.uploader_name = photo.uploader.username if photo.uploader else None
    response.album_title = photo.album.title if photo.album else None
    response.family_name = photo.family.name if photo.family else None
    
    return response

@router.put("/photos/{photo_id}", response_model=PhotoResponse)
def update_photo(
    photo_id: int,
    photo_update: PhotoUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """사진 정보 수정"""
    photo = db.query(Photo).filter(Photo.id == photo_id, Photo.is_active == True).first()
    if not photo:
        raise HTTPException(status_code=404, detail="사진을 찾을 수 없습니다")
    
    if photo.uploaded_by != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="수정 권한이 없습니다")
    
    for field, value in photo_update.dict(exclude_unset=True).items():
        setattr(photo, field, value)
    
    db.commit()
    db.refresh(photo)
    
    response = PhotoResponse.from_orm(photo)
    response.uploader_name = photo.uploader.username if photo.uploader else None
    response.album_title = photo.album.title if photo.album else None
    response.family_name = photo.family.name if photo.family else None
    
    return response

@router.delete("/photos/{photo_id}")
def delete_photo(
    photo_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """사진 삭제"""
    photo = db.query(Photo).filter(Photo.id == photo_id, Photo.is_active == True).first()
    if not photo:
        raise HTTPException(status_code=404, detail="사진을 찾을 수 없습니다")
    
    if photo.uploaded_by != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="삭제 권한이 없습니다")
    
    # 파일 삭제 (경로 안전 처리)
    try:
        basename = os.path.basename(photo.image_url)
        file_path = os.path.join(UPLOAD_DIR, basename)
        if os.path.exists(file_path):
            os.remove(file_path)
    except Exception:
        pass
    
    photo.is_active = False
    db.commit()
    
    return {"message": "사진이 삭제되었습니다"} 