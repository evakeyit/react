# Stock Management System (SMS)

Full-stack inventory application with authentication, session-based security, and CRUD for Products, Warehouses, and Stock Transactions.

## Tech stack

- **Frontend:** React 18 + Vite + React Router (`frontend-project`)
- **Backend:** Node.js + Express (`backend-project`)
- **Database:** MySQL — database `SMS` is created automatically on server start

## Database tables

| Table | Columns |
|-------|---------|
| **Product** | productCode, productName, category, quantityInStock, unitPrice, supplierName, dateReceived |
| **Warehouse** | warehouseCode, warehouseName, warehouseLocation |
| **StockTransaction** | transactionDate, quantityMoved, transactionType (+ transactionId auto PK) |

A `users` table is also created for authentication.

## Prerequisites

1. [Node.js](https://nodejs.org/) 18+
2. [MySQL](https://dev.mysql.com/downloads/) running locally
3. MySQL user credentials (default: `root` with no password — adjust in `backend-project/.env`)

## Setup & run

### 1. Backend

```bash
cd backend-project
npm install
```

Copy `.env.example` to `.env` if needed and set your MySQL password:

```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=SMS
```

Start the API (creates database and tables automatically):

```bash
npm start
```

API: http://localhost:5000

### 2. Frontend

Open a second terminal:

```bash
cd frontend-project
npm install
npm run dev
```

App: http://localhost:5173

### 3. First use

1. Open http://localhost:5173
2. Click **Create one** to register
3. Sign in — all routes are protected until you authenticate

## Features

- Register / login / logout with **express-session** (HTTP-only cookies, `credentials: 'include'`)
- **Protected routes** — dashboard and CRUD pages require login
- Full **CRUD** for products, warehouses, and stock transactions
- **Dashboard** with inventory stats
- **Responsive** layout (sidebar + mobile-friendly tables)
- API proxy in dev (`/api` → backend)

## API endpoints

| Method | Path | Auth |
|--------|------|------|
| POST | `/api/auth/register` | No |
| POST | `/api/auth/login` | No |
| POST | `/api/auth/logout` | Yes |
| GET | `/api/auth/me` | Yes |
| GET/POST | `/api/products` | Yes |
| GET/PUT/DELETE | `/api/products/:code` | Yes |
| GET/POST | `/api/warehouses` | Yes |
| GET/PUT/DELETE | `/api/warehouses/:code` | Yes |
| GET/POST | `/api/stock-transactions` | Yes |
| GET/PUT/DELETE | `/api/stock-transactions/:id` | Yes |
| GET | `/api/dashboard/stats` | Yes |

## Production build

```bash
cd frontend-project
npm run build
```

Serve `frontend-project/dist` and set `VITE_API_URL` to your API base (e.g. `https://api.example.com/api`). Configure `FRONTEND_URL` and `SESSION_SECRET` on the backend.
"# react" 
