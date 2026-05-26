# Expenzo API Documentation

Base URL: `http://localhost:5000/api`

All protected routes require:
```
Authorization: Bearer <jwt_token>
```

---

## Authentication

### POST `/auth/register`
Create a new user account.

**Request Body:**
```json
{
  "name": "Alex Morgan",
  "email": "alex@example.com",
  "password": "securepassword123"
}
```

**Response `201`:**
```json
{
  "message": "Account created successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "6576a1b2c3d4e5f6a7b8c9d0",
    "name": "Alex Morgan",
    "email": "alex@example.com",
    "currency": "USD",
    "theme": "dark",
    "monthlyBudget": 3000,
    "createdAt": "2024-12-10T10:30:00.000Z"
  }
}
```

---

### POST `/auth/login`
Login and receive a JWT token.

**Request Body:**
```json
{
  "email": "demo@expenzo.com",
  "password": "demo1234"
}
```

**Response `200`:**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": { ... }
}
```

---

### GET `/auth/me` 🔒
Get current authenticated user.

**Response `200`:**
```json
{
  "user": {
    "id": "...",
    "name": "Alex Morgan",
    "email": "alex@example.com",
    "currency": "USD",
    "monthlyBudget": 3000,
    "notifications": {
      "email": true,
      "budgetAlert": true,
      "weeklyReport": false
    }
  }
}
```

---

## Expenses

### GET `/expenses` 🔒
List expenses with pagination and filters.

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| page | number | Page number (default: 1) |
| limit | number | Items per page (default: 20) |
| category | string | Filter by category |
| startDate | ISO date | Filter from date |
| endDate | ISO date | Filter to date |
| search | string | Search title/description |
| sort | string | Sort field (default: -date) |

**Response `200`:**
```json
{
  "expenses": [
    {
      "_id": "6576a1b2c3d4e5f6a7b8c9d0",
      "title": "Grocery Shopping",
      "amount": 87.50,
      "category": "Food & Dining",
      "description": "Weekly groceries",
      "date": "2024-12-10T00:00:00.000Z",
      "paymentMethod": "Debit Card",
      "isRecurring": false,
      "createdAt": "2024-12-10T10:30:00.000Z"
    }
  ],
  "pagination": {
    "total": 145,
    "page": 1,
    "pages": 8,
    "limit": 20
  }
}
```

---

### POST `/expenses` 🔒
Create a new expense.

**Request Body:**
```json
{
  "title": "Netflix Subscription",
  "amount": 15.99,
  "category": "Entertainment",
  "description": "Monthly Netflix plan",
  "date": "2024-12-10",
  "paymentMethod": "Credit Card",
  "isRecurring": true,
  "recurringFrequency": "monthly"
}
```

**Expense Categories:**
`Food & Dining` | `Transportation` | `Shopping` | `Entertainment` | `Health & Fitness` | `Bills & Utilities` | `Education` | `Travel` | `Housing` | `Personal Care` | `Investments` | `Other`

**Payment Methods:**
`Cash` | `Credit Card` | `Debit Card` | `Bank Transfer` | `Digital Wallet` | `Other`

---

### GET `/expenses/summary` 🔒
Get expense totals grouped by category.

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| year | number | Year (default: current) |
| month | number | Month 1-12 (optional) |

**Response `200`:**
```json
{
  "summary": [
    { "_id": "Food & Dining", "total": 850.00, "count": 28 },
    { "_id": "Transportation", "total": 320.50, "count": 15 }
  ],
  "totalAmount": 2450.75,
  "period": {
    "startDate": "2024-12-01T00:00:00.000Z",
    "endDate": "2024-12-31T23:59:59.000Z"
  }
}
```

---

## Analytics

### GET `/analytics/overview` 🔒
Dashboard KPIs and stats for the current month.

**Response `200`:**
```json
{
  "currentMonth": {
    "totalExpenses": 2150.50,
    "totalIncome": 5500.00,
    "netSavings": 3349.50,
    "expenseCount": 42,
    "incomeCount": 2,
    "savingsRate": 60.9
  },
  "changes": {
    "expenseChange": -5.2,
    "incomeChange": 0.0
  },
  "tasks": {
    "todo": 5,
    "in-progress": 2,
    "completed": 8
  },
  "budget": {
    "monthly": 4000,
    "spent": 2150.50,
    "remaining": 1849.50,
    "percentage": 53.76
  }
}
```

---

### GET `/analytics/monthly` 🔒
Month-by-month data for a given year.

**Query Parameters:**
| Param | Type | Default |
|-------|------|---------|
| year | number | Current year |

**Response `200`:**
```json
{
  "data": [
    { "month": "Jan", "expenses": 1850.00, "income": 5500.00, "savings": 3650.00 },
    { "month": "Feb", "expenses": 2100.00, "income": 5500.00, "savings": 3400.00 }
  ],
  "year": 2024
}
```

---

### GET `/analytics/categories` 🔒
Spending by category over the last N months.

**Query Parameters:**
| Param | Type | Default |
|-------|------|---------|
| months | number | 1 |

---

### GET `/analytics/recent-transactions` 🔒
Latest expenses and incomes combined and sorted by date.

**Query Parameters:**
| Param | Type | Default |
|-------|------|---------|
| limit | number | 10 |

---

## Error Responses

```json
{ "error": "Descriptive error message" }
```

| Status | Meaning |
|--------|---------|
| 400 | Validation error / Bad request |
| 401 | Unauthorized (invalid/missing token) |
| 404 | Resource not found |
| 409 | Conflict (e.g. email already exists) |
| 429 | Rate limit exceeded |
| 500 | Internal server error |
