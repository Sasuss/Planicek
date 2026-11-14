"""
/api routing
"""
from fastapi import APIRouter

from app.routers import authenticate, system, groups

router = APIRouter(prefix="/api")

router.include_router(system.router)
router.include_router(authenticate.router)
router.include_router(groups.router)
