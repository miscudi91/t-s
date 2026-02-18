from datetime import datetime
from pydantic import BaseModel


class CategoryBase(BaseModel):
    id: int
    parent_id: int | None
    name: str
    slug: str

    class Config:
        from_attributes = True


class ProductBase(BaseModel):
    id: int
    title: str
    brand: str | None
    model: str | None
    category_id: int
    specs: dict | None
    created_at: datetime

    class Config:
        from_attributes = True


class ProductListItem(ProductBase):
    min_price: float | None = None
    offers_count: int | None = None


class ProductListResponse(BaseModel):
    items: list[ProductListItem]
    total: int
    page: int
    per_page: int


class OfferBase(BaseModel):
    id: int
    product_id: int
    shop_id: int
    price: float
    in_stock: bool
    url: str | None
    updated_at: datetime

    class Config:
        from_attributes = True


class OfferPublic(BaseModel):
    id: int
    product_id: int
    shop_id: int
    price: float
    in_stock: bool
    url: str | None
    updated_at: datetime
    shop_name: str | None = None


class CompareResponse(BaseModel):
    products: list[ProductBase]
    offers: list[OfferBase]


class HomeCategory(BaseModel):
    id: int
    slug: str
    name: str
    count: int


class HomeProduct(BaseModel):
    id: int
    title: str
    brand: str | None
    model: str | None
    category_id: int
    specs: dict | None
    min_price: float | None = None
    offers_count: int | None = None


class HomeResponse(BaseModel):
    categories: list[HomeCategory]
    recommended: list[HomeProduct]
    top: list[HomeProduct]


class ShopBase(BaseModel):
    id: int
    name: str
    email: str
    status: str

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class LoginRequest(BaseModel):
    email: str
    password: str


class VendorOfferCreate(BaseModel):
    title: str
    price: float
    url: str | None = None
    in_stock: bool = True
    product_id: int | None = None


class VendorOfferUpdate(BaseModel):
    price: float | None = None
    url: str | None = None
    in_stock: bool | None = None


class AdminProductCreate(BaseModel):
    title: str
    brand: str | None = None
    model: str | None = None
    category_id: int
    specs: dict | None = None


class AdminProductUpdate(BaseModel):
    title: str | None = None
    brand: str | None = None
    model: str | None = None
    category_id: int | None = None
    specs: dict | None = None


class PendingApprove(BaseModel):
    category_id: int
    title: str | None = None
    brand: str | None = None
    model: str | None = None
    specs: dict | None = None
