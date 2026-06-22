import asyncio
import logging
import re
import time
from abc import ABC, abstractmethod

from playwright.sync_api import sync_playwright

from app.config import settings
from app.scrapers.types import RawProduct

logger = logging.getLogger(__name__)


class ScraperBase(ABC):
    source_name: str = "unknown"
    search_url_template: str = ""

    def __init__(self):
        self.rate_limit = settings.SCRAPER_RATE_LIMIT_SECONDS

    @abstractmethod
    def _parse_products(self, page) -> list[RawProduct]:
        pass

    def _parse_price(self, text: str) -> float:
        if not text:
            return 0.0
        cleaned = re.sub(r"[^\d.]", "", text.replace(",", ""))
        try:
            return float(cleaned)
        except ValueError:
            return 0.0

    def _search_sync(self, query: str, limit: int = 10) -> list[RawProduct]:
        """Sync Playwright scrape — runs in a thread pool (Windows + uvicorn safe)."""
        url = self.search_url_template.format(query=query.replace(" ", "+"))
        products: list[RawProduct] = []

        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            context = browser.new_context(
                user_agent=(
                    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
                    "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
                ),
                locale="en-IN",
            )
            page = context.new_page()

            try:
                page.goto(url, wait_until="domcontentloaded", timeout=30000)
                time.sleep(self.rate_limit)
                products = self._parse_products(page)[:limit]
            except Exception as exc:
                logger.error("%s scrape failed for query '%s': %s", self.source_name, query, exc)
            finally:
                browser.close()

        return [p for p in products if p.get("price", 0) > 0]

    async def search(self, query: str, limit: int = 10) -> list[RawProduct]:
        return await asyncio.to_thread(self._search_sync, query, limit)
