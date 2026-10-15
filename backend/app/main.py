from contextlib import asynccontextmanager

from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy import select, text
from sqlalchemy.orm import Session

from app.database import Base, engine, get_db
from app.models import User, Category, Brand, Product, Rating


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)

    print("База данных подключена, таблицы готовы")

    yield

    engine.dispose()


app = FastAPI(
    title="RateSpace API",
    description="API приложения для оценки продуктов",
    version="0.1.0",
    lifespan=lifespan
)


@app.get("/")
def index():
    return {
        "message": "RateSpace API работает!"
    }


@app.get("/health")
def health(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))

    return {
        "status": "ok",
        "database": "connected"
    }


@app.get("/categories")
def get_categories(db: Session = Depends(get_db)):
    categories = db.scalars(
        select(Category).order_by(Category.id)
    ).all()

    return [
        {
            "id": category.id,
            "name": category.name,
            "slug": category.slug
        }
        for category in categories
    ]


@app.get("/products")
def get_products(db: Session = Depends(get_db)):
    products = db.scalars(
        select(Product).order_by(Product.id)
    ).all()

    return [
        {
            "id": product.id,
            "name": product.name,
            "description": product.description,
            "category_id": product.category_id,
            "brand_id": product.brand_id,
            "image_url": product.image_url
        }
        for product in products
    ]


@app.get("/products/{product_id}")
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

    return {
        "id": product.id,
        "name": product.name,
        "description": product.description,
        "category_id": product.category_id,
        "brand_id": product.brand_id,
        "image_url": product.image_url
    }
