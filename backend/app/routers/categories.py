from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.core.dependencies import get_current_admin
from app.models.user import User
from app.database import get_db
from app.models.category import Category
from app.schemas.category import CategoryCreate, CategoryRead


router = APIRouter(
    prefix="/categories",
    tags=["Categories"]
)


@router.get("", response_model=list[CategoryRead])
def get_categories(db: Session = Depends(get_db)):
    return db.scalars(
        select(Category).order_by(Category.id)
    ).all()


@router.post(
    "",
    response_model=CategoryRead,
    status_code=201
)
def create_category(
    data: CategoryCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    category = Category(**data.model_dump())

    db.add(category)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Категория с таким именем или slug уже существует"
        )

    db.refresh(category)
    return category
