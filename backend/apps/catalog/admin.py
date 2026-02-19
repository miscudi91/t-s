from django.contrib import admin

from .models import Category, Product, Shop, Offer, PendingProduct


admin.site.register(Category)
admin.site.register(Product)
admin.site.register(Shop)
admin.site.register(Offer)
admin.site.register(PendingProduct)
