# Cheapest Product Finder

Compare prices across Amazon.in and Flipkart. Search with natural language (e.g. `Laptop under 50k`), scrape live listings, and find the cheapest deal.

## Stack

- **Backend:** FastAPI, SQLAlchemy, Playwright scrapers, Redis (optional), SQLite by default
- **Frontend:** React, TypeScript, Vite, Tailwind CSS

## Quick start (local)

### Backend

```bash
cd backend
pip install -r requirements.txt
playwright install chromium
python scripts/train_ml.py
python scripts/init_db.py
uvicorn app.main:app --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

Copy `.env.example` to `.env` and adjust if needed.

## Docker (optional)

```bash
docker compose up --build
```

## API

- `GET /api/search?q=Laptop+under+50k` — search with price parsing and accessory filtering
- `GET /api/deals` — hot deals
- `GET /api/compare?ids=...` — compare products
