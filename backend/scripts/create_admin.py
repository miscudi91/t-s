import asyncio
from sqlalchemy import select

from app.db import SessionLocal
from app.models import AdminUser
from app.core.security import hash_password


async def main(email: str, password: str):
    async with SessionLocal() as session:
        result = await session.execute(select(AdminUser).where(AdminUser.email == email))
        if result.scalar_one_or_none():
            print("Admin already exists")
            return
        user = AdminUser(email=email, password_hash=hash_password(password))
        session.add(user)
        await session.commit()
        print("Admin created")


if __name__ == "__main__":
    import sys
    if len(sys.argv) < 3:
        print("Usage: python backend/scripts/create_admin.py email password")
        raise SystemExit(1)
    asyncio.run(main(sys.argv[1], sys.argv[2]))
