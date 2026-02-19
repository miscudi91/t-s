from rest_framework import serializers

from .models import Category, Product, Offer, PendingProduct


class CategorySerializer(serializers.ModelSerializer):
    parent_id = serializers.IntegerField(source="parent_id", read_only=True)
    class Meta:
        model = Category
        fields = ["id", "parent_id", "name", "slug"]


class ProductSerializer(serializers.ModelSerializer):
    category_id = serializers.IntegerField(source="category_id", read_only=True)
    class Meta:
        model = Product
        fields = ["id", "title", "brand", "model", "category_id", "specs", "created_at"]


class ProductListSerializer(serializers.ModelSerializer):
    min_price = serializers.FloatField(required=False)
    offers_count = serializers.IntegerField(required=False)
    category_id = serializers.IntegerField(source="category_id", read_only=True)

    class Meta:
        model = Product
        fields = ["id", "title", "brand", "model", "category_id", "specs", "created_at", "min_price", "offers_count"]


class OfferSerializer(serializers.ModelSerializer):
    shop_name = serializers.CharField(read_only=True)
    product_id = serializers.IntegerField(source="product_id", read_only=True)
    shop_id = serializers.IntegerField(source="shop_id", read_only=True)

    class Meta:
        model = Offer
        fields = ["id", "product_id", "shop_id", "price", "in_stock", "url", "updated_at", "shop_name"]


class PendingSerializer(serializers.ModelSerializer):
    class Meta:
        model = PendingProduct
        fields = ["id", "title", "brand", "model", "shop", "status", "raw_data"]
