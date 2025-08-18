from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database.connection import get_db
from app.models import (
    Post, PostCreate, PostUpdate, PostResponse,
    Comment, CommentCreate, CommentUpdate, CommentResponse,
    User
)
from app.utils.auth import get_current_user

router = APIRouter(prefix="/posts", tags=["posts"])

# Post 관련 엔드포인트
@router.post("/", response_model=PostResponse)
def create_post(
    post: PostCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """게시글 생성
    - 클라이언트가 전달한 family_id는 무시하고, 인증된 사용자의 family_id를 사용합니다.
    - 이는 권한 및 무결성을 보장하기 위함입니다.
    """
    if current_user.family_id is None:
        raise HTTPException(status_code=400, detail="사용자의 가족 정보가 설정되어 있지 않습니다")

    db_post = Post(
        title=post.title,
        content=post.content,
        family_id=current_user.family_id,
        created_by=current_user.id
    )
    db.add(db_post)
    db.commit()
    db.refresh(db_post)
    
    response = PostResponse.from_orm(db_post)
    response.creator_name = current_user.username
    response.family_name = current_user.family_name
    response.comment_count = 0
    
    return response

@router.get("/", response_model=List[PostResponse])
def get_posts(
    family_id: Optional[int] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """게시글 목록 조회"""
    query = db.query(Post).filter(Post.is_active == True)
    
    if family_id:
        query = query.filter(Post.family_id == family_id)
    else:
        query = query.filter(Post.family_id == current_user.family_id)
    
    posts = query.order_by(Post.created_at.desc()).all()
    
    responses = []
    for post in posts:
        response = PostResponse.from_orm(post)
        response.creator_name = post.creator.username if post.creator else None
        response.family_name = post.family.name if post.family else None
        response.comment_count = len(post.comments) if post.comments else 0
        responses.append(response)
    
    return responses

@router.get("/{post_id}", response_model=PostResponse)
def get_post(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """게시글 상세 조회"""
    post = db.query(Post).filter(Post.id == post_id, Post.is_active == True).first()
    if not post:
        raise HTTPException(status_code=404, detail="게시글을 찾을 수 없습니다")
    
    response = PostResponse.from_orm(post)
    response.creator_name = post.creator.username if post.creator else None
    response.family_name = post.family.name if post.family else None
    response.comment_count = len(post.comments) if post.comments else 0
    
    return response

@router.put("/{post_id}", response_model=PostResponse)
def update_post(
    post_id: int,
    post_update: PostUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """게시글 수정"""
    post = db.query(Post).filter(Post.id == post_id, Post.is_active == True).first()
    if not post:
        raise HTTPException(status_code=404, detail="게시글을 찾을 수 없습니다")
    
    if post.created_by != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="수정 권한이 없습니다")
    
    for field, value in post_update.dict(exclude_unset=True).items():
        setattr(post, field, value)
    
    db.commit()
    db.refresh(post)
    
    response = PostResponse.from_orm(post)
    response.creator_name = post.creator.username if post.creator else None
    response.family_name = post.family.name if post.family else None
    response.comment_count = len(post.comments) if post.comments else 0
    
    return response

@router.delete("/{post_id}")
def delete_post(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """게시글 삭제"""
    post = db.query(Post).filter(Post.id == post_id, Post.is_active == True).first()
    if not post:
        raise HTTPException(status_code=404, detail="게시글을 찾을 수 없습니다")
    
    if post.created_by != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="삭제 권한이 없습니다")
    
    post.is_active = False
    db.commit()
    
    return {"message": "게시글이 삭제되었습니다"}

# Comment 관련 엔드포인트
@router.post("/{post_id}/comments", response_model=CommentResponse)
def create_comment(
    post_id: int,
    comment: CommentCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """댓글 생성"""
    # 게시글 확인
    post = db.query(Post).filter(Post.id == post_id, Post.is_active == True).first()
    if not post:
        raise HTTPException(status_code=404, detail="게시글을 찾을 수 없습니다")
    
    db_comment = Comment(
        content=comment.content,
        post_id=post_id,
        created_by=current_user.id
    )
    db.add(db_comment)
    db.commit()
    db.refresh(db_comment)
    
    response = CommentResponse.from_orm(db_comment)
    response.creator_name = current_user.username
    response.post_title = post.title
    
    return response

@router.get("/{post_id}/comments", response_model=List[CommentResponse])
def get_comments(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """게시글의 댓글 목록 조회"""
    post = db.query(Post).filter(Post.id == post_id, Post.is_active == True).first()
    if not post:
        raise HTTPException(status_code=404, detail="게시글을 찾을 수 없습니다")
    
    comments = db.query(Comment).filter(Comment.post_id == post_id, Comment.is_active == True).order_by(Comment.created_at).all()
    
    responses = []
    for comment in comments:
        response = CommentResponse.from_orm(comment)
        response.creator_name = comment.creator.username if comment.creator else None
        response.post_title = post.title
        responses.append(response)
    
    return responses

@router.put("/comments/{comment_id}", response_model=CommentResponse)
def update_comment(
    comment_id: int,
    comment_update: CommentUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """댓글 수정"""
    comment = db.query(Comment).filter(Comment.id == comment_id, Comment.is_active == True).first()
    if not comment:
        raise HTTPException(status_code=404, detail="댓글을 찾을 수 없습니다")
    
    if comment.created_by != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="수정 권한이 없습니다")
    
    for field, value in comment_update.dict(exclude_unset=True).items():
        setattr(comment, field, value)
    
    db.commit()
    db.refresh(comment)
    
    response = CommentResponse.from_orm(comment)
    response.creator_name = comment.creator.username if comment.creator else None
    response.post_title = comment.post.title if comment.post else None
    
    return response

@router.delete("/comments/{comment_id}")
def delete_comment(
    comment_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """댓글 삭제"""
    comment = db.query(Comment).filter(Comment.id == comment_id, Comment.is_active == True).first()
    if not comment:
        raise HTTPException(status_code=404, detail="댓글을 찾을 수 없습니다")
    
    if comment.created_by != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="삭제 권한이 없습니다")
    
    comment.is_active = False
    db.commit()
    
    return {"message": "댓글이 삭제되었습니다"} 