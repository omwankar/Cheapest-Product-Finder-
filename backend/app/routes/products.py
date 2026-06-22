import logging
from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import Product
from app.schemas import IngestRequest
from app.services.product_ingestor import ProductIngestor

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/autocomplete")
async def autocomplete(
    q: str = Query(..., min_length=1),
    limit: int = Query(10, le=20),
    db: AsyncSession = Depends(get_db),
) -> dict:
    stmt = (
        select(Product)
        .where(Product.normalized_name.ilike(f"{q.lower()}%"))
        .limit(limit)
    )
    result = await db.execute(stmt)
    products = result.scalars().all()

    suggestions = [
        {
            "product_id": str(p.id),
            "name": p.name,
            "category": p.category,
        }
        for p in products
    ]

    return {"suggestions": suggestions}


@router.post("/ingest")
async def ingest_product(
    body: IngestRequest,
    db: AsyncSession = Depends(get_db),
) -> dict:
    ingestor = ProductIngestor(db)
    result = await ingestor.ingest_product(body.model_dump())
    return result
