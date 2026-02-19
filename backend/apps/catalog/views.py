from django.contrib.auth import authenticate
from django.db.models import Count, Min
from django.http import JsonResponse
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

from .models import Category, Product, Offer, Shop, PendingProduct
from .serializers import CategorySerializer, ProductSerializer, ProductListSerializer, OfferSerializer, PendingSerializer
from .matching import detect_brand, extract_model, detect_category_slug, match_product, normalize_title
from .documents import ProductDocument


def _issue_token(user):
    refresh = RefreshToken.for_user(user)
    return {"access_token": str(refresh.access_token), "token_type": "bearer"}


@api_view(["POST"])
@permission_classes([AllowAny])
def admin_login(request):
    user = authenticate(username=request.data.get("email"), password=request.data.get("password"))
    if not user or not user.is_staff:
        return Response({"detail": "Invalid credentials"}, status=401)
    return Response(_issue_token(user))


@api_view(["POST"])
@permission_classes([AllowAny])
def vendor_login(request):
    user = authenticate(username=request.data.get("email"), password=request.data.get("password"))
    if not user or not hasattr(user, "shop"):
        return Response({"detail": "Invalid credentials"}, status=401)
    return Response(_issue_token(user))


@api_view(["GET"])
@permission_classes([AllowAny])
def categories(request):
    qs = Category.objects.all().order_by("id")
    return Response(CategorySerializer(qs, many=True).data)


@api_view(["GET"])
@permission_classes([AllowAny])
def brands(request):
    category_id = request.query_params.get("category_id")
    qs = Product.objects.exclude(brand__isnull=True).exclude(brand="")
    if category_id:
        qs = qs.filter(category_id=category_id)
    brands_list = sorted(set(qs.values_list("brand", flat=True)))
    return Response({"brands": brands_list})


@api_view(["GET"])
@permission_classes([AllowAny])
def products(request):
    category_id = request.query_params.get("category_id")
    q = request.query_params.get("q")
    limit = int(request.query_params.get("limit", 24))
    offset = int(request.query_params.get("offset", 0))
    qs = Product.objects.all()
    if category_id:
        qs = qs.filter(category_id=category_id)
    if q:
        qs = qs.filter(title__icontains=q)
    qs = qs.order_by("-id")[offset: offset + limit]
    return Response(ProductSerializer(qs, many=True).data)


@api_view(["GET"])
@permission_classes([AllowAny])
def products_list(request):
    category_id = request.query_params.get("category_id")
    q = request.query_params.get("q")
    brands_param = request.query_params.get("brands")
    min_price = request.query_params.get("min_price")
    max_price = request.query_params.get("max_price")
    sort = request.query_params.get("sort")
    page = int(request.query_params.get("page", 1))
    per_page = int(request.query_params.get("per_page", 24))

    qs = Product.objects.all().annotate(
        min_price=Min("offers__price"),
        offers_count=Count("offers"),
    )
    if category_id:
        qs = qs.filter(category_id=category_id)
    if q:
        qs = qs.filter(title__icontains=q)
    if brands_param:
        brands_list = [b.strip() for b in brands_param.split(",") if b.strip()]
        if brands_list:
            qs = qs.filter(brand__in=brands_list)
    if min_price is not None:
        qs = qs.filter(min_price__gte=min_price)
    if max_price is not None:
        qs = qs.filter(min_price__lte=max_price)

    if sort == "price_asc":
        qs = qs.order_by("min_price")
    elif sort == "price_desc":
        qs = qs.order_by("-min_price")
    elif sort == "offers_desc":
        qs = qs.order_by("-offers_count")
    else:
        qs = qs.order_by("-id")

    total = qs.count()
    offset = (page - 1) * per_page
    items = qs[offset: offset + per_page]
    return Response({
        "items": ProductListSerializer(items, many=True).data,
        "total": total,
        "page": page,
        "per_page": per_page,
    })


@api_view(["GET"])
@permission_classes([AllowAny])
def product_detail(request, product_id: int):
    product = Product.objects.get(id=product_id)
    return Response(ProductSerializer(product).data)


@api_view(["GET"])
@permission_classes([AllowAny])
def product_offers(request, product_id: int):
    qs = Offer.objects.filter(product_id=product_id).select_related("shop").order_by("price")
    data = OfferSerializer(qs, many=True).data
    for item, offer in zip(data, qs):
        item["shop_name"] = offer.shop.name
    return Response(data)


