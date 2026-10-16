from datetime import datetime

from pydantic import (
    BaseModel, ConfigDict, Field
)


class RatingCreate(BaseModel):
    product_id: int
    score: int = Field(ge=1, le=10)
    review: str | None = None


class RatingUpdate(BaseModel):
    score: int | None = Field(
        default=None, ge=1, le=10
    )
    review: str | None = None


class RatingRead(BaseModel):
    id: int
    user_id: int
    product_id: int
    score: int
    review: str | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
