from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File
from app.config import settings
from app.product_images import MAX_UPLOAD_BYTES, save_product_image
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.core.dependencies import (
    get_current_user,
    get_current_admin
)
from app.models.user import User
from app.database import get_db
from app.models.brand import Brand
from app.models.category import Category
from app.models.product import Product
from app.catalog_cache import cached_catalog
from app.schemas.product import (
    ProductCreate,
    ProductUpdate,
    ProductRead
)


router = APIRouter(
    prefix="/products",
    tags=["Products"]
)


def validate_references(
    db: Session,
    category_id: int,
    brand_id: int | None
):
    if db.get(Category, category_id) is None:
        raise HTTPException(
            status_code=404,
            detail="Категория не найдена"
        )

    if brand_id is not None and db.get(Brand, brand_id) is None:
        raise HTTPException(
            status_code=404,
            detail="Бренд не найден"
        )


@router.get("", response_model=list[ProductRead])
def get_products(
    category_id: int | None = None,
    brand_id: int | None = None,
    search: str | None = None,
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db)
):
    query = select(Product)

    if category_id is not None:
        query = query.where(Product.category_id == category_id)

    if brand_id is not None:
        query = query.where(Product.brand_id == brand_id)

    if search:
        query = query.where(
            Product.name.ilike(f"%{search}%")
        )

    query = query.order_by(Product.id).offset(offset).limit(limit)

    key = repr(('products', category_id, brand_id, search, limit, offset))
    return cached_catalog(key, lambda: [ProductRead.model_validate(row).model_dump(mode='json') for row in db.scalars(query)])


@router.get("/{product_id}", response_model=ProductRead)
def get_product(
    product_id: int,
    db: Session = Depends(get_db)
):
    product = db.get(Product, product_id)

    if product is None:
        raise HTTPException(
            status_code=404,
            detail="Продукт не найден"
        )

    return product


@router.post(
    "",
    response_model=ProductRead,
    status_code=201
)
def create_product(
    data: ProductCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    validate_references(
        db, data.category_id, data.brand_id
    )

    product = Product(**data.model_dump())

    db.add(product)
    db.commit()
    db.refresh(product)

    return product


@router.patch("/{product_id}", response_model=ProductRead)
def update_product(
    product_id: int,
    data: ProductUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    product = db.get(Product, product_id)

    if product is None:
        raise HTTPException(
            status_code=404,
            detail="Продукт не найден"
        )

    changes = data.model_dump(exclude_unset=True)

    if "name" in changes and changes["name"] is None:
        raise HTTPException(422, "Название не может быть пустым")

    if "category_id" in changes and changes["category_id"] is None:
        raise HTTPException(422, "Категория обязательна")

    validate_references(
        db,
        changes.get("category_id", product.category_id),
        changes.get("brand_id", product.brand_id)
    )

    for field, value in changes.items():
        setattr(product, field, value)

    db.commit()
    db.refresh(product)

    return product


@router.post("/{product_id}/image", response_model=ProductRead)
def upload_product_image(
    product_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    product = db.get(Product, product_id)
    if product is None:
        raise HTTPException(404, "Продукт не найден")
    try:
        data = file.file.read(MAX_UPLOAD_BYTES + 1)
    finally:
        file.file.close()
    image_url = save_product_image(data, settings.UPLOAD_DIR / "products")
    product.image_url = image_url
    try:
        db.commit()
    except Exception:
        db.rollback()
        (settings.UPLOAD_DIR / image_url.removeprefix("/media/")).unlink(missing_ok=True)
        raise
    db.refresh(product)
    return product


@router.delete("/{product_id}", status_code=204)
def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):

    product = db.get(Product, product_id)

    if product is None:
        raise HTTPException(
            status_code=404,
            detail="Продукт не найден"
        )

    db.delete(product)
    db.commit()
