from fastapi import APIRouter

from app.schemas.auth import AuthResponse, DemoUsersResponse, LoginRequest, SocialLoginRequest
from app.services.mock_auth import (
    authenticate_email_password,
    authenticate_social,
    list_demo_users,
)

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=AuthResponse)
def login(payload: LoginRequest) -> AuthResponse:
    return authenticate_email_password(email=payload.email, password=payload.password)


@router.post("/social-login", response_model=AuthResponse)
def social_login(payload: SocialLoginRequest) -> AuthResponse:
    return authenticate_social(provider=payload.provider)


@router.get("/demo-users", response_model=DemoUsersResponse)
def demo_users() -> DemoUsersResponse:
    return list_demo_users()
