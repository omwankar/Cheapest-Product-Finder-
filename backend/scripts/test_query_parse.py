"""Quick tests for search query parsing."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))

from app.utils.query_utils import is_likely_accessory, parse_search_query

assert parse_search_query("Laptop under 50,000").product_query.lower() == "laptop"
assert parse_search_query("Laptop under 50,000").max_price == 50000
assert parse_search_query("Laptop under ₹50,000").max_price == 50000
assert parse_search_query("Laptop under 50k").max_price == 50000

assert is_likely_accessory("Downtown Girl Laptop Stickers Pack", "laptop", 39)
assert is_likely_accessory("Jmax USB Type C Cable for LAPTOPS", "laptop", 49)
assert is_likely_accessory("QTH Dynamic Design Laptop Sticker", "laptop", 46)
assert not is_likely_accessory(
    "Dell 15, 13th Gen Intel Core i5-1334U (16GB DDR4, 512GB SSD)", "laptop", 59990
)

print("All query parsing tests passed!")
