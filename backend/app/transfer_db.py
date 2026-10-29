"""Portable, versioned export/import for moving the current database into Docker."""
import argparse
import json
from datetime import datetime, timezone
from pathlib import Path

from sqlalchemy import DateTime, func, select, text

from app.database import Base, engine
import app.models  # register tables

TABLES = list(Base.metadata.sorted_tables)


def export_database(db_engine, output):
    payload = {'version': 1, 'exported_at': datetime.now(timezone.utc).isoformat(), 'tables': {}}
    with db_engine.connect() as connection:
        if db_engine.dialect.name == 'postgresql':
            connection = connection.execution_options(isolation_level='REPEATABLE READ')
        with connection.begin():
            for table in TABLES:
                payload['tables'][table.name] = [dict(row) for row in connection.execute(select(table).order_by(table.c.id)).mappings()]
    output = Path(output)
    output.parent.mkdir(parents=True, exist_ok=True)
    # Exclusive creation: never silently overwrite a previous backup.
    with output.open('x', encoding='utf-8') as file:
        json.dump(payload, file, ensure_ascii=False, default=lambda value: value.isoformat(), indent=2)
    return {name: len(rows) for name, rows in payload['tables'].items()}


def import_database(db_engine, source, skip_nonempty=False):
    payload = json.loads(Path(source).read_text(encoding='utf-8'))
    expected = {table.name for table in TABLES}
    if payload.get('version') != 1 or set(payload.get('tables', {})) != expected:
        raise ValueError('Unsupported backup format or table list')
    Base.metadata.create_all(db_engine)
    with db_engine.begin() as connection:
        if db_engine.dialect.name == 'postgresql':
            connection.execute(text('LOCK TABLE ' + ', '.join('"' + table.name + '"' for table in TABLES) + ' IN ACCESS EXCLUSIVE MODE'))
        if any(connection.scalar(select(func.count()).select_from(table)) for table in TABLES):
            if skip_nonempty:
                return None
            raise ValueError('Import requires an empty destination database; existing data was not changed')
        for table in TABLES:
            rows = payload['tables'][table.name]
            converted = []
            for row in rows:
                if set(row) != set(table.c.keys()):
                    raise ValueError(f'Unexpected columns in {table.name}')
                converted.append({column.name: datetime.fromisoformat(row[column.name])
                                  if isinstance(column.type, DateTime) and row[column.name] is not None else row[column.name]
                                  for column in table.c})
            if converted:
                connection.execute(table.insert(), converted)
            if db_engine.dialect.name == 'postgresql':
                connection.execute(text(
                    f"SELECT setval(pg_get_serial_sequence('{table.name}', 'id'), "
                    f"COALESCE((SELECT MAX(id) FROM {table.name}), 1), "
                    f"EXISTS(SELECT 1 FROM {table.name}))"
                ))
    return {name: len(rows) for name, rows in payload['tables'].items()}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('operation', choices=['export', 'import'])
    parser.add_argument('path', type=Path)
    args = parser.parse_args()
    result = export_database(engine, args.path) if args.operation == 'export' else import_database(engine, args.path)
    print(json.dumps(result))
