#!/usr/bin/env python3
"""Smoke test for Cheapest Product Finder API."""
import asyncio
import os
import sys
from pathlib import Path

# Disable live scrapers for fast offline smoke test
os.environ["SCRAPER_AMAZON_ENABLED"] = "false"
os.environ["SCRAPER_FLIPKART_ENABLED"] = "false"
os.environ["DATABASE_URL"] = "sqlite+aiosqlite:///./smoke_test.db"

sys.path.insert(0, str(Path(__file__).parent.parent))

from httpx import ASGITransport, AsyncClient

from app.database import init_db
from app.main import app
from app.services.product_ingestor import ProductIngestor
from app.database import async_session


async def seed_sample_products():
    async with async_session() as db:
        ingestor = ProductIngestor(db)
        samples = [
            {
                "name": "Apple iPhone 15 128GB Blue",
                "price": 69999,
                "source": "amazon",
                "product_url": "https://www.amazon.in/dp/B0CHX1W1XY",
                "category": "electronics",
            },
            {
                "name": "Apple iPhone 15 128 GB Blue",
                "price": 68999,
                "source": "flipkart",
                "product_url": "https://www.flipkart.com/iphone-15",
                "category": "electronics",
            },
            {
                "name": "Samsung Galaxy S24 Ultra 256GB",
                "price": 124999,
                "source": "amazon",
                "product_url": "https://www.amazon.in/dp/B0CS5XW6TN",
                "category": "electronics",
            },
        ]
        await ingestor.ingest_batch(samples)


async def main():
    await init_db()
    print("DB initialized")

    await seed_sample_products()
    print("Sample products seeded")

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        health = await client.get("/health")
        assert health.status_code == 200, health.text
        print(f"Health: {health.json()}")

        search = await client.get("/api/search", params={"q": "iphone"})
        assert search.status_code == 200, search.text
        data = search.json()
        print(f"Search results: {data['total_results']} products for '{data['query']}'")

        deals = await client.get("/api/deals")
        assert deals.status_code == 200, deals.text
        print(f"Deals: {deals.json()['total']} deals")

        autocomplete = await client.get("/api/autocomplete", params={"q": "iph"})
        assert autocomplete.status_code == 200, autocomplete.text
        print(f"Autocomplete: {len(autocomplete.json()['suggestions'])} suggestions")

    print("All smoke tests passed!")


if __name__ == "__main__":
    asyncio.run(main())
