# Finance Dashboard Backend

A role-based REST API for managing financial records and dashboard analytics, built with Node.js, Express, and MongoDB.

---

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Auth**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Validation**: express-validator

---

## Project Structure

```
finance-dashboard/
├── src/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── models/
│   │   ├── User.js                # User schema
│   │   └── Transaction.js         # Transaction schema
│   ├── controllers/
│   │   ├── authController.js      # Register, Login, Me
│   │   ├── userController.js      # Admin user management
│   │   ├── transactionController.js # CRUD + filters
│   │   └── dashboardController.js # Analytics & summaries
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── transactionRoutes.js
│   │   └── dashboardRoutes.js
│   ├── middleware/
│   │   ├── authMiddleware.js      # JWT verification
│   │   └── roleMiddleware.js      # Role-based access
│   ├── validators/
│   │   ├── authValidator.js
│   │   └── transactionValidator.js
│   └── utils/
│       └── responseHelper.js      # Consistent JSON responses
├── .env
├── .gitignore
├── package.json
└── server.js
```

---

## Setup & Installation

### 1. Clone and install dependencies

```bash
git clone <your-repo-url>
cd finance-dashboard
npm install
```

### 2. Configure environment variables

Create a `.env` file in the root:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/finance_dashboard
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=7d
```

### 3. Start the server

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

Server runs at: `http://localhost:5000`

---

## Roles & Permissions

| Action                        | Viewer | Analyst | Admin |
|-------------------------------|--------|---------|-------|
| Register / Login              | ✅     | ✅      | ✅    |
| View transactions             | ✅     | ✅      | ✅    |
| Filter transactions           | ✅     | ✅      | ✅    |
| View dashboard summaries      | ✅     | ✅      | ✅    |
| Create transactions           | ❌     | ❌      | ✅    |
| Update transactions           | ❌     | ❌      | ✅    |
| Delete transactions           | ❌     | ❌      | ✅    |
| Manage users (CRUD)           | ❌     | ❌      | ✅    |

---

## API Reference

All protected routes require:
```
Authorization: Bearer <token>
```

---

### Auth Routes — `/api/auth`

#### POST `/api/auth/register`
Register a new user.

**Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secret123",
  "role": "viewer"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "token": "eyJ...",
    "user": { "id": "...", "name": "John Doe", "email": "john@example.com", "role": "viewer" }
  }
}
```

---

#### POST `/api/auth/login`
Login with email and password.

**Body:**
```json
{
  "email": "john@example.com",
  "password": "secret123"
}
```

---

#### GET `/api/auth/me` 🔒
Get currently logged-in user info.

---

### User Routes — `/api/users` 🔒 Admin Only

| Method | Endpoint        | Description          |
|--------|-----------------|----------------------|
| GET    | `/api/users`    | Get all users        |
| GET    | `/api/users/:id`| Get user by ID       |
| PUT    | `/api/users/:id`| Update role/status   |
| DELETE | `/api/users/:id`| Delete user          |

**Update body example:**
```json
{
  "role": "analyst",
  "status": "inactive"
}
```

---

### Transaction Routes — `/api/transactions` 🔒

| Method | Endpoint                | Role Required | Description            |
|--------|-------------------------|---------------|------------------------|
| GET    | `/api/transactions`     | All           | List with filters + pagination |
| GET    | `/api/transactions/:id` | All           | Get single transaction |
| POST   | `/api/transactions`     | Admin         | Create transaction     |
| PUT    | `/api/transactions/:id` | Admin         | Update transaction     |
| DELETE | `/api/transactions/:id` | Admin         | Soft delete            |

**Query Params for GET `/api/transactions`:**

| Param      | Example               | Description              |
|------------|-----------------------|--------------------------|
| type       | `?type=income`        | Filter by income/expense |
| category   | `?category=food`      | Filter by category       |
| startDate  | `?startDate=2024-01-01` | Filter from date       |
| endDate    | `?endDate=2024-12-31` | Filter to date           |
| page       | `?page=2`             | Page number (default 1)  |
| limit      | `?limit=20`           | Per page (default 10)    |

**Create/Update body:**
```json
{
  "amount": 5000,
  "type": "income",
  "category": "salary",
  "date": "2024-06-15",
  "notes": "Monthly salary"
}
```

**Available categories:**
- Income: `salary`, `freelance`, `investment`
- Expense: `food`, `transport`, `utilities`, `entertainment`, `health`, `education`, `shopping`
- Any: `other`

---

### Dashboard Routes — `/api/dashboard` 🔒 (All roles)

| Method | Endpoint                         | Description                    |
|--------|----------------------------------|--------------------------------|
| GET    | `/api/dashboard/summary`         | Total income, expense, balance |
| GET    | `/api/dashboard/category-totals` | Totals grouped by category     |
| GET    | `/api/dashboard/monthly-trends`  | Monthly breakdown for a year   |
| GET    | `/api/dashboard/weekly-trends`   | Last 7 days breakdown          |
| GET    | `/api/dashboard/recent`          | Recent transactions            |

**GET `/api/dashboard/summary` response:**
```json
{
  "success": true,
  "data": {
    "totalIncome": 50000,
    "totalExpense": 30000,
    "netBalance": 20000,
    "incomeCount": 10,
    "expenseCount": 25,
    "totalTransactions": 35
  }
}
```

**GET `/api/dashboard/monthly-trends?year=2024` response:**
```json
{
  "success": true,
  "data": {
    "year": "2024",
    "months": [
      { "month": 1, "income": 5000, "expense": 3000, "net": 2000 },
      { "month": 2, "income": 4500, "expense": 2800, "net": 1700 }
    ]
  }
}
```

**GET `/api/dashboard/category-totals?type=expense`:**
```json
{
  "success": true,
  "data": [
    { "category": "food", "type": "expense", "total": 8000, "count": 12 },
    { "category": "transport", "type": "expense", "total": 3000, "count": 8 }
  ]
}
```

---

## Error Response Format

All errors follow this format:

```json
{
  "success": false,
  "message": "Description of error",
  "errors": []
}
```

**Common HTTP status codes used:**

| Code | Meaning               |
|------|-----------------------|
| 200  | Success               |
| 201  | Created               |
| 400  | Bad request           |
| 401  | Unauthorized          |
| 403  | Forbidden (wrong role)|
| 404  | Not found             |
| 422  | Validation error      |
| 500  | Server error          |

---

## Assumptions Made

1. **Soft delete** is used for transactions — deleted records are hidden via a `isDeleted` flag but remain in the database.
2. **All users** (viewer, analyst, admin) can view transactions and all dashboard data. Only admins can modify data.
3. **Analyst role** currently has the same read access as viewer. It can be extended to include insights or exports.
4. **Transactions are not user-scoped** — all authenticated users see all transactions. This suits a team finance dashboard. Per-user isolation can be added easily.
5. **No email verification** is implemented — registration is immediate.

---

## Testing the API

You can test using [Postman](https://postman.com) or cURL.

**Quick test flow:**
```bash
# 1. Register an admin
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin","email":"admin@test.com","password":"admin123","role":"admin"}'

# 2. Login and copy the token
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"admin123"}'

# 3. Create a transaction (use token from step 2)
curl -X POST http://localhost:5000/api/transactions \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"amount":5000,"type":"income","category":"salary","date":"2024-06-01"}'

# 4. Get dashboard summary
curl http://localhost:5000/api/dashboard/summary \
  -H "Authorization: Bearer <token>"
```
