import asyncio
import logging
from dataclasses import dataclass, field

from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.scrapers.amazon_in import AmazonInScraper
from app.scrapers.flipkart import FlipkartScraper
from app.scrapers.types import RawProduct
from app.services.product_ingestor import ProductIngestor
from app.utils.query_utils import is_likely_accessory, simplify_search_query

logger = logging.getLogger(__name__)


@dataclass
class ScrapeResult:
    query: str
    total_scraped: int = 0
    ingest_results: dict = field(default_factory=dict)
    errors: dict = field(default_factory=dict)
    sources: dict = field(default_factory=dict)


class ScraperOrchestrator:
    def __init__(self):
        self.scrapers = []
        if settings.SCRAPER_AMAZON_ENABLED:
            self.scrapers.append(AmazonInScraper())
        if settings.SCRAPER_FLIPKART_ENABLED:
            self.scrapers.append(FlipkartScraper())

    async def _run_scraper(self, scraper, query: str) -> tuple[str, list[RawProduct], str | None]:
        source_name = scraper.source_name
        try:
            products = await asyncio.wait_for(
                scraper.search(query),
                timeout=settings.SCRAPER_TIMEOUT_SECONDS,
            )
            return source_name, products, None
        except asyncio.TimeoutError:
            return source_name, [], f"{source_name} timed out after {settings.SCRAPER_TIMEOUT_SECONDS}s"
        except Exception as exc:
            logger.exception("Scraper %s failed", source_name)
            return source_name, [], str(exc)

    async def scrape(self, query: str) -> tuple[list[RawProduct], dict]:
        if not self.scrapers:
            return [], {"message": "No scrapers enabled"}

        tasks = [self._run_scraper(scraper, query) for scraper in self.scrapers]
        results = await asyncio.gather(*tasks)

        all_products: list[RawProduct] = []
        errors: dict = {}
        sources: dict = {}

        for source_name, products, error in results:
            sources[source_name] = len(products)
            all_products.extend(products)
            if error:
                errors[source_name] = error

        return all_products, {"errors": errors, "sources": sources}

    async def scrape_and_ingest(
        self,
        query: str,
        db: AsyncSession,
        category_hint: str | None = None,
    ) -> ScrapeResult:
        scrape_query = simplify_search_query(query)
        logger.info("Scrape query simplified: '%s' -> '%s'", query[:80], scrape_query)
        products, scrape_meta = await self.scrape(scrape_query)

        filtered: list[RawProduct] = []
        for p in products:
            if is_likely_accessory(p["name"], scrape_query, p.get("price", 0)):
                logger.debug("Skipping accessory: %s", p["name"][:60])
                continue
            if category_hint:
                p = {**p, "category": category_hint}
            filtered.append(p)

        ingestor = ProductIngestor(db)
        ingest_results = await ingestor.ingest_batch(filtered) if filtered else {
            "total": 0,
            "created": 0,
            "updated": 0,
            "duplicates_found": 0,
            "errors": 0,
        }

        return ScrapeResult(
            query=query,
            total_scraped=len(filtered),
            ingest_results=ingest_results,
            errors=scrape_meta.get("errors", {}),
            sources=scrape_meta.get("sources", {}),
        )
