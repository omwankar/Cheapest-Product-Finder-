import uuid
from datetime import datetime

from sqlalchemy import JSON, Column, DateTime, Float, ForeignKey, Index, Integer, String, Text, Uuid
from sqlalchemy.orm import declarative_base, relationship

Base = declarative_base()


class Product(Base):
    __tablename__ = "products"

    id = Column(Uuid, primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False, index=True)
    normalized_name = Column(String(255), nullable=False, index=True)
    category = Column(String(100), nullable=True)
    normalized_category = Column(String(100), nullable=True, index=True)
    description = Column(Text, nullable=True)
    image_url = Column(String(500), nullable=True)
    embedding = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    prices = relationship("Price", back_populates="product", cascade="all, delete-orphan")

    __table_args__ = (
        Index("idx_product_normalized_name", "normalized_name"),
        Index("idx_product_category", "category"),
    )


class Price(Base):
    __tablename__ = "prices"

    id = Column(Uuid, primary_key=True, default=uuid.uuid4)
    product_id = Column(Uuid, ForeignKey("products.id"), nullable=False, index=True)
    source = Column(String(50), nullable=False, index=True)
    price = Column(Float, nullable=False)
    currency = Column(String(10), default="INR")
    discount_percent = Column(Float, default=0)
    product_url = Column(String(500), nullable=False)
    product_source_id = Column(String(255), nullable=True)
    is_active = Column(Integer, default=1, index=True)
    last_updated = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    created_at = Column(DateTime, default=datetime.utcnow)

    product = relationship("Product", back_populates="prices")

    __table_args__ = (
        Index("idx_price_product_source", "product_id", "source"),
        Index("idx_price_source", "source"),
    )


class ProductMatch(Base):
    __tablename__ = "product_matches"

    id = Column(Uuid, primary_key=True, default=uuid.uuid4)
    original_product_id = Column(Uuid, ForeignKey("products.id"), nullable=False, index=True)
    matched_product_id = Column(Uuid, ForeignKey("products.id"), nullable=False, index=True)
    match_score = Column(Float, nullable=False)
    match_reason = Column(String(50), default="ml_based")
    created_at = Column(DateTime, default=datetime.utcnow)

    __table_args__ = (Index("idx_match_score", "match_score"),)


class Deal(Base):
    __tablename__ = "deals"

    id = Column(Uuid, primary_key=True, default=uuid.uuid4)
    product_id = Column(Uuid, ForeignKey("products.id"), nullable=False, index=True)
    original_price = Column(Float, nullable=False)
    current_price = Column(Float, nullable=False)
    savings_percent = Column(Float, nullable=False)
    savings_amount = Column(Float, nullable=False)
    best_source = Column(String(50), nullable=False)
    llm_summary = Column(Text, nullable=True)
    deal_score = Column(Float, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    expires_at = Column(DateTime, nullable=True)

    __table_args__ = (
        Index("idx_deal_score", "deal_score"),
        Index("idx_deal_created", "created_at"),
    )
