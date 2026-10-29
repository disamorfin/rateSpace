from datetime import datetime

from pydantic import (
    BaseModel, ConfigDict, Field, field_validator
)


class ProductCreate(BaseModel):
    @field_validator("name", mode="before")
    @classmethod
    def trim_name(cls, value):
        return value.strip() if isinstance(value, str) else value

    name: str = Field(min_length=1, max_length=200)
    description: str | None = None
    category_id: int
    brand_id: int | None = None
    image_url: str | None = Field(
        default=None, max_length=500
    )
    source: str | None = Field(
        default=None, max_length=100
    )
    external_id: str | None = Field(
        default=None, max_length=255
    )


class ProductUpdate(BaseModel):
    @field_validator("name", mode="before")
    @classmethod
    def trim_name(cls, value):
        return value.strip() if isinstance(value, str) else value

    name: str | None = Field(
        default=None, min_length=1, max_length=200
    )
    description: str | None = None
    category_id: int | None = None
    brand_id: int | None = None
    image_url: str | None = Field(
        default=None, max_length=500
    )


class ProductRead(ProductCreate):
    id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
