from pydantic import BaseModel, ConfigDict, Field


class BrandCreate(BaseModel):
    name: str = Field(min_length=1, max_length=150)


class BrandRead(BrandCreate):
    id: int

    model_config = ConfigDict(from_attributes=True)
