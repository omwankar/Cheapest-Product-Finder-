import asyncio
import logging
from typing import Dict, List, Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.ml.product_matcher import ProductMatcher
from app.models import Price, Product

logger = logging.getLogger(__name__)
matcher = ProductMatcher()


class ProductIngestor:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.matcher = matcher

    @staticmethod
    def normalize_product(product: dict) -> dict:
        return {
            "name": product.get("name", "").strip(),
            "normalized_name": matcher.normalize_text(product.get("name", "")),
            "category": product.get("category", "").lower() if product.get("category") else None,
            "normalized_category": matcher.normalize_text(product.get("category", ""))
            if product.get("category")
            else None,
            "description": product.get("description", ""),
            "image_url": product.get("image_url"),
        }

    async def ingest_product(self, raw_product: dict) -> Dict:
        normalized = self.normalize_product(raw_product)

        stmt = select(Product).where(
            Product.normalized_name.ilike(f"%{normalized['normalized_name']}%")
        )
        result = await self.db.execute(stmt)
        existing_products = result.scalars().all()

        best_match: Optional[Product] = None
        if existing_products:
            existing_dicts = [
                {
                    "id": str(p.id),
                    "name": p.name,
                    "category": p.category,
                    "min_price": raw_product.get("price", 0),
                }
                for p in existing_products
            ]
            new_for_match = {
                "name": normalized["name"],
                "category": normalized.get("category"),
                "min_price": raw_product.get("price", 0),
            }
            matches = self.matcher.find_duplicates(new_for_match, existing_dicts)
            if matches:
                matched_id = matches[0][0]["id"]
                best_match = next((p for p in existing_products if str(p.id) == matched_id), None)

        price_data = {
            "source": raw_product.get("source", "unknown"),
            "price": raw_product.get("price", 0),
            "currency": raw_product.get("currency", "INR"),
            "discount_percent": raw_product.get("discount_percent", 0),
            "product_url": raw_product.get("product_url", ""),
            "product_source_id": raw_product.get("product_source_id"),
        }

        if best_match:
            new_price = Price(**price_data, product_id=best_match.id)
            self.db.add(new_price)
            await self.db.commit()
            return {"status": "updated", "product_id": str(best_match.id), "is_duplicate": True}

        new_product = Product(**normalized)
        self.db.add(new_product)
        await self.db.flush()

        new_price = Price(**price_data, product_id=new_product.id)
        self.db.add(new_price)
        await self.db.commit()
        return {"status": "created", "product_id": str(new_product.id), "is_duplicate": False}

    async def ingest_batch(self, products: List[dict]) -> Dict:
        results = {
            "total": len(products),
            "created": 0,
            "updated": 0,
            "duplicates_found": 0,
            "errors": 0,
        }

        for product in products:
            try:
                resp = await self.ingest_product(product)
                if resp["is_duplicate"]:
                    results["updated"] += 1
                    results["duplicates_found"] += 1
                else:
                    results["created"] += 1
            except Exception as exc:
                results["errors"] += 1
                logger.error("Error ingesting product: %s", exc)

        logger.info("Batch ingestion: %s", results)
        return results
