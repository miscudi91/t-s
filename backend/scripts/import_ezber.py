import asyncio
import json
from pathlib import Path
from sqlalchemy import select

from app.db import SessionLocal
from app.models import Shop, Product, Offer
from app.matching import match_product, detect_brand, extract_model, detect_category
from app.core.security import hash_password


def parse_price(value: str) -> float:
    if not value:
        return 0.0
    raw = value.replace(",", ".")
    digits = "".join(ch for ch in raw if ch.isdigit() or ch == ".")
    try:
        return float(digits)
    except ValueError:
        return 0.0


def normalize_images(item: dict) -> list[str]:
    image_urls = item.get("image_urls") or []
    if isinstance(image_urls, str):
        image_urls = [image_urls]
    if not image_urls and item.get("image_url"):
        image_urls = [item.get("image_url")]
    return image_urls


async def main():
    data = json.loads(Path("products_ezber.json").read_text(encoding="utf-8"))
    async with SessionLocal() as session:
        result = await session.execute(select(Shop).where(Shop.email == "ezber@shop.local"))
        shop = result.scalar_one_or_none()
        if not shop:
            shop = Shop(name="Ezber", email="ezber@shop.local", password_hash=hash_password("shop123"), status="active")
            session.add(shop)
            await session.commit()
            await session.refresh(shop)

        result = await session.execute(select(Product))
        products = result.scalars().all()
        candidates = [
            {"id": p.id, "title": p.title, "brand": p.brand, "model": p.model}
            for p in products
        ]

        for item in data:
            title = item.get("name") or "Без названия"
            price = parse_price(item.get("price", "0"))
            url = item.get("url")
            in_stock = True if item.get("stock_status") is None else bool(item.get("stock_status"))
            brand = detect_brand(title)
            model = extract_model(title)
            category_id = detect_category(title)
            match = match_product(title, candidates)
            image_urls = normalize_images(item)
            if match:
                product_id = match["id"]
            else:
                product = Product(
                    title=title,
                    brand=brand,
                    model=model,
                    category_id=category_id,
                    specs={
                        "description": item.get("description"),
                        "images": image_urls,
                        "vendor": item.get("site"),
                    },
                )
                session.add(product)
                await session.commit()
                await session.refresh(product)
                product_id = product.id
                candidates.append({"id": product.id, "title": product.title, "brand": product.brand, "model": product.model})

            offer = Offer(
                product_id=product_id,
                shop_id=shop.id,
                price=price,
                in_stock=in_stock,
                url=url,
            )
            session.add(offer)

        await session.commit()


if __name__ == "__main__":
    asyncio.run(main())
