# ST Courier – Dindigul Branch

This project includes a React frontend, Node/Express backend, and PostgreSQL database.

## Project Structure

- `frontend/` React (Vite) + Tailwind UI
- `backend/` Express API + JWT auth
- `database/` Postgres schema

## Run with Docker

```bash
cd st-courier-react
docker compose up --build
```

The database schema is auto‑loaded on first startup via `database/schema.sql`.

## Default Admin (set in docker-compose)

- Username: `admin`
- Password: `admin123`

Update these values in `docker-compose.yml` and `backend/.env.example` for production.

## Local Development (without Docker)

### Backend

```bash
cd backend
npm install
# copy backend/.env.example to backend/.env and update values
npm run dev
```

### Frontend

```bash
cd frontend
npm install
# copy frontend/.env.example to frontend/.env if needed
npm run dev
```

## API Endpoints

- `POST /api/pickup-request` (public)
- `POST /api/admin/login` (public)
- `GET /api/pickup-requests` (auth)
- `PUT /api/pickup-request/:id` (auth)
- `DELETE /api/pickup-request/:id` (auth)

## Notes

- JWT auth is required for admin endpoints.
- Update `JWT_SECRET` in production.
