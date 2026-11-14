from datetime import datetime

from fastapi import APIRouter, Cookie, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import GroupMember, Session
from app.models.group import Group
from app.models.user import User

router = APIRouter(
    prefix="/groups",
    tags=["groups"],
)


async def get_current_user_id(
        login_session: str | None = Cookie(default=None),
        db: AsyncSession = Depends(get_db),
) -> int:

    if login_session is None:
        raise HTTPException(status_code=401, detail="Not logged in")

    result = await db.execute(
        select(Session.user_id).where(
            Session.session_id == login_session,
            Session.expires_at > datetime.now(),
        )
    )
    user_id = result.scalar_one_or_none()
    if user_id is None:
        raise HTTPException(status_code=401, detail="Not logged in")
    return user_id


class GroupCreate(BaseModel):
    name: str


@router.post("/create", tags=["groups"])
async def create(body: GroupCreate, user_id: int = Depends(get_current_user_id), db: AsyncSession = Depends(get_db)):
    """
    
    :param body:
    :param user_id:
    :param db:
    :return:
    """
    if not body.name.strip():
        raise HTTPException(status_code=400, detail="Could not create group")

    user = await db.execute(select(User).where(User.id == user_id))
    user = user.scalar_one_or_none()
    if user is None:
        raise HTTPException(status_code=400, detail="Could not create group")

    group = Group(
        name=body.name.strip(),
        created_at=datetime.now(),
        created_by=user_id,
    )
    db.add(group)
    await db.flush()  # dosadí group.id

    db.add(GroupMember(
        user_id=user_id,
        group_id=group.id,
        role="owner",
        joined_at=datetime.now(),
    ))
    await db.commit()


    return {"id": group.id, "name": group.name}


@router.get("", tags=["groups"])
async def list_groups(user_id: int = Depends(get_current_user_id), db: AsyncSession = Depends(get_db)):
    """
    Groups where the logged in user is a member
    """
    result = await db.execute(
        select(Group.id, Group.name)
        .join(GroupMember, GroupMember.group_id == Group.id)
        .where(GroupMember.user_id == user_id)
        .order_by(Group.created_at)
    )
    return [{"id": row.id, "name": row.name} for row in result]


@router.get("/{group_id}", tags=["groups"])
async def get_group(group_id: int, user_id: int = Depends(get_current_user_id), db: AsyncSession = Depends(get_db)):
    """
    One group, only if the logged in user is its member
    """
    result = await db.execute(
        select(Group.id, Group.name)
        .join(GroupMember, GroupMember.group_id == Group.id)
        .where(Group.id == group_id, GroupMember.user_id == user_id)
    )
    group = result.first()
    if group is None:
        raise HTTPException(status_code=404, detail="Group not found")
    return {"id": group.id, "name": group.name}



