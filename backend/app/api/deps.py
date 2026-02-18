from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.config import settings
from app.db import get_db
from app.models import AdminUser, Shop


security = HTTPBearer(auto_error=False)


def decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, settings.jwt_secret, algorithms=[settings.jwt_algo])
    except JWTError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token") from exc


async def get_admin_user(token: str, db: AsyncSession) -> AdminUser:
    payload = decode_token(token)
    if payload.get("role") != "ADMIN":
        raise HTTPException(status_code=403, detail="Forbidden")
    result = await db.execute(select(AdminUser).where(AdminUser.id == payload.get("sub")))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=401, detail="Invalid user")
    return user


async def get_shop_user(token: str, db: AsyncSession) -> Shop:
    payload = decode_token(token)
    if payload.get("role") != "SHOP":
        raise HTTPException(status_code=403, detail="Forbidden")
    result = await db.execute(select(Shop).where(Shop.id == payload.get("sub")))
    shop = result.scalar_one_or_none()
    if not shop:
        raise HTTPException(status_code=401, detail="Invalid shop")
    return shop


async def admin_dep(
    creds: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db),
):
    if not creds or not creds.credentials:
        raise HTTPException(status_code=401, detail="Missing token")
    return await get_admin_user(creds.credentials, db)


async def shop_dep(
    creds: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db),
):
    if not creds or not creds.credentials:
        raise HTTPException(status_code=401, detail="Missing token")
    return await get_shop_user(creds.credentials, db)
