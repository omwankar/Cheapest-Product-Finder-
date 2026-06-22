import logging
import re

from app.scrapers.base import ScraperBase
from app.scrapers.types import RawProduct

logger = logging.getLogger(__name__)


class FlipkartScraper(ScraperBase):
    source_name = "flipkart"
    search_url_template = "https://www.flipkart.com/search?q={query}"

    def _parse_products(self, page) -> list[RawProduct]:
        products: list[RawProduct] = []

        try:
            close_btn = page.locator("button:has-text('✕')").first
            if close_btn.count() > 0:
                close_btn.click(timeout=2000)
        except Exception:
            pass

        selectors = [
            "div[data-id]",
            "div._1AtVbE div[class*='col']",
            "a[href*='/p/']",
        ]

        cards = []
        for selector in selectors:
            locator = page.locator(selector)
            count = locator.count()
            if count > 0:
                cards = locator.all()
                break

        if not cards:
            logger.warning("Flipkart: no product cards found")
            return products

        seen_urls: set[str] = set()

        for card in cards[:20]:
            try:
                title_el = card.locator("a[title], div[class*='_4rR01T'], div[class*='KzDlHZ']").first
                if title_el.count() == 0:
                    continue
                title = title_el.get_attribute("title") or title_el.inner_text(timeout=2000)
                if not title or len(title) < 3:
                    continue

                price_text = ""
                for price_sel in [
                    "div[class*='_30jeq3']",
                    "div[class*='_1_WHN1']",
                    "div[class*='Nx9bqj']",
                ]:
                    el = card.locator(price_sel).first
                    if el.count() > 0:
                        price_text = el.inner_text(timeout=1000)
                        if price_text:
                            break

                price = self._parse_price(price_text)
                if price <= 0:
                    continue

                link_el = card.locator("a[href*='/p/']").first
                href = ""
                if link_el.count() > 0:
                    href = link_el.get_attribute("href") or ""
                else:
                    parent_link = card.locator("xpath=ancestor::a[contains(@href,'/p/')]").first
                    if parent_link.count() > 0:
                        href = parent_link.get_attribute("href") or ""

                product_url = href if href.startswith("http") else f"https://www.flipkart.com{href}"
                if product_url in seen_urls:
                    continue
                seen_urls.add(product_url)

                product_id_match = re.search(r"pid=([^&]+)", product_url)
                product_source_id = product_id_match.group(1) if product_id_match else None

                img_el = card.locator("img").first
                image_url = img_el.get_attribute("src") if img_el.count() > 0 else None

                products.append(
                    RawProduct(
                        name=title.strip(),
                        price=price,
                        currency="INR",
                        source=self.source_name,
                        product_url=product_url,
                        product_source_id=product_source_id,
                        image_url=image_url,
                        category="personal care",
                        discount_percent=0,
                    )
                )
            except Exception as exc:
                logger.debug("Flipkart: failed to parse card: %s", exc)

        return products
