from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.product import Product
from app.models.rating import Rating
from app.schemas.rating import (
    RatingCreate,
    RatingUpdate,
    RatingRead
)
from app.core.dependencies import get_current_user


router = APIRouter(tags=["Ratings"])


@router.get('/ratings/me', response_model=list[RatingRead])
def get_my_ratings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return db.scalars(select(Rating).where(Rating.user_id == current_user.id).order_by(Rating.updated_at.desc(), Rating.id.desc())).all()


@router.get(
    "/products/{product_id}/ratings",
    response_model=list[RatingRead]
)
def get_product_ratings(
    product_id: int,
    db: Session = Depends(get_db)
):
    if db.get(Product, product_id) is None:
        raise HTTPException(404, "Продукт не найден")

    query = (
        select(Rating)
        .where(Rating.product_id == product_id)
        .order_by(Rating.id.desc())
    )

    return db.scalars(query).all()


@router.post(
    "/ratings",
    response_model=RatingRead,
    status_code=201
)
def create_rating(
    data: RatingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if db.get(Product, data.product_id) is None:
        raise HTTPException(404, "Продукт не найден")

    rating = Rating(
        user_id=current_user.id,
        product_id=data.product_id,
        score=data.score,
        review=data.review
    )

    db.add(rating)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Вы уже оценили этот продукт"
        )

    db.refresh(rating)
    return rating


@router.patch(
    "/ratings/{rating_id}",
    response_model=RatingRead
)
def update_rating(
    rating_id: int,
    data: RatingUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    rating = db.get(Rating, rating_id)

    if rating is None:
        raise HTTPException(404, "Оценка не найдена")

    if rating.user_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Нельзя изменять чужую оценку"
        )

    changes = data.model_dump(exclude_unset=True)

    if "score" in changes and changes["score"] is None:
        raise HTTPException(
            status_code=422,
            detail="Оценка не может быть пустой"
        )

    for field, value in changes.items():
        setattr(rating, field, value)

    db.commit()
    db.refresh(rating)

    return rating


@router.delete("/ratings/{rating_id}", status_code=204)
def delete_rating(
    rating_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    rating = db.get(Rating, rating_id)

    if rating is None:
        raise HTTPException(404, "Оценка не найдена")

    if rating.user_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Нельзя удалять чужую оценку"
        )

    db.delete(rating)
    db.commit()
