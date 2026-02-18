import io
import csv
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.db import get_db
from app.models import Offer, Product
from app.schemas import VendorOfferCreate, VendorOfferUpdate
from app.api.deps import shop_dep
from app.services.offers import create_offer_or_pending


router = APIRouter()


@router.get("/vendor/offers")
async def vendor_offers(shop=Depends(shop_dep), db: AsyncSession = Depends(get_db)):
    stmt = (
        select(Offer, Product.title.label("product_title"))
        .join(Product, Product.id == Offer.product_id)
        .where(Offer.shop_id == shop.id)
        .order_by(Offer.updated_at.desc())
    )
    result = await db.execute(stmt)
    offers = []
    for offer, title in result.all():
        offers.append(
            {
                "id": offer.id,
                "product_id": offer.product_id,
                "title": title,
                "price": float(offer.price),
                "in_stock": offer.in_stock,
                "url": offer.url,
                "updated_at": offer.updated_at,
            }
        )
    return {"offers": offers}


@router.post("/vendor/offer")
async def create_offer(payload: VendorOfferCreate, shop=Depends(shop_dep), db: AsyncSession = Depends(get_db)):
    if payload.product_id:
        offer = Offer(
            product_id=payload.product_id,
            shop_id=shop.id,
            price=payload.price,
            url=payload.url,
            in_stock=payload.in_stock,
        )
        db.add(offer)
        await db.commit()
        await db.refresh(offer)
        return {"offer": offer, "pending": None}
    return await create_offer_or_pending(db, shop.id, payload.title, payload.price, payload.url, payload.in_stock)


@router.put("/vendor/offer/{offer_id}")
async def update_offer(offer_id: int, payload: VendorOfferUpdate, shop=Depends(shop_dep), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Offer).where(Offer.id == offer_id, Offer.shop_id == shop.id))
    offer = result.scalar_one_or_none()
    if not offer:
        raise HTTPException(status_code=404, detail="Offer not found")
    if payload.price is not None:
        offer.price = payload.price
    if payload.url is not None:
        offer.url = payload.url
    if payload.in_stock is not None:
        offer.in_stock = payload.in_stock
    await db.commit()
    await db.refresh(offer)
    return {"offer": offer}


@router.post("/vendor/csv-import")
async def csv_import(file: UploadFile = File(...), shop=Depends(shop_dep), db: AsyncSession = Depends(get_db)):
    data = await file.read()
    reader = csv.DictReader(io.StringIO(data.decode("utf-8")))
    created = 0
    pending = 0
    for row in reader:
        title = row.get("title") or row.get("name") or ""
        price = float(row.get("price") or 0)
        url = row.get("url")
        in_stock = str(row.get("in_stock", "true")).lower() in ["1", "true", "yes", "y"]
        result = await create_offer_or_pending(db, shop.id, title, price, url, in_stock)
        if result["offer"]:
            created += 1
        else:
            pending += 1
    return {"created": created, "pending": pending}
