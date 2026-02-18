# CyberNexus

Премиальный агрегатор компьютерного оборудования (price comparison).

**Цель README** — дать проверенную и оптимизированную инструкцию запуска на Ubuntu 24.04.

---

**Деплой на Ubuntu 24.04 (VPS/сервер)**

1. Установить системные зависимости
```bash
sudo apt update
sudo apt install -y git nginx postgresql redis-server curl
sudo apt install -y python3.12 python3.12-venv python3-pip
```

2. Установить Node.js 20
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
```

3. Включить сервисы
```bash
sudo systemctl enable --now postgresql
sudo systemctl enable --now redis-server
```

4. Клонировать проект
```bash
mkdir -p /srv/t-s
cd /srv/t-s
git clone https://github.com/miscudi91/t-s.git .
```

5. Создать пользователя для БД
```bash
sudo -u postgres psql
```
В psql:
```sql
CREATE USER cybernexus WITH PASSWORD 'cybernexus';
CREATE DATABASE cybernexus OWNER cybernexus;
\q
```

6. Backend: окружение и зависимости
```bash
cd /srv/t-s
python3.12 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -r backend/requirements.txt
```

7. Backend: переменные окружения
Создай файл `backend/.env`:
```
POSTGRES_DSN=postgresql+asyncpg://cybernexus:cybernexus@localhost:5432/cybernexus
REDIS_URL=redis://localhost:6379/0
JWT_SECRET=change-me
```

8. Backend: инициализация и импорт данных
```bash
python backend/scripts/init_db.py
python backend/scripts/import_ezber.py
python backend/scripts/create_admin.py admin@cybernexus.local admin123
```

9. Frontend: установка и сборка
```bash
cd /srv/t-s/frontend
npm install
```

Создай `frontend/.env.production`:
```
NEXT_PUBLIC_API_URL=https://YOUR_DOMAIN/api
```
Если домена нет, можно указать `http://SERVER_IP/api`. При изменении этого значения требуется пересборка фронта.

Сборка:
```bash
npm run build
```

---

**Systemd (автозапуск)**

Перед созданием systemd сервисов замени `User=ubuntu` на своего SSH пользователя.

1. API сервис `/etc/systemd/system/cybernexus-api.service`
```
[Unit]
Description=CyberNexus API
After=network.target

[Service]
User=ubuntu
WorkingDirectory=/srv/t-s
EnvironmentFile=/srv/t-s/backend/.env
ExecStart=/srv/t-s/.venv/bin/uvicorn app.main:app --app-dir /srv/t-s/backend --host 127.0.0.1 --port 8000 --proxy-headers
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

3. Запуск сервисов
```bash
sudo systemctl daemon-reload
sudo systemctl enable cybernexus-api cybernexus-web
sudo systemctl start cybernexus-api cybernexus-web
```

Проверка:
```bash
sudo systemctl status cybernexus-api
sudo systemctl status cybernexus-web
```

---

**Nginx (reverse proxy)**

1. Конфиг `/etc/nginx/sites-available/cybernexus`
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
Если домена нет, используй `server_name _;` и заходи по IP.

2. Включить сайт
```bash
sudo ln -s /etc/nginx/sites-available/cybernexus /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

---

**SSL (рекомендуется)**
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d YOUR_DOMAIN
```

---

**Проверка**
- Сайт: `https://YOUR_DOMAIN`
- API: `https://YOUR_DOMAIN/api`

---

**Обновление проекта**
```bash
cd /srv/t-s
git pull
source .venv/bin/activate
pip install -r backend/requirements.txt
cd frontend
npm install
npm run build
sudo systemctl restart cybernexus-api cybernexus-web
```

---

**Демо-аккаунты**
- admin: `admin@cybernexus.local` / `admin123`
- vendor: `ezber@shop.local` / `shop123`
