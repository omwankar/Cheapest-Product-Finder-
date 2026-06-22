import re
from dataclasses import dataclass

_STOP_WORDS = frozenset(
    {
        "the",
        "and",
        "for",
        "with",
        "from",
        "all",
        "skin",
        "types",
        "gently",
        "cleanses",
        "dirt",
        "oil",
        "under",
        "below",
        "above",
        "over",
        "less",
        "than",
        "more",
        "upto",
        "up",
        "to",
        "rs",
        "inr",
    }
)

# Accessory terms that should not appear when searching for these product types
_ACCESSORY_RULES: dict[str, dict] = {
    "laptop": {
        "accessory_terms": [
            "sticker",
            "skin",
            "decal",
            "cable",
            "charger",
            "adapter",
            "sleeve",
            "bag",
            "backpack",
            "stand",
            "hub",
            "dock",
            "cooling pad",
            "mouse pad",
            "keyboard cover",
            "screen guard",
            "protector",
            "hdmi",
            "type c to",
            "usb type",
            "carrying case",
            "lapdesk",
            "mount",
            "holder",
            "wrist rest",
        ],
        "primary_signals": [
            "notebook",
            "macbook",
            "chromebook",
            "thinkpad",
            "inspiron",
            "vivobook",
            "pavilion",
            "ideapad",
            "nitro",
            "legion",
            "zenbook",
            "victus",
            "rog ",
            "intel core",
            "ryzen",
            "celeron",
            "pentium",
            "gb ram",
            "gb ssd",
            "tb ssd",
            "windows 11",
            "windows 10",
            "15.6",
            "14 inch",
            "16 inch",
            "13 inch",
            "15 inch",
        ],
        "min_price": 8000,
        "category": "electronics",
    },
    "phone": {
        "accessory_terms": [
            "case",
            "cover",
            "screen guard",
            "tempered glass",
            "charger cable",
            "usb cable",
            "pop socket",
            "holder",
            "stand",
        ],
        "primary_signals": [
            "smartphone",
            "iphone",
            "galaxy",
            "pixel",
            "oneplus",
            "redmi",
            "realme",
            "gb ram",
            "5g",
            "android",
        ],
        "min_price": 3000,
        "category": "electronics",
    },
}

_PRICE_MAX_PATTERNS = [
    r"(?:under|below|upto|up\s+to|less\s+than|max(?:imum)?)\s*(?:₹|rs\.?|inr)?\s*([\d,]+(?:\.\d+)?\s*(?:k|lakh|lac)|[\d,]+)",
    r"(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d+)?\s*(?:k|lakh|lac)|[\d,]+)\s*(?:or\s+)?(?:under|below|max)",
]

_PRICE_MIN_PATTERNS = [
    r"(?:above|over|more\s+than|min(?:imum)?|from)\s*(?:₹|rs\.?|inr)?\s*([\d,]+(?:\.\d+)?\s*(?:k|lakh|lac)|[\d,]+)",
]


@dataclass
class ParsedSearchQuery:
    raw: str
    product_query: str
    min_price: float | None = None
    max_price: float | None = None
    category_hint: str | None = None


def _parse_amount(raw: str) -> float:
    text = raw.strip().lower().replace(",", "").replace("₹", "")
    if not text:
        return 0.0
    if re.search(r"lakh|lac", text):
        num = float(re.sub(r"[^\d.]", "", text) or "0")
        return num * 100_000
    if text.endswith("k"):
        return float(text[:-1] or "0") * 1000
    return float(re.sub(r"[^\d.]", "", text) or "0")


def _extract_price_bound(query: str, patterns: list[str]) -> tuple[str, float | None]:
    remaining = query
    found: float | None = None
    for pattern in patterns:
        match = re.search(pattern, remaining, re.IGNORECASE)
        if match:
            found = _parse_amount(match.group(1))
            remaining = (remaining[: match.start()] + remaining[match.end() :]).strip()
            break
    remaining = re.sub(r"\s+", " ", remaining).strip(" ,.-")
    return remaining, found


def parse_search_query(query: str) -> ParsedSearchQuery:
    """Parse natural language like 'laptop under 50k' into product + price filters."""
    text = query.strip()
    text, max_price = _extract_price_bound(text, _PRICE_MAX_PATTERNS)
    text, min_price = _extract_price_bound(text, _PRICE_MIN_PATTERNS)

    # Clean leftover price-ish tokens
    text = re.sub(
        r"(?:₹|rs\.?|inr)\s*[\d,]+k?",
        "",
        text,
        flags=re.IGNORECASE,
    )
    text = re.sub(r"\s+", " ", text).strip(" ,.-")

    product_query = text if text else query.strip()
    category_hint = None
    first_word = product_query.lower().split()[0] if product_query else ""
    if first_word in _ACCESSORY_RULES:
        category_hint = _ACCESSORY_RULES[first_word]["category"]
    elif first_word.rstrip("s") in _ACCESSORY_RULES:
        category_hint = _ACCESSORY_RULES[first_word.rstrip("s")]["category"]

    return ParsedSearchQuery(
        raw=query,
        product_query=product_query,
        min_price=min_price,
        max_price=max_price,
        category_hint=category_hint,
    )


def simplify_search_query(query: str, max_words: int = 6) -> str:
    """Shorten pasted product titles or parsed queries for retailer search."""
    parsed = parse_search_query(query)
    text = parsed.product_query
    if "|" in text:
        text = text.split("|", 1)[0].strip()
    words = text.split()
    return " ".join(words[:max_words])


def extract_search_keywords(normalized_query: str, max_keywords: int = 5) -> list[str]:
    words = re.findall(r"\w+", normalized_query.lower())
    keywords = [w for w in words if len(w) >= 3 and w not in _STOP_WORDS]
    return keywords[:max_keywords] if keywords else words[:max_keywords]


def _get_product_type(product_query: str) -> str | None:
    q = product_query.lower().strip()
    words = q.split()
    if not words:
        return None
    head = words[0].rstrip("s")
    if head in _ACCESSORY_RULES:
        return head
    if q in _ACCESSORY_RULES:
        return q
    return None


def is_likely_accessory(product_name: str, product_query: str, price: float) -> bool:
    """Return True if product is an accessory/mismatch for the search intent."""
    ptype = _get_product_type(product_query)
    if not ptype:
        return False

    rules = _ACCESSORY_RULES[ptype]
    name = product_name.lower()
    query_term = ptype

    has_accessory = any(term in name for term in rules["accessory_terms"])
    has_primary = any(sig in name for sig in rules["primary_signals"])
    # Title is mainly the product type word used for accessories ("laptop sticker")
    query_in_name = query_term in name

    if has_accessory and not has_primary:
        return True

    if query_in_name and has_accessory:
        return True

    min_price = rules.get("min_price", 0)
    if price < min_price and not has_primary:
        return True

    # Dell/HP laptop names without accessory terms but over context — keep
    return False


def relevance_score(product_name: str, product_query: str, tfidf_score: float, price: float) -> float:
    """Boost actual products, penalize weak matches."""
    if is_likely_accessory(product_name, product_query, price):
        return -1.0

    score = tfidf_score
    ptype = _get_product_type(product_query)
    if not ptype:
        return score

    rules = _ACCESSORY_RULES[ptype]
    name = product_name.lower()
    if any(sig in name for sig in rules["primary_signals"]):
        score += 0.35
    if ptype in name and not any(term in name for term in rules["accessory_terms"]):
        score += 0.15

    return score
