from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.db import get_db
from app.models import Category, Product, Offer, Shop
from app.schemas import (
    CategoryBase,
    ProductBase,
    ProductListItem,
    ProductListResponse,
    CompareResponse,
    OfferPublic,
    HomeResponse,
    HomeCategory,
    HomeProduct,
)


router = APIRouter()


@router.get("/categories", response_model=list[CategoryBase])
async def list_categories(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Category).order_by(Category.id))
    return result.scalars().all()


@router.get("/home", response_model=HomeResponse)
async def home_snapshot(db: AsyncSession = Depends(get_db)):
    cat_stmt = (
        select(Category, func.count(Product.id).label("count"))
        .outerjoin(Product, Product.category_id == Category.id)
        .group_by(Category.id)
        .order_by(Category.id)
    )
    cat_result = await db.execute(cat_stmt)
    categories = [
        HomeCategory(id=cat.id, slug=cat.slug, name=cat.name, count=int(count or 0))
        for cat, count in cat_result.all()
    ]

    base_stmt = (
        select(
            Product,
            func.min(Offer.price).label("min_price"),
            func.count(Offer.id).label("offers_count"),
        )
        .outerjoin(Offer, Offer.product_id == Product.id)
        .group_by(Product.id)
    )
    rec_stmt = base_stmt.order_by(Product.created_at.desc()).limit(3)
    top_stmt = base_stmt.order_by(func.count(Offer.id).desc()).limit(6)

    rec_result = await db.execute(rec_stmt)
    top_result = await db.execute(top_stmt)

    def to_home_items(rows):
        items: list[HomeProduct] = []
        for product, min_price_val, offers_count in rows:
            items.append(
                HomeProduct(
                    id=product.id,
                    title=product.title,
                    brand=product.brand,
                    model=product.model,
                    category_id=product.category_id,
                    specs=product.specs,
                    min_price=float(min_price_val) if min_price_val is not None else None,
                    offers_count=offers_count,
                )
            )
        return items

    return HomeResponse(
        categories=categories,
        recommended=to_home_items(rec_result.all()),
        top=to_home_items(top_result.all()),
    )


@router.get("/products", response_model=list[ProductBase])
async def list_products(
    db: AsyncSession = Depends(get_db),
    category_id: int | None = None,
    q: str | None = None,
    limit: int = Query(24, le=100),
    offset: int = 0,
):
    stmt = select(Product)
    if category_id:
        stmt = stmt.where(Product.category_id == category_id)
    if q:
        like = f"%{q}%"
        stmt = stmt.where(Product.title.ilike(like))
    stmt = stmt.offset(offset).limit(limit)
    result = await db.execute(stmt)
    return result.scalars().all()


@router.get("/products/list", response_model=ProductListResponse)
async def list_products_with_offers(
    db: AsyncSession = Depends(get_db),
    category_id: int | None = None,
    q: str | None = None,
    brands: str | None = None,
    min_price: float | None = None,
    max_price: float | None = None,
    sort: str | None = None,
    page: int = Query(1, ge=1),
    per_page: int = Query(24, ge=1, le=100),
):
    stmt = (
        select(
            Product,
            func.min(Offer.price).label("min_price"),
            func.count(Offer.id).label("offers_count"),
        )
        .outerjoin(Offer, Offer.product_id == Product.id)
        .group_by(Product.id)
    )
    if category_id:
        stmt = stmt.where(Product.category_id == category_id)
    if q:
        like = f"%{q}%"
        stmt = stmt.where(Product.title.ilike(like))
    if brands:
        brand_list = [b.strip() for b in brands.split(",") if b.strip()]
        if brand_list:
            stmt = stmt.where(Product.brand.in_(brand_list))
    if min_price is not None:
        stmt = stmt.having(func.min(Offer.price) >= min_price)
    if max_price is not None:
        stmt = stmt.having(func.min(Offer.price) <= max_price)
    if sort == "price_asc":
        stmt = stmt.order_by(func.min(Offer.price).asc().nulls_last())
    elif sort == "price_desc":
        stmt = stmt.order_by(func.min(Offer.price).desc().nulls_last())
    elif sort == "offers_desc":
        stmt = stmt.order_by(func.count(Offer.id).desc())
    else:
        stmt = stmt.order_by(Product.id.desc())

    count_stmt = select(func.count()).select_from(stmt.subquery())
    total = (await db.execute(count_stmt)).scalar_one()

    offset = (page - 1) * per_page
    stmt = stmt.offset(offset).limit(per_page)
    result = await db.execute(stmt)
    items = []
    for product, min_price_val, offers_count in result.all():
        items.append(
            ProductListItem(
                id=product.id,
                title=product.title,
                brand=product.brand,
                model=product.model,
                category_id=product.category_id,
                specs=product.specs,
                created_at=product.created_at,
                min_price=float(min_price_val) if min_price_val is not None else None,
                offers_count=offers_count,
            )
        )
    return ProductListResponse(items=items, total=total, page=page, per_page=per_page)


@router.get("/brands")
async def list_brands(db: AsyncSession = Depends(get_db), category_id: int | None = None):
    stmt = select(Product.brand).where(Product.brand.is_not(None))
    if category_id:
        stmt = stmt.where(Product.category_id == category_id)
    result = await db.execute(stmt)
    brands = sorted({row[0] for row in result.all() if row[0]})
    return {"brands": brands}


@router.get("/products/{product_id}", response_model=ProductBase)
async def product_detail(product_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Product).where(Product.id == product_id))
    return result.scalar_one()


@router.get("/products/{product_id}/offers", response_model=list[OfferPublic])
async def product_offers(product_id: int, db: AsyncSession = Depends(get_db)):
    stmt = (
        select(Offer, Shop.name.label("shop_name"))
        .join(Shop, Shop.id == Offer.shop_id)
        .where(Offer.product_id == product_id)
        .order_by(Offer.price.asc())
    )
    result = await db.execute(stmt)
    offers = []
    for offer, shop_name in result.all():
        item = OfferPublic(
            id=offer.id,
            product_id=offer.product_id,
            shop_id=offer.shop_id,
            price=float(offer.price),
            in_stock=offer.in_stock,
            url=offer.url,
            updated_at=offer.updated_at,
            shop_name=shop_name,
        )
        offers.append(item)
    return offers


@router.get("/compare", response_model=CompareResponse)
async def compare_products(ids: str | None = None, id: str | None = None, db: AsyncSession = Depends(get_db)):
    raw_ids = ids or id or ""
    id_list = [int(x) for x in raw_ids.split(",") if x.isdigit()]
    result = await db.execute(select(Product).where(Product.id.in_(id_list)))
    products = result.scalars().all()
    offers_result = await db.execute(
        select(Offer).where(Offer.product_id.in_(id_list)).order_by(Offer.price.asc())
    )
    offers = offers_result.scalars().all()
    return {"products": products, "offers": offers}
