from typing import NotRequired, TypedDict


class RawProduct(TypedDict):
    name: str
    price: float
    currency: str
    source: str
    product_url: str
    product_source_id: NotRequired[str | None]
    image_url: NotRequired[str | None]
    category: NotRequired[str | None]
    discount_percent: NotRequired[float]
    description: NotRequired[str | None]
