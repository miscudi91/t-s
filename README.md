# CyberNexus

Премиальный агрегатор компьютерного оборудования (price comparison).

## Локальный запуск (Django + DRF + Postgres + Redis + Elasticsearch)

1. Установить зависимости
```
python -m venv .venv
.venv\Scripts\activate
pip install -r backend/requirements.txt
```

2. Настроить `backend/.env`
```
POSTGRES_DSN=postgresql://cybernexus:cybernexus@localhost:5432/cybernexus
REDIS_URL=redis://localhost:6379/0
ELASTICSEARCH_URL=http://localhost:9200
DJANGO_SECRET_KEY=change-me
DJANGO_DEBUG=true
DJANGO_ALLOWED_HOSTS=*
```

3. Миграции и сиды
```
python backend/manage.py migrate
python backend/manage.py seed_categories
python backend/manage.py import_ezber
python backend/manage.py create_admin admin@cybernexus.local admin123
```

4. Запуск API
```
python backend/manage.py runserver 0.0.0.0:8000
```

5. Индексация Elasticsearch (по желанию)
```
python backend/manage.py search_index --rebuild
```

6. Frontend
```
cd frontend
npm install
set NEXT_PUBLIC_API_URL=http://localhost:8000/api
npm run dev
```

Открыть: http://localhost:3000

---

## Деплой на Ubuntu 24.04 (VPS)

1. Системные зависимости
```bash
sudo apt update
sudo apt install -y git nginx postgresql redis-server curl
sudo apt install -y python3.12 python3.12-venv python3-pip
```

2. Node.js 20
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
```

3. Elasticsearch (например, через Docker)
```bash
sudo apt install -y docker.io
sudo systemctl enable --now docker
sudo docker run -d --name es -p 9200:9200 -e "discovery.type=single-node" -e "xpack.security.enabled=false" elasticsearch:8.12.1
```

4. Включить сервисы
```bash
sudo systemctl enable --now postgresql
sudo systemctl enable --now redis-server
```

5. Клонировать проект
```bash
mkdir -p /srv/t-s
cd /srv/t-s
git clone https://github.com/miscudi91/t-s.git .
```

6. База данных
```bash
sudo -u postgres psql
```
В psql:
```sql
CREATE USER cybernexus WITH PASSWORD 'cybernexus';
CREATE DATABASE cybernexus OWNER cybernexus;
\q
```

7. Backend: окружение и зависимости
```bash
cd /srv/t-s
python3.12 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -r backend/requirements.txt
```

8. Backend: переменные окружения
Создай файл `backend/.env`:
```
POSTGRES_DSN=postgresql://cybernexus:cybernexus@localhost:5432/cybernexus
REDIS_URL=redis://localhost:6379/0
ELASTICSEARCH_URL=http://localhost:9200
DJANGO_SECRET_KEY=change-me
DJANGO_DEBUG=false
DJANGO_ALLOWED_HOSTS=YOUR_DOMAIN,SERVER_IP
```

9. Миграции + сиды
```bash
python backend/manage.py migrate
python backend/manage.py seed_categories
python backend/manage.py import_ezber
python backend/manage.py create_admin admin@cybernexus.local admin123
python backend/manage.py search_index --rebuild
```

10. Frontend сборка
```bash
cd /srv/t-s/frontend
npm install
```

Создай `frontend/.env.production`:
```
NEXT_PUBLIC_API_URL=https://YOUR_DOMAIN/api
```
Если домена нет — `http://SERVER_IP/api`. После изменения требуется пересборка.

Сборка:
```bash
npm run build
```

---

## Systemd (автозапуск)

Перед созданием сервисов замени `User=ubuntu` на своего SSH пользователя.

1. API сервис `/etc/systemd/system/cybernexus-api.service`
```
[Unit]
Description=CyberNexus API
After=network.target

[Service]
User=ubuntu
WorkingDirectory=/srv/t-s
EnvironmentFile=/srv/t-s/backend/.env
ExecStart=/srv/t-s/.venv/bin/gunicorn config.wsgi:application --chdir /srv/t-s/backend --bind 127.0.0.1:8000 --workers 3 --timeout 120
Restart=always

[Install]
WantedBy=multi-user.target
```

2. Web сервис `/etc/systemd/system/cybernexus-web.service`
```
[Unit]
Description=CyberNexus Web
After=network.target

[Service]
User=ubuntu
WorkingDirectory=/srv/t-s/frontend
Environment=NODE_ENV=production
Environment=NEXT_PUBLIC_API_URL=https://YOUR_DOMAIN/api
ExecStart=/usr/bin/npm start -- --port 3000
Restart=always

[Install]
WantedBy=multi-user.target
```

3. Celery worker `/etc/systemd/system/cybernexus-celery.service`
```
[Unit]
Description=CyberNexus Celery Worker
After=network.target

[Service]
User=ubuntu
WorkingDirectory=/srv/t-s
EnvironmentFile=/srv/t-s/backend/.env
ExecStart=/srv/t-s/.venv/bin/celery -A config worker -l info
Restart=always

[Install]
WantedBy=multi-user.target
```

4. Запуск сервисов
```bash
sudo systemctl daemon-reload
sudo systemctl enable cybernexus-api cybernexus-web cybernexus-celery
sudo systemctl start cybernexus-api cybernexus-web cybernexus-celery
```

---

## Nginx (reverse proxy)

`/etc/nginx/sites-available/cybernexus`
```
server {
    listen 80;
    server_name YOUR_DOMAIN;

    location /api/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Активировать:
```bash
sudo ln -s /etc/nginx/sites-available/cybernexus /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

---

## Демо-аккаунты
- admin: `admin@cybernexus.local` / `admin123`
- vendor: `ezber@shop.local` / `shop123`
