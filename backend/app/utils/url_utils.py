"""Build canonical retailer product URLs for View Deal links."""
import re

AMAZON_DP_RE = re.compile(r"amazon\.in/(?:dp|gp/product)/([A-Z0-9]{10})")


def normalize_product_url(source: str, url: str, source_id: str | None = None) -> str:
    source_lower = (source or "").lower()

    if source_lower == "amazon":
        if source_id and len(source_id) == 10:
            return f"https://www.amazon.in/dp/{source_id}"
        if url:
            match = AMAZON_DP_RE.search(url)
            if match:
                return f"https://www.amazon.in/dp/{match.group(1)}"
            if url.startswith("/"):
                return f"https://www.amazon.in{url.split('?')[0]}"
            if url.startswith("http"):
                return url.split("?")[0] if "/dp/" in url or "/gp/product/" in url else url

    if source_lower == "flipkart":
        if url:
            if url.startswith("/"):
                return f"https://www.flipkart.com{url}"
            if url.startswith("http"):
                return url

    return url or ""
