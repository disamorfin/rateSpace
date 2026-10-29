from sqlalchemy import func, or_, select

from app.database import Base, SessionLocal, engine
from app.models import Brand, Category, Product

CATEGORIES = (
    ("Сладости", "sweets"), ("Энергетики", "energy-drinks"),
    ("Напитки", "drinks"), ("Снеки", "snacks"), ("Другое", "other"),
)
PRODUCTS = (
    ("snickers-white", "Snickers белый", "Snickers", "sweets"),
    ("snickers-original", "Snickers", "Snickers", "sweets"),
    ("twix", "Twix", "Twix", "sweets"),
    ("bounty", "Bounty", "Bounty", "sweets"),
    ("mars", "Mars", "Mars", "sweets"),
    ("kitkat", "KitKat", "KitKat", "sweets"),
    ("burn-red", "Burn красный", "Burn", "energy-drinks"),
    ("red-bull-original", "Red Bull Original", "Red Bull", "energy-drinks"),
    ("coca-cola-original", "Coca-Cola Original", "Coca-Cola", "drinks"),
    ("pepsi", "Pepsi", "Pepsi", "drinks"),
)


def seed_catalog(db) -> int:
    categories = {}
    for name, slug in CATEGORIES:
        category = db.scalar(select(Category).where(or_(Category.slug == slug, Category.name == name)))
        if category is None:
            category = Category(name=name, slug=slug)
            db.add(category)
            db.flush()
        categories[slug] = category
    created = 0
    for key, name, brand_name, category_slug in PRODUCTS:
        existing = db.scalar(select(Product).where(
            Product.source == "ratespace-basic", Product.external_id == key
        ))
        if existing is not None:
            continue
        brand = db.scalar(select(Brand).where(func.lower(Brand.name) == brand_name.lower()))
        if brand is None:
            brand = Brand(name=brand_name)
            db.add(brand)
            db.flush()
        duplicate = db.scalar(select(Product).where(
            func.lower(Product.name) == name.lower(), Product.brand_id == brand.id
        ))
        if duplicate is not None:
            continue
        db.add(Product(
            name=name, brand_id=brand.id, category_id=categories[category_slug].id,
            source="ratespace-basic", external_id=key
        ))
        created += 1
    db.flush()
    return created


if __name__ == "__main__":
    Base.metadata.create_all(bind=engine)
    with SessionLocal.begin() as db:
        created = seed_catalog(db)
    print(f"Добавлено продуктов: {created}")
