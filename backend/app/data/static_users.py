from typing import TypedDict


class StaticUser(TypedDict):
    id: int
    name: str
    email: str
    password: str
    role: str
    avatar: str


# File-based mock users for prototype login only.
# This is intentionally static and does not write to any database.
STATIC_USERS: list[StaticUser] = [
    {
        "id": 1,
        "name": "Aryan",
        "email": "aryan@carbonsuchak.dev",
        "password": "aryan123",
        "role": "founder",
        "avatar": "A",
    },
    {
        "id": 2,
        "name": "Mira",
        "email": "mira@carbonsuchak.dev",
        "password": "mira123",
        "role": "student",
        "avatar": "M",
    },
    {
        "id": 3,
        "name": "Rohan",
        "email": "rohan@carbonsuchak.dev",
        "password": "rohan123",
        "role": "developer",
        "avatar": "R",
    },
    {
        "id": 4,
        "name": "Aanya",
        "email": "aanya@carbonsuchak.dev",
        "password": "aanya123",
        "role": "eco-lead",
        "avatar": "N",
    },
]
