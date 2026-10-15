from __future__ import annotations

from datetime import datetime

from sqlalchemy import (
    String, Text, ForeignKey, DateTime, func
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Product(Base):
    __tablename__ = "products"

    id: Mapped[int] = mapped_column(primary_key=True)

    name: Mapped[str] = mapped_column(
        String(200), index=True
    )

    description: Mapped[str | None] = mapped_column(
        Text, nullable=True
    )

    category_id: Mapped[int] = mapped_column(
        ForeignKey("categories.id")
    )

    brand_id: Mapped[int | None] = mapped_column(
        ForeignKey("brands.id"), nullable=True
    )

    image_url: Mapped[str | None] = mapped_column(
        String(500), nullable=True
    )

    source: Mapped[str | None] = mapped_column(
        String(100), nullable=True
    )

    external_id: Mapped[str | None] = mapped_column(
        String(255), nullable=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    category: Mapped["Category"] = relationship(
        back_populates="products"
    )

    brand: Mapped["Brand | None"] = relationship(
        back_populates="products"
    )

    ratings: Mapped[list["Rating"]] = relationship(
        back_populates="product",
        cascade="all, delete-orphan"
    )
