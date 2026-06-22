import json
import logging
from typing import Optional

import redis.asyncio as aioredis
from fastapi import APIRouter, Depends, Query
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import get_db
from app.ml.product_matcher import ProductMatcher
from app.models import Price, Product
from app.services.scraper_orchestrator import ScraperOrchestrator
from app.utils.query_utils import (
    extract_search_keywords,
    is_likely_accessory,
    parse_search_query,
    relevance_score,
    simplify_search_query,
)
from app.utils.url_utils import normalize_product_url

logger = logging.getLogger(__name__)
router = APIRouter()

matcher = ProductMatcher()
orchestrator = ScraperOrchestrator()

_redis_client: Optional[aioredis.Redis] = None
_redis_available: Optional[bool] = None


async def get_redis() -> Optional[aioredis.Redis]:
    global _redis_client, _redis_available
    if _redis_available is False:
        return None
    if _redis_client is None:
        try:
            _redis_client = aioredis.from_url(settings.REDIS_URL, decode_responses=True)
            await _redis_client.ping()
            _redis_available = True
        except Exception as exc:
            logger.warning("Redis unavailable, caching disabled: %s", exc)
            _redis_available = False
            _redis_client = None
            return None
    return _redis_client


def _product_search_filter(parsed) -> object:
    """Match products using the core product term, not price words."""
    simplified = matcher.normalize_text(parsed.product_query)
    keywords = extract_search_keywords(simplified)

    conditions = [Product.normalized_name.ilike(f"%{simplified}%")]
    for kw in keywords[:3]:
        if kw != simplified:
            conditions.append(Product.normalized_name.ilike(f"%{kw}%"))

    return or_(*conditions)


async def _build_search_results(
    products: list[Product],
    db: AsyncSession,
    parsed,
    sort_by: str,
    min_price: Optional[float],
    max_price: Optional[float],
    limit: int,
    offset: int,
) -> dict:
    unified_products = []
    normalized_product_query = matcher.normalize_text(parsed.product_query)

    for product in products:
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
                "source_id": p.product_source_id,
            }
            for p in prices
        ]

        best_price = min(p["price"] for p in prices_list)
        original_price = max(p["price"] for p in prices_list)

        if is_likely_accessory(product.name, parsed.product_query, best_price):
            continue

        savings = original_price - best_price
        savings_percent = (savings / original_price * 100) if original_price > 0 else 0
        tfidf_score = matcher.tfidf_match(product.normalized_name, normalized_product_query)
        ranking_score = relevance_score(product.name, parsed.product_query, tfidf_score, best_price)

        if ranking_score < 0:
            continue

        unified_products.append(
            {
                "product_id": str(product.id),
                "name": product.name,
                "category": product.category,
                "image_url": product.image_url,
                "best_price": best_price,
                "original_price": original_price,
                "savings_amount": savings,
                "savings_percent": round(savings_percent, 2),
                "best_source": min(prices_list, key=lambda x: x["price"])["source"],
                "all_prices": prices_list,
                "ranking_score": ranking_score,
            }
        )

    if sort_by == "price_asc":
        unified_products.sort(key=lambda x: x["best_price"])
    elif sort_by == "savings":
        unified_products.sort(key=lambda x: x["savings_percent"], reverse=True)
    else:
        unified_products.sort(key=lambda x: x["ranking_score"], reverse=True)

    if min_price is not None:
        unified_products = [p for p in unified_products if p["best_price"] >= min_price]
    if max_price is not None:
        unified_products = [p for p in unified_products if p["best_price"] <= max_price]

    total = len(unified_products)
    products_paginated = unified_products[offset : offset + limit]

    return {
        "results": products_paginated,
        "total_results": total,
        "limit": limit,
        "offset": offset,
    }


@router.get("/search")
async def search(
    q: str = Query(..., min_length=2, description="Search query"),
    category: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    sort_by: str = Query("best_match", pattern="^(best_match|price_asc|savings)$"),
    limit: int = Query(20, le=100),
    offset: int = Query(0, ge=0),
    fresh: bool = Query(False, description="Force re-scrape from retailers"),
    db: AsyncSession = Depends(get_db),
) -> dict:
    redis_client = await get_redis()
    # Cache version bump to avoid serving stale results after ranking/filter changes.
    cache_key = f"v2_search_{q}_{category}_{min_price}_{max_price}_{sort_by}_{limit}_{offset}"

    if not fresh and redis_client:
        cached = await redis_client.get(cache_key)
        if cached:
            logger.info("Cache hit for: %s", q)
            return json.loads(cached)

    normalized_query = matcher.normalize_text(q)
    parsed = parse_search_query(q)

    effective_min = min_price if min_price is not None else parsed.min_price
    effective_max = max_price if max_price is not None else parsed.max_price
    effective_category = category or parsed.category_hint

    scrape_info = None

    stmt = select(Product).where(_product_search_filter(parsed))
    if effective_category:
        stmt = stmt.where(Product.normalized_category == matcher.normalize_text(effective_category))

    result = await db.execute(stmt)
    products = result.scalars().all()

    scrape_cache_key = f"v2_scrape_{matcher.normalize_text(simplify_search_query(parsed.product_query))}"
    should_scrape = fresh or len(products) < 3

    if not fresh and not should_scrape and redis_client:
        existing_scrape = await redis_client.get(scrape_cache_key)
        if not existing_scrape:
            should_scrape = True

    if should_scrape:
        logger.info(
            "Scraping retailers for query: '%s' (parsed product: '%s', max_price: %s)",
            q,
            parsed.product_query,
            effective_max,
        )
        scrape_result = await orchestrator.scrape_and_ingest(
            parsed.product_query, db, category_hint=effective_category
        )
        scrape_info = {
            "total_scraped": scrape_result.total_scraped,
            "sources": scrape_result.sources,
            "errors": scrape_result.errors,
            "ingest": scrape_result.ingest_results,
        }
        if redis_client:
            await redis_client.setex(scrape_cache_key, settings.SCRAPE_CACHE_TTL_SECONDS, "1")

        result = await db.execute(stmt)
        products = result.scalars().all()

    search_data = await _build_search_results(
        products, db, parsed, sort_by, effective_min, effective_max, limit, offset
    )

    response = {
        "query": q,
        "parsed_query": parsed.product_query,
        "applied_filters": {
            "min_price": effective_min,
            "max_price": effective_max,
            "category": effective_category,
        },
        **search_data,
        "scrape_info": scrape_info,
    }

    if redis_client:
        await redis_client.setex(cache_key, settings.SEARCH_CACHE_TTL_SECONDS, json.dumps(response, default=str))
    return response
