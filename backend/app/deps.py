"""
Shared dependencies for routers
"""
from datetime import datetime

from fastapi import Cookie, Depends, HTTPException
from sqlalchemy import select, or_
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import User, Session


async def get_current_user(
        login_session: str | None = Cookie(default=None),
        db: AsyncSession = Depends(get_db),
) -> User:
    """
    Returns the logged-in user based on the login_session cookie.
    Rejects missing, unknown and expired sessions and deleted users.

    :param login_session: session cookie of this browser
    :param db: database session
    :return: User of the active session
    """
    if login_session is None:
        raise HTTPException(status_code=401, detail="Not logged in")

    result = await db.execute(
        select(User)
        .join(Session, Session.user_id == User.id)
        .where(
            Session.session_id == login_session,
            Session.expires_at > datetime.now(),
            or_(User.status.is_(None), User.status != "deleted"),
        )
    )
    user = result.scalar_one_or_none()
    if user is None:
        raise HTTPException(status_code=401, detail="Not logged in")
    return user