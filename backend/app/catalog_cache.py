"""Optional shared catalog cache. Personal information is never cached here."""
import hashlib
import json
import logging
from functools import lru_cache

from redis import Redis, RedisError
from sqlalchemy import event
from sqlalchemy.orm import Session

from app.config import settings

logger = logging.getLogger(__name__)
GENERATION = 'ratespace:catalog:generation'


@lru_cache(maxsize=1)
def get_cache():
    if not settings.REDIS_URL:
        return None
    return Redis.from_url(settings.REDIS_URL, decode_responses=True,
                          socket_connect_timeout=.5, socket_timeout=.5)


def cached_catalog(key, load):
    client = get_cache()
    cache_key = None
    if client:
        try:
            generation = client.get(GENERATION) or '0'
            digest = hashlib.sha256(key.encode()).hexdigest()
            cache_key = f'ratespace:catalog:{generation}:{digest}'
            value = client.get(cache_key)
            if value is not None:
                return json.loads(value)
        except (RedisError, ValueError):
            cache_key = None
    result = load()
    if client and cache_key:
        try:
            client.set(cache_key, json.dumps(result, ensure_ascii=False), ex=settings.CACHE_TTL_SECONDS)
        except RedisError:
            logger.warning('Catalog cache write failed; serving PostgreSQL data')
    return result


@event.listens_for(Session, 'before_flush')
def catalog_changed(session, *_):
    from app.models import Brand, Category, Product
    if any(isinstance(row, (Brand, Category, Product)) for row in session.new | session.dirty | session.deleted):
        session.info['catalog_changed'] = True


@event.listens_for(Session, 'after_commit')
def invalidate_catalog(session):
    if not session.info.pop('catalog_changed', False):
        return
    client = get_cache()
    if client:
        try:
            client.incr(GENERATION)
        except RedisError:
            logger.warning('Catalog cache invalidation failed; entries expire within TTL')


@event.listens_for(Session, 'after_rollback')
def rollback_catalog(session):
    session.info.pop('catalog_changed', None)
