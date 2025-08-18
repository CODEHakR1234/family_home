from fastapi import HTTPException, status
from typing import Optional, Dict, Any

class FamilyHomeException(HTTPException):
    """Family Home API 기본 예외 클래스"""
    def __init__(
        self,
        status_code: int,
        detail: str,
        error_code: Optional[str] = None,
        headers: Optional[Dict[str, Any]] = None
    ):
        super().__init__(status_code=status_code, detail=detail, headers=headers)
        self.error_code = error_code

class ValidationError(FamilyHomeException):
    """데이터 검증 에러"""
    def __init__(self, detail: str, error_code: str = "VALIDATION_ERROR"):
        super().__init__(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=detail,
            error_code=error_code
        )

class AuthenticationError(FamilyHomeException):
    """인증 에러"""
    def __init__(self, detail: str = "인증이 필요합니다", error_code: str = "AUTHENTICATION_ERROR"):
        super().__init__(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=detail,
            error_code=error_code
        )

class AuthorizationError(FamilyHomeException):
    """권한 에러"""
    def __init__(self, detail: str = "권한이 없습니다", error_code: str = "AUTHORIZATION_ERROR"):
        super().__init__(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=detail,
            error_code=error_code
        )


