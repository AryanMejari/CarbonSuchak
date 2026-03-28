from fastapi import HTTPException, status

from app.data.static_users import STATIC_USERS
from app.schemas.auth import AuthResponse, AuthUser, DemoUser, DemoUsersResponse


def _token_for(email: str) -> str:
    clean_email = email.replace("@", "_").replace(".", "_")
    return f"mock-token-{clean_email}"


def authenticate_email_password(email: str, password: str) -> AuthResponse:
    for user in STATIC_USERS:
        if user["email"].lower() == email.lower() and user["password"] == password:
            return AuthResponse(
                access_token=_token_for(user["email"]),
                message="Mock login successful",
                user=AuthUser(
                    id=user["id"],
                    name=user["name"],
                    email=user["email"],
                    role=user["role"],
                    avatar=user["avatar"],
                ),
            )

    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid static credentials. Use one of the demo users.",
    )


def authenticate_social(provider: str) -> AuthResponse:
    # For demo-only social flow, select the first static user.
    user = STATIC_USERS[0]
    provider_name = provider.strip().title()

    return AuthResponse(
        access_token=_token_for(user["email"]),
        message=f"{provider_name} login simulated successfully",
        user=AuthUser(
            id=user["id"],
            name=user["name"],
            email=user["email"],
            role=user["role"],
            avatar=user["avatar"],
        ),
    )


def list_demo_users() -> DemoUsersResponse:
    return DemoUsersResponse(
        users=[
            DemoUser(email=user["email"], password=user["password"], name=user["name"])
            for user in STATIC_USERS
        ]
    )
