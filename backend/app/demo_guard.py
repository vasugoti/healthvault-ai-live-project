"""
Demo Account Protection Module
===============================
Centralised logic that identifies the demo user and enforces restrictions.

The demo user is identified *server-side only* by their canonical email
stored in the database — never by a client-provided flag or header.

Usage in routers:
    from app.demo_guard import is_demo_user, require_not_demo

    # Check inside any handler:
    if is_demo_user(current_user):
        raise HTTPException(...)

    # Or use the dependency to flat-out block demo users:
    @router.post("/something")
    async def something(
        _: None = Depends(require_not_demo),
        current_user: User = Depends(get_current_user),
    ):
        ...
"""

from fastapi import Depends, HTTPException, status
from app.dependencies import get_current_user
from app.models import User

DEMO_EMAIL = "demo@healthvault.ai"


def is_demo_user(user: User) -> bool:
    """Return True if *user* is the canonical demo account."""
    return user.email == DEMO_EMAIL


def demo_forbidden(detail: str = "This action is not available in demo mode."):
    """Raise a 403 with a clear demo-mode message."""
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail=detail,
    )


async def require_not_demo(
    current_user: User = Depends(get_current_user),
) -> None:
    """FastAPI dependency — blocks demo users outright."""
    if is_demo_user(current_user):
        demo_forbidden()
