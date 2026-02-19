from django.urls import path

from . import views


urlpatterns = [
    path("auth/login", views.admin_login),
    path("auth/vendor-login", views.vendor_login),

    path("categories", views.categories),
    path("brands", views.brands),
    path("home", views.home),
    path("search", views.search),
    path("products", views.products),
    path("products/list", views.products_list),
    path("products/<int:product_id>", views.product_detail),
    path("products/<int:product_id>/offers", views.product_offers),
    path("compare", views.compare),

    path("vendor/offers", views.vendor_offers),
    path("vendor/offer", views.vendor_offer_create),
    path("vendor/offer/<int:offer_id>", views.vendor_offer_update),
    path("vendor/csv-import", views.vendor_csv_import),

    path("admin/pending", views.admin_pending),
    path("admin/pending/<int:pending_id>/approve", views.admin_pending_approve),
    path("admin/pending/<int:pending_id>/reject", views.admin_pending_reject),
    path("admin/merge-products", views.admin_merge_products),
]
