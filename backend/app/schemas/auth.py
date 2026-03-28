from pydantic import BaseModel, Field


class LoginRequest(BaseModel):
    email: str
    password: str = Field(min_length=3, max_length=100)


class SocialLoginRequest(BaseModel):
    provider: str = Field(min_length=2, max_length=30)


class AuthUser(BaseModel):
    id: int
    name: str
    email: str
    role: str
    avatar: str


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    message: str
    user: AuthUser


class DemoUser(BaseModel):
    email: str
    password: str
    name: str


class DemoUsersResponse(BaseModel):
    users: list[DemoUser]
