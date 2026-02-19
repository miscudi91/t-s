import json
from pathlib import Path

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

from apps.catalog.models import Shop, Product, Offer, Category
from apps.catalog.matching import match_product, detect_brand, extract_model, detect_category_slug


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


class Command(BaseCommand):
    help = "Import products from products_ezber.json"

    def handle(self, *args, **options):
        data = json.loads(Path("products_ezber.json").read_text(encoding="utf-8"))
        User = get_user_model()

        user, _ = User.objects.get_or_create(
            username="ezber@shop.local",
            defaults={"email": "ezber@shop.local"},
        )
        if not user.has_usable_password():
            user.set_password("shop123")
            user.save()

        shop, _ = Shop.objects.get_or_create(user=user, defaults={"name": "Ezber", "status": "active"})

        candidates = list(Product.objects.values("id", "title", "brand", "model"))

        for item in data:
            title = item.get("name") or "Без названия"
            price = parse_price(item.get("price", "0"))
            url = item.get("url")
            in_stock = True if item.get("stock_status") is None else bool(item.get("stock_status"))
            brand = detect_brand(title)
            model = extract_model(title)
            category_slug = detect_category_slug(title)
            category = Category.objects.filter(slug=category_slug).first()
            if not category:
                category = Category.objects.filter(slug="other").first()

            match = match_product(title, candidates)
            if match:
                product_id = match["id"]
            else:
                product = Product.objects.create(
                    title=title,
                    brand=brand,
                    model=model,
                    category=category,
                    specs={
                        "description": item.get("description"),
                        "images": normalize_images(item),
                        "vendor": item.get("site"),
                    },
                )
                product_id = product.id
                candidates.append({"id": product.id, "title": product.title, "brand": product.brand, "model": product.model})

            Offer.objects.create(
                product_id=product_id,
                shop=shop,
                price=price,
                in_stock=in_stock,
                url=url,
            )

        self.stdout.write(self.style.SUCCESS("Import completed"))