@api_view(["GET"])
@permission_classes([AllowAny])
def compare(request):
    raw = request.query_params.get("ids") or request.query_params.get("id") or ""
    ids = [int(x) for x in raw.split(",") if x.isdigit()]
    products_qs = Product.objects.filter(id__in=ids)
    offers_qs = Offer.objects.filter(product_id__in=ids).order_by("price")
    return Response({
        "products": ProductSerializer(products_qs, many=True).data,
        "offers": OfferSerializer(offers_qs, many=True).data,
    })


@api_view(["GET"])
@permission_classes([AllowAny])
def home(request):
    categories_qs = Category.objects.all().annotate(count=Count("products")).order_by("id")
    categories_data = [
        {"id": c.id, "slug": c.slug, "name": c.name, "count": c.count}
        for c in categories_qs
    ]
    base_qs = Product.objects.all().annotate(
        min_price=Min("offers__price"),
        offers_count=Count("offers"),
    )
    recommended = base_qs.order_by("-created_at")[:3]
    top = base_qs.order_by("-offers_count")[:6]
    return Response({
        "categories": categories_data,
        "recommended": ProductListSerializer(recommended, many=True).data,
        "top": ProductListSerializer(top, many=True).data,
    })


@api_view(["GET"])
@permission_classes([AllowAny])
def search(request):
    q = request.query_params.get("q", "").strip()
    page = int(request.query_params.get("page", 1))
    per_page = int(request.query_params.get("per_page", 24))
    if not q:
        return Response({"items": [], "total": 0, "page": page, "per_page": per_page})

    try:
        search_qs = ProductDocument.search().query("multi_match", query=q, fields=["title", "brand", "model"])
        total = search_qs.count()
        start = (page - 1) * per_page
        end = start + per_page
        hits = search_qs[start:end].execute()
        ids = [int(hit.meta.id) for hit in hits]
        products = Product.objects.filter(id__in=ids).annotate(
            min_price=Min("offers__price"),
            offers_count=Count("offers"),
        )
        products = sorted(products, key=lambda p: ids.index(p.id))
        return Response({
            "items": ProductListSerializer(products, many=True).data,
            "total": total,
            "page": page,
            "per_page": per_page,
        })
    except Exception:
        qs = Product.objects.filter(title__icontains=q).annotate(
            min_price=Min("offers__price"),
            offers_count=Count("offers"),
        )
        total = qs.count()
        offset = (page - 1) * per_page
        items = qs.order_by("-id")[offset: offset + per_page]
        return Response({
            "items": ProductListSerializer(items, many=True).data,
            "total": total,
            "page": page,
            "per_page": per_page,
        })


def _ensure_shop(user):
    if not hasattr(user, "shop"):
        return None
    return user.shop


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def vendor_offers(request):
    shop = _ensure_shop(request.user)
    if not shop:
        return Response({"detail": "Forbidden"}, status=403)
    qs = Offer.objects.filter(shop=shop).select_related("product").order_by("-updated_at")
    data = OfferSerializer(qs, many=True).data
    for item, offer in zip(data, qs):
        item["title"] = offer.product.title
    return Response({"offers": data})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def vendor_offer_create(request):
    shop = _ensure_shop(request.user)
    if not shop:
        return Response({"detail": "Forbidden"}, status=403)

    title = request.data.get("title") or ""
    product_id = request.data.get("product_id")
    price = request.data.get("price") or 0
    url = request.data.get("url")
    in_stock = bool(request.data.get("in_stock", True))

    if product_id:
        offer = Offer.objects.create(product_id=product_id, shop=shop, price=price, url=url, in_stock=in_stock)
        return Response({"offer": OfferSerializer(offer).data, "pending": None})

    # matching pipeline
    candidates = Product.objects.all().values("id", "title", "brand", "model")
    match = match_product(title, list(candidates))
    if match:
        offer = Offer.objects.create(product_id=match["id"], shop=shop, price=price, url=url, in_stock=in_stock)
        return Response({"offer": OfferSerializer(offer).data, "pending": None})

    pending = PendingProduct.objects.create(
        shop=shop,
        title=title,
        brand=detect_brand(title),
        model=extract_model(title),
        raw_data={"normalized": normalize_title(title), "price": price, "url": url, "in_stock": in_stock},
    )
    return Response({"offer": None, "pending": PendingSerializer(pending).data})


