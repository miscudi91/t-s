from django.core.management.base import BaseCommand

from apps.catalog.catalog_data import CATEGORIES
from apps.catalog.models import Category


class Command(BaseCommand):
    help = "Seed categories from catalog_data"

    def handle(self, *args, **options):
        slug_map = {c.slug: c for c in Category.objects.all()}
        for item in CATEGORIES:
            parent = Category.objects.filter(slug=item["parent"]).first() if item["parent"] else None
            if item["slug"] in slug_map:
                cat = slug_map[item["slug"]]
                cat.name = item["name"]
                cat.parent = parent
                cat.save(update_fields=["name", "parent"])
            else:
                Category.objects.create(name=item["name"], slug=item["slug"], parent=parent)
        self.stdout.write(self.style.SUCCESS("Categories seeded"))
