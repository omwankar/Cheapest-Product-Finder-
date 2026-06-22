import logging
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import Price, Product
from app.utils.url_utils import normalize_product_url

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/compare")
async def compare_products(
    product_ids: str = Query(..., description="Comma-separated product UUIDs"),
    db: AsyncSession = Depends(get_db),
) -> dict:
    ids = [pid.strip() for pid in product_ids.split(",") if pid.strip()]
    if len(ids) < 1:
        raise HTTPException(status_code=400, detail="At least one product_id required")

    products_data = []

    for pid in ids[:5]:
        try:
            uuid_id = UUID(pid)
        except ValueError:
            raise HTTPException(status_code=400, detail=f"Invalid product_id: {pid}")

        stmt = select(Product).where(Product.id == uuid_id)
        result = await db.execute(stmt)
        product = result.scalar_one_or_none()

        if not product:
            continue

        stmt_prices = select(Price).where(Price.product_id == product.id, Price.is_active == 1)
        result_prices = await db.execute(stmt_prices)
        prices = result_prices.scalars().all()

        if not prices:
            continue

        prices_list = [
            {
                "source": p.source,
                "price": p.price,
                "currency": p.currency,
                "url": normalize_product_url(p.source, p.product_url, p.product_source_id),
            }
            for p in prices
        ]

        best = min(prices_list, key=lambda x: x["price"])

        products_data.append(
            {
                "product_id": str(product.id),
                "name": product.name,
                "category": product.category,
                "image_url": product.image_url,
                "prices": prices_list,
                "best_price": best["price"],
                "best_source": best["source"],
            }
        )

    if not products_data:
        raise HTTPException(status_code=404, detail="No products found for given IDs")

    return {"products": products_data}
