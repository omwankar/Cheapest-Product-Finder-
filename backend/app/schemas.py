from typing import Optional

from pydantic import BaseModel, Field


class PriceInfo(BaseModel):
    source: str
    price: float
    currency: str
    url: str


class ProductResult(BaseModel):
    product_id: str
    name: str
    category: Optional[str] = None
    image_url: Optional[str] = None
    best_price: float
    original_price: float
    savings_amount: float
    savings_percent: float
    best_source: str
    all_prices: list[PriceInfo]
    ranking_score: float


class SearchResponse(BaseModel):
    query: str
    results: list[ProductResult]
    total_results: int
    limit: int
    offset: int
    scrape_info: Optional[dict] = None


class DealResponse(BaseModel):
    product_id: str
    name: str
    category: Optional[str] = None
    image_url: Optional[str] = None
    original_price: float
    current_price: float
    savings_percent: float
    savings_amount: float
    best_source: str


class CompareProduct(BaseModel):
    product_id: str
    name: str
    category: Optional[str] = None
    image_url: Optional[str] = None
    prices: list[PriceInfo]
    best_price: float
    best_source: str


class CompareResponse(BaseModel):
    products: list[CompareProduct]


class IngestRequest(BaseModel):
    name: str
    price: float
    source: str
    product_url: str
    currency: str = "INR"
    category: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    discount_percent: float = 0
    product_source_id: Optional[str] = None


class AutocompleteItem(BaseModel):
    product_id: str
    name: str
    category: Optional[str] = None


class AutocompleteResponse(BaseModel):
    suggestions: list[AutocompleteItem]
