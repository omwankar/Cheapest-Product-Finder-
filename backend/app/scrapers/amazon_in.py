import logging

from app.scrapers.base import ScraperBase
from app.scrapers.types import RawProduct

logger = logging.getLogger(__name__)


class AmazonInScraper(ScraperBase):
    source_name = "amazon"
    search_url_template = "https://www.amazon.in/s?k={query}"

    @staticmethod
    def _build_amazon_url(href: str | None, asin: str) -> str:
        if asin and len(asin) == 10:
            return f"https://www.amazon.in/dp/{asin}"
        if href:
            if href.startswith("/"):
                return f"https://www.amazon.in{href.split('?')[0]}"
            if href.startswith("http"):
                return href.split("?")[0]
        return f"https://www.amazon.in/dp/{asin}" if asin else ""

    def _parse_products(self, page) -> list[RawProduct]:
        products: list[RawProduct] = []

        selectors = [
            'div[data-component-type="s-search-result"]',
            "div.s-result-item[data-asin]",
        ]

        cards = []
        for selector in selectors:
            locator = page.locator(selector)
            count = locator.count()
            if count > 0:
                cards = locator.all()
                break

        if not cards:
            logger.warning("Amazon.in: no product cards found")
            return products

        for card in cards[:15]:
            try:
                asin = card.get_attribute("data-asin")
                if not asin:
                    continue

                title_el = card.locator("h2 a span, h2 span").first
                if title_el.count() == 0:
                    continue
                title = title_el.inner_text(timeout=2000)
                if not title:
                    continue

                price_text = ""
                for price_sel in [
                    "span.a-price-whole",
                    "span.a-offscreen",
                    ".a-price .a-offscreen",
                ]:
                    el = card.locator(price_sel).first
                    if el.count() > 0:
                        price_text = el.inner_text(timeout=1000)
                        if price_text:
                            break

                price = self._parse_price(price_text)
                if price <= 0:
                    continue

                link_el = card.locator("h2 a").first
                href = link_el.get_attribute("href") if link_el.count() > 0 else ""
                product_url = self._build_amazon_url(href, asin)

                img_el = card.locator("img.s-image").first
                image_url = img_el.get_attribute("src") if img_el.count() > 0 else None

                products.append(
                    RawProduct(
                        name=title.strip(),
                        price=price,
                        currency="INR",
                        source=self.source_name,
                        product_url=product_url,
                        product_source_id=asin,
                        image_url=image_url,
                        category="personal care",
                        discount_percent=0,
                    )
                )
            except Exception as exc:
                logger.debug("Amazon.in: failed to parse card: %s", exc)

        return products
