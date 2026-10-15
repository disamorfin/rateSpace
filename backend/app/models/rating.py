from __future__ import annotations

from datetime import datetime

from sqlalchemy import (
    Integer, Text, ForeignKey, DateTime,
    CheckConstraint, UniqueConstraint, func
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Rating(Base):
    __tablename__ = "ratings"

    __table_args__ = (
        CheckConstraint(
            "score >= 1 AND score <= 10",
            name="check_rating_score"
        ),
        UniqueConstraint(
            "user_id",
            "product_id",
            name="unique_user_product_rating"
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id")
    )

    product_id: Mapped[int] = mapped_column(
        ForeignKey("products.id")
    )

    score: Mapped[int] = mapped_column(Integer)

    review: Mapped[str | None] = mapped_column(
        Text, nullable=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )

    user: Mapped["User"] = relationship(
        back_populates="ratings"
    )

    product: Mapped["Product"] = relationship(
        back_populates="ratings"
    )
