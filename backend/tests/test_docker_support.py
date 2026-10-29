import json

import pytest
from redis import ConnectionError
from sqlalchemy import create_engine, func, select
from sqlalchemy.orm import Session

from app import catalog_cache
from app.database import Base
from app.models import Brand, Category, Product, Rating, User
from app.transfer_db import export_database, import_database


class FakeRedis:
    def __init__(self):
        self.values = {}

    def get(self, key):
        return self.values.get(key)

    def set(self, key, value, ex):
        assert ex > 0
        self.values[key] = value

    def incr(self, key):
        self.values[key] = str(int(self.values.get(key, '0')) + 1)


@pytest.fixture
def source():
    engine = create_engine('sqlite://')
    Base.metadata.create_all(engine)
    with Session(engine) as db:
        user = User(username='demo', email='demo@example.invalid', password_hash='preserve-hash', is_admin=True)
        category = Category(name='Сладости', slug='sweets')
        brand = Brand(name='Snickers')
        db.add_all([user, category, brand])
        db.flush()
        product = Product(name='Snickers белый', category_id=category.id, brand_id=brand.id, image_url='/media/products/test.jpg')
        db.add(product)
        db.flush()
        db.add(Rating(user_id=user.id, product_id=product.id, score=8, review='Мой отзыв'))
        db.commit()
    yield engine
    engine.dispose()


def test_transfer_preserves_data_and_refuses_overwrite(source, tmp_path):
    backup = tmp_path / 'data.json'
    counts = export_database(source, backup)
    target = create_engine('sqlite://')
    assert import_database(target, backup) == counts
    with Session(target) as db:
        assert db.get(Product, 1).name == 'Snickers белый'
        assert db.get(Product, 1).image_url == '/media/products/test.jpg'
        assert db.get(User, 1).is_admin
        assert db.get(User, 1).password_hash == 'preserve-hash'
        assert db.get(Rating, 1).review == 'Мой отзыв'
        assert db.get(Rating, 1).score == 8
        assert db.get(Rating, 1).updated_at is not None
    with pytest.raises(ValueError, match='empty destination'):
        import_database(target, backup)
    assert import_database(target, backup, skip_nonempty=True) is None
    with pytest.raises(FileExistsError):
        export_database(source, backup)
    target.dispose()


def test_transfer_is_atomic(source, tmp_path):
    backup = tmp_path / 'data.json'
    export_database(source, backup)
    data = json.loads(backup.read_text(encoding='utf-8'))
    del data['tables']['ratings'][0]['score']
    backup.write_text(json.dumps(data), encoding='utf-8')
    target = create_engine('sqlite://')
    with pytest.raises(ValueError, match='columns'):
        import_database(target, backup)
    with target.connect() as connection:
        assert connection.scalar(select(func.count()).select_from(User)) == 0
    target.dispose()


def test_cache_hit_and_commit_invalidation(source, monkeypatch):
    client = FakeRedis()
    monkeypatch.setattr(catalog_cache, 'get_cache', lambda: client)
    calls = []

    def load():
        calls.append(1)
        return [{'name': 'Product'}]

    assert catalog_cache.cached_catalog('list', load) == [{'name': 'Product'}]
    assert catalog_cache.cached_catalog('list', load) == [{'name': 'Product'}]
    assert len(calls) == 1
    with Session(source) as db:
        db.get(Product, 1).name = 'New name'
        db.commit()
    catalog_cache.cached_catalog('list', load)
    assert len(calls) == 2


def test_cache_outage_uses_database(monkeypatch):
    class Offline:
        def get(self, key):
            raise ConnectionError('offline')
    monkeypatch.setattr(catalog_cache, 'get_cache', lambda: Offline())
    assert catalog_cache.cached_catalog('list', lambda: [{'id': 1}]) == [{'id': 1}]


def test_rollback_does_not_invalidate(source, monkeypatch):
    client = FakeRedis()
    monkeypatch.setattr(catalog_cache, 'get_cache', lambda: client)
    with Session(source) as db:
        db.get(Product, 1).name = 'Unsaved name'
        db.flush()
        db.rollback()
        assert 'catalog_changed' not in db.info
    assert client.get(catalog_cache.GENERATION) is None
