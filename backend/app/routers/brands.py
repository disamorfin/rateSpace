from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.core.dependencies import get_current_admin
from app.models.user import User
from app.database import get_db
from app.models.brand import Brand
from app.schemas.brand import BrandCreate, BrandRead
from app.catalog_cache import cached_catalog


router = APIRouter(
    prefix="/brands",
    tags=["Brands"]
)


@router.get("", response_model=list[BrandRead])
def get_brands(db: Session = Depends(get_db)):
    return cached_catalog('brands', lambda: [BrandRead.model_validate(row).model_dump(mode='json')
        for row in db.scalars(select(Brand).order_by(Brand.name))])


@router.post(
    "",
    response_model=BrandRead,
    status_code=201
)
def create_brand(
    data: BrandCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    brand = Brand(**data.model_dump())

    db.add(brand)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Такой бренд уже существует"
        )

    db.refresh(brand)
    return brand
