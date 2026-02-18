from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete, update

from app.db import get_db
from app.models import Product, PendingProduct
from app.schemas import AdminProductCreate, AdminProductUpdate, PendingApprove
from app.models import Offer
from app.api.deps import admin_dep


router = APIRouter()


@router.get("/admin/pending")
async def pending_products(admin=Depends(admin_dep), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(PendingProduct).where(PendingProduct.status == "pending"))
    return {"pending": result.scalars().all()}


@router.post("/admin/pending/{pending_id}/approve")
async def approve_pending(
    pending_id: int,
    payload: PendingApprove,
    admin=Depends(admin_dep),
    db: AsyncSession = Depends(get_db),
):
    pending = await db.get(PendingProduct, pending_id)
    if not pending or pending.status != "pending":
        raise HTTPException(status_code=404, detail="Pending not found")
    product = Product(
        title=payload.title or pending.title,
        brand=payload.brand or pending.brand,
        model=payload.model or pending.model,
        category_id=payload.category_id,
        specs=payload.specs or {},
    )
    db.add(product)
    await db.commit()
    await db.refresh(product)

    raw = pending.raw_data or {}
    offer = Offer(
        product_id=product.id,
        shop_id=pending.shop_id,
        price=raw.get("price", 0),
        url=raw.get("url"),
        in_stock=raw.get("in_stock", True),
    )
    db.add(offer)
    pending.status = "approved"
    await db.commit()
    return {"product": product, "offer": offer}


@router.post("/admin/pending/{pending_id}/reject")
async def reject_pending(pending_id: int, admin=Depends(admin_dep), db: AsyncSession = Depends(get_db)):
    pending = await db.get(PendingProduct, pending_id)
    if not pending:
        raise HTTPException(status_code=404, detail="Pending not found")
    pending.status = "rejected"
    await db.commit()
    return {"status": "rejected"}


@router.post("/admin/product")
async def create_product(payload: AdminProductCreate, admin=Depends(admin_dep), db: AsyncSession = Depends(get_db)):
    product = Product(
        title=payload.title,
        brand=payload.brand,
        model=payload.model,
        category_id=payload.category_id,
        specs=payload.specs or {},
    )
    db.add(product)
    await db.commit()
    await db.refresh(product)
    return {"product": product}


@router.put("/admin/product/{product_id}")
async def update_product(product_id: int, payload: AdminProductUpdate, admin=Depends(admin_dep), db: AsyncSession = Depends(get_db)):
    product = await db.get(Product, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Not found")
    for key, value in payload.dict(exclude_unset=True).items():
        setattr(product, key, value)
    await db.commit()
    await db.refresh(product)
    return {"product": product}


@router.delete("/admin/product/{product_id}")
async def delete_product(product_id: int, admin=Depends(admin_dep), db: AsyncSession = Depends(get_db)):
    await db.execute(delete(Product).where(Product.id == product_id))
    await db.commit()
    return {"status": "ok"}


@router.post("/admin/merge-products")
async def merge_products(primary_id: int, duplicate_id: int, admin=Depends(admin_dep), db: AsyncSession = Depends(get_db)):
    primary = await db.get(Product, primary_id)
    duplicate = await db.get(Product, duplicate_id)
    if not primary or not duplicate:
        raise HTTPException(status_code=404, detail="Product not found")
    await db.execute(update(Offer).where(Offer.product_id == duplicate_id).values(product_id=primary_id))
    await db.execute(delete(Product).where(Product.id == duplicate_id))
    await db.commit()
    return {"status": "merged"}
