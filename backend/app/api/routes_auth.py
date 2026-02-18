from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.db import get_db
from app.models import AdminUser, Shop
from app.schemas import LoginRequest, TokenResponse
from app.core.security import verify_password, create_token


router = APIRouter()


@router.post("/auth/login", response_model=TokenResponse)
async def admin_login(payload: LoginRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(AdminUser).where(AdminUser.email == payload.email))
    user = result.scalar_one_or_none()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_token({"sub": user.id, "role": "ADMIN"})
    return TokenResponse(access_token=token)


@router.post("/auth/vendor-login", response_model=TokenResponse)
async def vendor_login(payload: LoginRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Shop).where(Shop.email == payload.email))
    shop = result.scalar_one_or_none()
    if not shop or not verify_password(payload.password, shop.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_token({"sub": shop.id, "role": "SHOP"})
    return TokenResponse(access_token=token)
