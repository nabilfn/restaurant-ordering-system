# OrderEase — AI-Powered Restaurant Ordering System

A full-stack, real-time restaurant ordering and management system with AI-powered predictions, built as a personal project.

---

## Features

- **Multi-role system** — Customer, Kitchen, POS Staff, Admin
- **Real-time updates** — Socket.IO broadcasts order changes instantly across all dashboards
- **AI predictions** — Prep time, revenue forecast, customer traffic, and peak hours
- **Guest checkout** — No account required to order
- **Loyalty points** — Earn and redeem points for discounts
- **Receipt generation** — Print-ready and PDF-exportable receipts
- **Analytics dashboard** — Revenue charts, order trends, popular items, AI forecasts
- **Admin panel** — Full menu and user management
- **JWT authentication** — Secure role-based access control

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, TypeScript, Tailwind CSS |
| Backend | Node.js, Express, Socket.IO |
| Database | PostgreSQL |
| AI Service | Python, FastAPI, scikit-learn |
| Auth | JWT, bcryptjs |
| Charts | Recharts |

---

## System Architecture

```
React Frontend (Port 5173)
    |
    |-- HTTP REST + WebSocket --> Node.js Backend (Port 3001)
                                        |
                                        |-- SQL --> PostgreSQL
                                        |-- HTTP --> Python AI Service (Port 8000)
```

---

## Pages

| Page | Route | Access |
|---|---|---|
| Login | `/login` | Public |
| Customer Menu | `/` | Public |
| Order History | `/orders` | Public |
| Loyalty Points | `/points` | Customer |
| Kitchen Dashboard | `/kitchen` | Kitchen Staff |
| POS Dashboard | `/pos` | POS Staff / Admin |
| Admin Panel | `/admin` | Admin |
| Analytics Dashboard | `/dashboard` | Admin / Staff |

---

## Getting Started

### Prerequisites

- Node.js v18+
- Python 3.9+
- PostgreSQL 15 (via [Postgres.app](https://postgresapp.com) on macOS)

### 1 — Database Setup

```bash
psql postgres
```

```sql
CREATE DATABASE ordering_system;
CREATE USER ordering_user WITH PASSWORD 'yourpassword';
GRANT ALL PRIVILEGES ON DATABASE ordering_system TO ordering_user;
\q
```

```bash
psql -U ordering_user -d ordering_system -f database/migrations/001_initial_schema.sql
```

### 2 — Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file:

```env
PORT=3001
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ordering_system
DB_USER=ordering_user
DB_PASSWORD=yourpassword
JWT_SECRET=your_secret_key
```

```bash
npm run dev
```

### 3 — Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### 4 — AI Service Setup

```bash
cd ai-service
python3 -m venv venv
source venv/bin/activate
pip install fastapi uvicorn scikit-learn pandas numpy
uvicorn main:app --reload --port 8000
```

---

## Default Accounts

| Email | Password | Role |
|---|---|---|
| admin@test.com | password123 | Admin |
| pos@test.com | password123 | POS Staff |
| kitchen@test.com | password123 | Kitchen |

> Customers can order as guests without an account, or register for the loyalty points system.

---

## API Reference

### Authentication
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login and receive JWT token |

### Orders
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/orders` | Get all orders |
| POST | `/api/orders` | Place a new order |
| PATCH | `/api/orders/:id/status` | Update order status |
| GET | `/api/orders/:id/items` | Get order items |
| GET | `/api/orders/customer/:id` | Get orders by customer |

### Menu
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/menu` | Get all menu items (public) |
| POST | `/api/menu` | Create item (admin) |
| PUT | `/api/menu/:id` | Update item (admin) |
| DELETE | `/api/menu/:id` | Delete item (admin) |
| PATCH | `/api/menu/:id/toggle` | Toggle availability (admin) |

### Analytics
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/analytics/stats` | Overall stats |
| GET | `/api/analytics/revenue` | Revenue last 7 days |
| GET | `/api/analytics/hourly` | Orders per hour today |
| GET | `/api/analytics/popular` | Most popular items |

### Points
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/points/:user_id` | Get points balance |
| GET | `/api/points/:user_id/history` | Get transaction history |
| POST | `/api/points/earn` | Credit points after order |
| POST | `/api/points/redeem` | Redeem points for discount |

### AI Service (Port 8000)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/predict/prep-time` | Predict preparation time |
| GET | `/predict/revenue-forecast` | 7-day revenue forecast |
| GET | `/predict/customer-traffic` | Hourly traffic prediction |
| GET | `/predict/peak-hours` | Top 3 peak hours |

---

## Database Schema

```
users               — id, name, role, email, password_hash, points
menu_items          — id, name, price, category, is_available, prep_time_estimate
orders              — id, customer_id, status, total_price, predicted_ready_time, points_earned, points_used
order_items         — id, order_id, menu_item_id, quantity, price
points_transactions — id, user_id, order_id, points, type, description
```

---

## AI Models

| Model | Algorithm | Purpose |
|---|---|---|
| Prep Time | Random Forest Regressor | Predicts order prep time based on size, time, kitchen load |
| Revenue Forecast | Random Forest Regressor | Predicts daily revenue for next 7 days |
| Customer Traffic | Random Forest Regressor | Predicts customer count per hour |

---

## Loyalty Points System

- **Earn** — 1 point per RM1 spent
- **Redeem** — 100 points = RM1.00 discount
- Points are optional — guests can order without an account
- Full transaction history available on the Points page

---

## Project Structure

```
ordering-system/
├── frontend/
│   └── src/
│       ├── pages/          # Customer, Kitchen, POS, Admin, Dashboard, Auth
│       ├── components/     # Navbar, Receipt, OrderItems, ProtectedRoute, ui
│       ├── services/       # api.ts, auth.ts
│       └── sockets/        # socket.ts
├── backend/
│   └── src/
│       ├── controllers/    # order, auth, menu, analytics, points
│       ├── routes/         # REST API route definitions
│       ├── models/         # Database query functions
│       ├── middlewares/    # JWT auth guard
│       ├── sockets/        # Socket.IO event handlers
│       └── config/         # Database connection
├── ai-service/
│   ├── app/predictors/     # ML model definitions
│   └── main.py             # FastAPI app
└── database/
    └── migrations/         # SQL schema files
```

---

## License

This project was built as a personal project. All rights reserved.
