import asyncio
from sqlalchemy import select

from app.db import engine, Base, SessionLocal
from app.models import Category
from app.catalog import CATEGORIES


async def main():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with SessionLocal() as session:
        existing = await session.execute(select(Category))
        existing_map = {c.id: c for c in existing.scalars().all()}
        for cat in CATEGORIES:
            if cat["id"] in existing_map:
                item = existing_map[cat["id"]]
                item.name = cat["name"]
                item.slug = cat["slug"]
                item.parent_id = cat["parent_id"]
            else:
                session.add(Category(id=cat["id"], name=cat["name"], slug=cat["slug"], parent_id=cat["parent_id"]))
        await session.commit()


if __name__ == "__main__":
    asyncio.run(main())
