from celery import shared_task


@shared_task
def parse_shop_offers(shop_id: int):
    # TODO: implement parser integration per shop
    return {"shop_id": shop_id, "status": "queued"}


@shared_task
def recalc_product_ratings():
    # TODO: implement rating aggregation
    return {"status": "queued"}
