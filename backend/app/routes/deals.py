import logging
from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import Price, Product

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/deals")
async def get_deals(
    category: Optional[str] = None,
    limit: int = Query(20, le=100),
    offset: int = Query(0, ge=0),
    db: AsyncSession = Depends(get_db),
) -> dict:
    stmt = select(Product)
    if category:
        stmt = stmt.where(Product.normalized_category == category.lower())

    result = await db.execute(stmt)
    products = result.scalars().all()

    deals = []
    for product in products:
        stmt_prices = select(Price).where(Price.product_id == product.id, Price.is_active == 1)
        result_prices = await db.execute(stmt_prices)
        prices = result_prices.scalars().all()

        if len(prices) < 1:
            continue

        price_values = [p.price for p in prices]
        best_price = min(price_values)
        original_price = max(price_values)
        savings = original_price - best_price
        savings_percent = (savings / original_price * 100) if original_price > 0 else 0

        if savings_percent <= 0:
            continue

        best_source = min(prices, key=lambda p: p.price).source

        deals.append(
            {
                "product_id": str(product.id),
                "name": product.name,
                "category": product.category,
                "image_url": product.image_url,
                "original_price": original_price,
                "current_price": best_price,
                "savings_percent": round(savings_percent, 2),
                "savings_amount": round(savings, 2),
                "best_source": best_source,
            }
        )

    deals.sort(key=lambda d: d["savings_percent"], reverse=True)
    total = len(deals)
    paginated = deals[offset : offset + limit]

    return {
        "deals": paginated,
        "total": total,
        "limit": limit,
        "offset": offset,
    }
