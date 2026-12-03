from datetime import datetime

from fastapi import APIRouter, Cookie, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import GroupMember, Session
from app.models.group import Group
from app.models.user import User
from app.deps import get_current_user

# TODO: GROUP IDS LEAK DATA - change to uuid
router = APIRouter(
    prefix="/groups",
    tags=["groups"],
)

class GroupCreate(BaseModel):
    name: str


@router.post("/create", tags=["groups"])
async def create(body: GroupCreate, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """
    
    :param user:
    :param body:
    :param db:
    :return:
    """
    if not body.name.strip():
        raise HTTPException(status_code=400, detail="Could not create group")


    group = Group(
        name=body.name.strip(),
        created_at=datetime.now(),
        created_by=user.id,
    )
    db.add(group)
    await db.flush()  # dosadí group.id

    db.add(GroupMember(
        user_id=user.id,
        group_id=group.id,
        role="owner",
        joined_at=datetime.now(),
    ))
    await db.commit()


    return {"id": group.id, "name": group.name}


@router.get("", tags=["groups"])
async def list_groups(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """
    Groups where the logged-in user is a member
    """
    result = await db.execute(
        select(Group.id, Group.name)
        .join(GroupMember, GroupMember.group_id == Group.id)
        .where(GroupMember.user_id == user.id)
        .order_by(Group.created_at)
    )
    return [{"id": row.id, "name": row.name} for row in result]


@router.get("/{group_id}", tags=["groups"])
async def get_group(group_id: int, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """

    """
    result = await db.execute(
        select(Group.id, Group.name)
        .join(GroupMember, GroupMember.group_id == Group.id)
        .where(Group.id == group_id, GroupMember.user_id == user.id)
    )
    group = result.first()
    if group is None:
        raise HTTPException(status_code=404, detail="Group not found")
    return {"id": group.id, "name": group.name}



