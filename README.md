# Inventory & Order Management System

A simplified Inventory & Order Management System for managing **products, customers, orders, and inventory tracking**.

- **Backend:** Python + FastAPI + SQLAlchemy
- **Frontend:** React (Vite)
- **Database:** PostgreSQL
- **Containerization:** Docker + Docker Compose

## Features / Business rules

- ✅ Create, list, update, and delete **products** (name, SKU, price, stock).
- ✅ Create and list **customers** (name, email).
- ✅ Create and list **orders** with multiple line items.
- ✅ **Unique product SKUs** — duplicate SKUs are rejected (409).
- ✅ **Unique customer emails** — duplicate emails are rejected (409).
- ✅ **Inventory validation** — an order is rejected if any product has insufficient stock.
- ✅ **Automatic stock reduction** — placing an order decrements product stock atomically.
- ✅ Configuration via **environment variables** (no hardcoded credentials).

## Project structure

```
inventoryManager/
├── backend/            # FastAPI app
│   ├── app/
│   │   ├── main.py     # app + routers + CORS
│   │   ├── config.py   # env-based settings
│   │   ├── database.py # SQLAlchemy engine/session
│   │   ├── models.py   # Product, Customer, Order, OrderItem
│   │   ├── schemas.py  # Pydantic schemas
│   │   ├── crud.py     # business rules live here
│   │   └── routers/    # products, customers, orders
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
├── frontend/           # React + Vite UI
│   ├── src/
│   ├── Dockerfile      # multi-stage build → nginx
│   └── .env.example
├── docker-compose.yml  # db + backend + frontend
├── .env.example
└── README.md
```

## API endpoints

| Method | Path                  | Description                          |
| ------ | --------------------- | ------------------------------------ |
| GET    | `/health`             | Health check                         |
| GET    | `/products`           | List products                        |
| POST   | `/products`           | Create product (unique SKU)          |
| PUT    | `/products/{id}`      | Update product                       |
| DELETE | `/products/{id}`      | Delete product                       |
| GET    | `/customers`          | List customers                       |
| POST   | `/customers`          | Create customer (unique email)       |
| GET    | `/orders`             | List orders                          |
| POST   | `/orders`             | Create order (validates/reduces stock) |

Interactive API docs are available at `/docs` (Swagger UI).

---

## Run locally with Docker Compose (recommended)

Requires Docker Desktop.

```bash
# 1. From the project root, copy the env template (optional — defaults work):
cp .env.example .env

# 2. Build and start everything (Postgres + backend + frontend):
docker compose up --build

# 3. Open the apps:
#    Frontend : http://localhost:3000
#    Backend  : http://localhost:8000   (docs at http://localhost:8000/docs)
```

To stop: `docker compose down` (add `-v` to also wipe the database volume).

## Run locally without Docker (dev mode)

**Backend**

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
export DATABASE_URL="postgresql://postgres:postgres@localhost:5432/inventory"
uvicorn app.main:app --reload
```

**Frontend**

```bash
cd frontend
npm install
echo "VITE_API_URL=http://localhost:8000" > .env.local
npm run dev      # http://localhost:5173
```

---

## Build & push the backend Docker image (Docker Hub)

```bash
# Log in once:
docker login

# Build for Docker Hub (replace <username>):
docker build -t <username>/inventory-backend:latest ./backend

# Push:
docker push <username>/inventory-backend:latest
```

Your image link will be: `https://hub.docker.com/r/<username>/inventory-backend`

---

## Deployment (free hosting)

The app is split into three deployable pieces: **PostgreSQL**, **backend API**, **frontend**.

### 1. Database — Neon / Render / Supabase (free Postgres)

Create a free PostgreSQL instance and copy its connection string
(looks like `postgresql://user:password@host/dbname`). You'll use it as
`DATABASE_URL` for the backend.

### 2. Backend — Render (Docker)

1. Push this repo to GitHub.
2. On [render.com](https://render.com) → **New → Web Service** → connect your repo.
3. Settings:
   - **Root Directory:** `backend`
   - **Runtime:** Docker
4. Add environment variables:
   - `DATABASE_URL` = your Postgres connection string from step 1
   - `CORS_ORIGINS` = your frontend URL (e.g. `https://your-app.vercel.app`)
5. Deploy. Your backend URL will look like `https://inventory-backend.onrender.com`.
   - Render sets `$PORT` automatically; the Dockerfile already honors it.

> Alternatively, deploy the Docker Hub image you pushed above instead of building from the repo.

### 3. Frontend — Vercel / Netlify

1. On [vercel.com](https://vercel.com) → **New Project** → import your repo.
2. Settings:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`  ·  **Output Directory:** `dist`
3. Add environment variable:
   - `VITE_API_URL` = your backend URL from step 2 (e.g. `https://inventory-backend.onrender.com`)
4. Deploy. Your frontend URL will look like `https://your-app.vercel.app`.

After the frontend is live, make sure the backend's `CORS_ORIGINS`
includes that exact frontend URL, then redeploy the backend if you changed it.

---

## Submission checklist

- [ ] GitHub repository link (frontend + backend)
- [ ] Backend Docker Hub image link
- [ ] Frontend hosted URL
- [ ] Backend API hosted URL (e.g. `<backend-url>/docs`)
