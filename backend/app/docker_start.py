"""Initialize persistent container settings/data, then run the API."""
import os
import secrets
from pathlib import Path


def main():
    uploads = Path(os.environ.get('UPLOAD_DIR', '/app/uploads'))
    uploads.mkdir(parents=True, exist_ok=True)
    if not os.environ.get('JWT_SECRET_KEY'):
        secret_path = uploads / '.docker-jwt-secret'
        try:
            with secret_path.open('x', encoding='utf-8') as file:
                file.write(secrets.token_hex(32))
            secret_path.chmod(0o600)
        except FileExistsError:
            pass
        os.environ['JWT_SECRET_KEY'] = secret_path.read_text(encoding='utf-8').strip()

    from app.database import Base, SessionLocal, engine
    from app.transfer_db import import_database
    from app.seed import seed_catalog

    Base.metadata.create_all(engine)
    backup = Path(os.environ.get('BOOTSTRAP_FILE', '/bootstrap/initial-data.json'))
    if backup.is_file():
        result = import_database(engine, backup, skip_nonempty=True)
        print('Database import:', result if result is not None else 'existing database preserved', flush=True)
    else:
        with SessionLocal.begin() as db:
            seed_catalog(db)
    import uvicorn
    uvicorn.run('app.main:app', host='0.0.0.0', port=8000)


if __name__ == '__main__':
    main()
