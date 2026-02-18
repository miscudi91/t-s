from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models import Product, Offer, PendingProduct
from app.matching import match_product, detect_brand, extract_model, normalize_title


async def find_match(db: AsyncSession, title: str) -> Product | None:
    result = await db.execute(select(Product))
    products = result.scalars().all()
    candidates = [
        {"id": p.id, "title": p.title, "brand": p.brand, "model": p.model}
        for p in products
    ]
    matched = match_product(title, candidates)
    if not matched:
        return None
    product = await db.get(Product, matched["id"])
    return product


async def create_offer_or_pending(db: AsyncSession, shop_id: int, title: str, price: float, url: str | None, in_stock: bool):
    product = await find_match(db, title)
    if product:
        offer = Offer(
            product_id=product.id,
            shop_id=shop_id,
            price=price,
            url=url,
            in_stock=in_stock,
        )
        db.add(offer)
        await db.commit()
        await db.refresh(offer)
        return {"offer": offer, "pending": None}

    pending = PendingProduct(
        shop_id=shop_id,
        title=title,
        brand=detect_brand(title),
        model=extract_model(title),
        raw_data={"normalized": normalize_title(title), "price": price, "url": url, "in_stock": in_stock},
    )
    db.add(pending)
    await db.commit()
    await db.refresh(pending)
    return {"offer": None, "pending": pending}