@api_view(["PUT"])
@permission_classes([IsAuthenticated])
def vendor_offer_update(request, offer_id: int):
    shop = _ensure_shop(request.user)
    if not shop:
        return Response({"detail": "Forbidden"}, status=403)
    offer = Offer.objects.filter(id=offer_id, shop=shop).first()
    if not offer:
        return Response({"detail": "Not found"}, status=404)
    if "price" in request.data:
        offer.price = request.data["price"]
    if "url" in request.data:
        offer.url = request.data["url"]
    if "in_stock" in request.data:
        offer.in_stock = bool(request.data["in_stock"])
    offer.save()
    return Response({"offer": OfferSerializer(offer).data})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def vendor_csv_import(request):
    shop = _ensure_shop(request.user)
    if not shop:
        return Response({"detail": "Forbidden"}, status=403)
    file = request.FILES.get("file")
    if not file:
        return Response({"detail": "File required"}, status=400)
    import csv
    data = file.read().decode("utf-8").splitlines()
    reader = csv.DictReader(data)
    created = 0
    pending = 0
    for row in reader:
        title = row.get("title") or row.get("name") or ""
        price = float(row.get("price") or 0)
        url = row.get("url")
        in_stock = str(row.get("in_stock", "true")).lower() in ["1", "true", "yes", "y"]
        candidates = Product.objects.all().values("id", "title", "brand", "model")
        match = match_product(title, list(candidates))
        if match:
            Offer.objects.create(product_id=match["id"], shop=shop, price=price, url=url, in_stock=in_stock)
            created += 1
        else:
            PendingProduct.objects.create(
                shop=shop,
                title=title,
                brand=detect_brand(title),
                model=extract_model(title),
                raw_data={"normalized": normalize_title(title), "price": price, "url": url, "in_stock": in_stock},
            )
            pending += 1
    return Response({"created": created, "pending": pending})


@api_view(["GET"])
@permission_classes([IsAdminUser])
def admin_pending(request):
    qs = PendingProduct.objects.filter(status="pending")
    return Response({"pending": PendingSerializer(qs, many=True).data})


@api_view(["POST"])
@permission_classes([IsAdminUser])
def admin_pending_approve(request, pending_id: int):
    pending = PendingProduct.objects.filter(id=pending_id, status="pending").first()
    if not pending:
        return Response({"detail": "Not found"}, status=404)

    category_id = request.data.get("category_id")
    product = Product.objects.create(
        title=request.data.get("title") or pending.title,
        brand=request.data.get("brand") or pending.brand,
        model=request.data.get("model") or pending.model,
        category_id=category_id,
        specs=request.data.get("specs") or {},
    )

    raw = pending.raw_data or {}
    offer = Offer.objects.create(
        product=product,
        shop=pending.shop,
        price=raw.get("price", 0),
        url=raw.get("url"),
        in_stock=raw.get("in_stock", True),
    )
    pending.status = "approved"
    pending.save(update_fields=["status"])
    return Response({"product": ProductSerializer(product).data, "offer": OfferSerializer(offer).data})


@api_view(["POST"])
@permission_classes([IsAdminUser])
def admin_pending_reject(request, pending_id: int):
    pending = PendingProduct.objects.filter(id=pending_id).first()
    if not pending:
        return Response({"detail": "Not found"}, status=404)
    pending.status = "rejected"
    pending.save(update_fields=["status"])
    return Response({"status": "rejected"})


@api_view(["POST"])
@permission_classes([IsAdminUser])
def admin_merge_products(request):
    primary_id = request.query_params.get("primary_id") or request.data.get("primary_id")
    duplicate_id = request.query_params.get("duplicate_id") or request.data.get("duplicate_id")
    if not primary_id or not duplicate_id:
        return Response({"detail": "primary_id and duplicate_id required"}, status=400)
    Offer.objects.filter(product_id=duplicate_id).update(product_id=primary_id)
    Product.objects.filter(id=duplicate_id).delete()
    return Response({"status": "merged"})
