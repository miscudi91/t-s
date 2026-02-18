# CyberNexus

Премиальный агрегатор компьютерного оборудования (price comparison).

## Быстрый старт: backend
1. Создать виртуальное окружение
```
python -m venv .venv
.venv\Scripts\activate
```

2. Установить зависимости
```
pip install -r backend/requirements.txt
```

3. Настроить переменные окружения (`backend/.env`)
```
POSTGRES_DSN=postgresql+asyncpg://cybernexus:cybernexus@localhost:5432/cybernexus
REDIS_URL=redis://localhost:6379/0
JWT_SECRET=change-me
```

4. Инициализировать БД и категории
```
python backend/scripts/init_db.py
```

5. Импортировать товары из `products_ezber.json`
```
python backend/scripts/import_ezber.py
```

6. Создать администратора
```
python backend/scripts/create_admin.py admin@cybernexus.local admin123
```

7. Запустить API
```
uvicorn app.main:app --app-dir backend --reload
```

## Быстрый старт: frontend (Next.js)
```
cd frontend
npm install
set NEXT_PUBLIC_API_URL=http://localhost:8000/api
npm run dev
```

Открыть: http://localhost:3000

## Демо-аккаунты
- admin: `admin@cybernexus.local` / `admin123`
- vendor: `ezber@shop.local` / `shop123`

## Маршруты
Public:
- `/`
- `/categories`
- `/c/{slug}`
- `/p/{id}`
- `/search`
- `/compare`

Vendor:
- `/vendor/login`
- `/vendor/offers`
- `/vendor/import`

Admin:
- `/admin/login`
- `/admin/products`
- `/admin/pending`
- `/admin/shops`

## Backend структура
- `backend/app/main.py` FastAPI app
- `backend/app/models.py` SQLAlchemy модели
- `backend/app/matching.py` rule-based matching
- `backend/app/catalog.py` структура категорий
- `backend/sql/schema.sql` SQL схема
