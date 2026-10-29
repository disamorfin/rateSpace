# Запуск RateSpace в Docker

Нужен Docker Desktop с включёнными Linux containers (обычно WSL 2). После установки запустите Docker Desktop и заново откройте PowerShell.

## Одна команда

Из `C:\git_repos\rateSpace`:

```powershell
powershell -ExecutionPolicy Bypass -File .\Start-Docker.ps1
```

Скрипт при первом запуске создаёт случайные пароли в корневом `.env`, готовит снимок существующей локальной PostgreSQL (если снимка ещё нет) и выполняет `docker compose up --build -d`. Для экспорта нужна запущенная старая PostgreSQL и существующий `backend/venv`. Снимок текущей базы уже подготовлен в `docker-data/initial-data.json`.

- Сайт: http://localhost:8080
- Swagger: http://localhost:8080/api/docs
- Проверка API и PostgreSQL: http://localhost:8080/api/health

Используйте прежний логин и пароль. Приложение открывается через nginx, который направляет `/api/` к FastAPI. Веб-фронту не нужен адрес API в `.env`.

Обычный повторный запуск без PowerShell-обёртки:

```powershell
docker compose up --build -d
```

Чистый запуск на новой машине возможен и без снимка: контейнер создаст пустую базу и базовый каталог. Пользователей и прежних оценок в таком случае не будет. Для переноса текущего проекта на другой компьютер скопируйте отдельно `docker-data/initial-data.json` и `backend/uploads`.

## Expo Go на телефоне

Остановите старый локальный Expo на порту 8084. Запустите:

```powershell
powershell -ExecutionPolicy Bypass -File .\Start-Docker.ps1 -Mobile
```

Сайт и серверы работают в фоне, Expo — в текущем терминале. Сканируйте новый QR в Expo Go для SDK 57. Телефон получает код и API через один туннель Expo. Адрес API определяется автоматически; внутри Docker прокси Metro обращается к `backend:8000`. Туннель требует интернета; при проблемах ngrok проверьте его сообщение в терминале. Если потребуется вход в Expo, выполните `docker compose --profile mobile run --build --rm expo npx expo login`, затем снова запустите режим телефона. Вход хранится в отдельном volume `expo_state`.

Без обёртки, после запуска обычного стека:

```powershell
docker compose --profile mobile run --build --rm --service-ports expo
```

Ctrl+C завершает Expo. Сайт, PostgreSQL, Redis и API продолжают работать. Изменения `mobile/app` и `mobile/src` доступны контейнеру через bind mount; после изменения зависимостей или конфигурации пересоберите контейнер Expo. Нативные модули должны поддерживаться установленным Expo Go.

## Данные и перенос

PostgreSQL — основная база. Пользователи, хеши паролей, права админа, категории, бренды, продукты, оценки и отзывы переносятся с сохранением ID и дат. Redis используется только для публичного каталога, категорий и брендов: TTL 30 секунд, сброс после успешных изменений через API. При недоступности Redis API читает PostgreSQL. Пароли, токены и личные оценки в этот кеш не записываются.

При первом старте в **пустую** контейнерную базу автоматически импортируется `docker-data/initial-data.json` в одной транзакции. Если база уже содержит записи, снимок не применяется. Повторный запуск не создаёт дубли и не перезаписывает данные. После импорта поправляются PostgreSQL sequences, чтобы новые записи получали свободные ID. Старую локальную PostgreSQL скрипт не меняет и не удаляет. После перехода новые изменения в контейнере и старой локальной базе независимы.

Чтобы подготовить свежий снимок старой базы перед первым переходом:

```powershell
cd backend
.\venv\Scripts\python.exe -m app.transfer_db export ..\docker-data\fresh-data.json
```

Команда откажется перезаписывать существующий файл. Для автоматического первого импорта нужен файл `docker-data/initial-data.json`; старый снимок сохраните отдельно перед заменой. Пока делается окончательный экспорт, не редактируйте каталог и оценки в старом приложении.

Хранение:

- PostgreSQL: именованный volume `ratespace_postgres_data`.
- Фото: bind mount `backend/uploads`; уже загруженные фото сразу доступны контейнеру.
- Redis: временный кеш в памяти, после перезапуска строится заново.
- Снимки и `.env` исключены из Git и Docker build context. Снимок содержит хеши паролей и личные отзывы — храните его как резервную копию базы.

Резервная копия контейнерной базы:

```powershell
docker compose exec backend python -m app.transfer_db export /app/uploads/docker-backup.json
```

Файл появится на компьютере как `backend/uploads/docker-backup.json`. Для следующей копии используйте другое имя. Вместе с базой копируйте всю папку `backend/uploads/products`.

## Управление

```powershell
docker compose ps
docker compose logs -f backend
docker compose logs -f redis
docker compose exec redis redis-cli INFO stats
docker compose down
```

`docker compose down` останавливает контейнеры с сохранением базы и фото. Не используйте `down -v`, если хотите сохранить базу.

База и Redis не публикуют порты на компьютере; сайт доступен только через localhost. Expo-профиль открывает временный публичный туннель для тестирования. Эта конфигурация предназначена для локальной разработки; для публикации нужен HTTPS и отдельные настройки доступа.

## Проверки без Docker

```powershell
cd backend
.\venv\Scripts\python.exe -m pip install -r requirements.txt
.\venv\Scripts\python.exe -m pytest tests/test_docker_support.py -q
```

Тесты проверяют перенос данных, отказ от перезаписи, откат незавершённого импорта, кеш, сброс после commit и работу при недоступном Redis. Они используют отдельную SQLite и подмену Redis; полноценная проверка контейнеров требует запущенного Docker.

Справка: [зависимости и healthcheck в Compose](https://docs.docker.com/compose/how-tos/startup-order/), [веб-экспорт Expo](https://docs.expo.dev/guides/publishing-websites/), [redis-py](https://redis.io/docs/latest/develop/clients/redis-py/).
