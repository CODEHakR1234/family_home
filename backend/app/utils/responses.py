from typing import Generic, TypeVar, Optional, Any, Dict
from pydantic import BaseModel
from datetime import datetime

# 제네릭 타입 변수
T = TypeVar('T')

class BaseResponse(BaseModel):
    """기본 API 응답 모델"""
    success: bool
    message: str
    timestamp: datetime = datetime.now()

class SuccessResponse(BaseResponse, Generic[T]):
    """성공 응답 모델"""
    success: bool = True
    data: T
    message: str = "요청이 성공적으로 처리되었습니다."

class ErrorResponse(BaseResponse):
    """에러 응답 모델"""
    success: bool = False
    error_code: Optional[str] = None
    details: Optional[Dict[str, Any]] = None

# 편의 함수들
def success_response(data: Any, message: str = "요청이 성공적으로 처리되었습니다.") -> SuccessResponse:
    """성공 응답 생성"""
    return SuccessResponse(data=data, message=message)

def error_response(message: str, error_code: Optional[str] = None, details: Optional[Dict[str, Any]] = None) -> ErrorResponse:
    """에러 응답 생성"""
    return ErrorResponse(message=message, error_code=error_code, details=details)
