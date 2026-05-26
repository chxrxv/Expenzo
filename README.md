# 💰 Expenzo — AI-Powered Expense Tracker & Productivity Dashboard

A full-stack, production-ready financial management application built with modern technologies. Portfolio-grade project showcasing real-world architecture, clean code patterns, and polished UI/UX.

![Tech Stack](https://img.shields.io/badge/Next.js-14-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue?logo=typescript)
![Node.js](https://img.shields.io/badge/Node.js-Express-green?logo=node.js)
![MongoDB](https://img.shields.io/badge/MongoDB-8.0-green?logo=mongodb)

---

## ✨ Features

### 💳 Financial Management
- **Expense Tracking** — Log, categorize, search, and filter expenses with 12 categories
- **Income Recording** — Track income sources including recurring entries
- **Budget Management** — Set monthly budgets with visual progress tracking
- **PDF Export** — One-click PDF reports for expenses and full financial summaries

### 📊 Analytics & Insights
- **Dashboard Overview** — Real-time KPI cards with month-over-month change indicators
- **Income vs Expense Charts** — Area and bar charts with yearly data
- **Category Breakdown** — Pie charts and progress bars for spending patterns
- **Monthly Trends** — Line charts for savings trajectory tracking
- **Recent Transactions** — Unified view of income and expenses sorted by date

### ✅ Productivity
- **Task Tracker** — Kanban-style board with To Do / In Progress / Completed columns
- **Priority Levels** — Low, Medium, High, Urgent with color coding
- **Due Dates** — Set and track deadlines with visual status
- **Task Statistics** — Completion rate visualization

### 🔐 Security & Auth
- **JWT Authentication** — Stateless token-based auth with 7-day expiry
- **bcrypt Password Hashing** — Industry-standard 12-round hashing
- **Rate Limiting** — Express rate limiter on all API routes
- **Helmet.js** — Security headers middleware
- **Protected Routes** — Client-side + server-side route guards

### 🎨 UI/UX
- **Glassmorphism Design** — Dark-first SaaS aesthetic with blur effects
- **Smooth Animations** — CSS keyframes with stagger delays
- **Fully Responsive** — Mobile sidebar with overlay navigation
- **Toast Notifications** — Real-time feedback via react-hot-toast
- **Dark Mode** — Default dark theme (light mode toggle ready)

---

## 🗂️ Project Structure

```
expenzo/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/       # Route handlers (auth, expenses, income, tasks, analytics, profile)
│   │   ├── middleware/        # JWT auth middleware
│   │   ├── models/            # Mongoose schemas (User, Expense, Income, Task)
│   │   ├── routes/            # Express routers
│   │   ├── seeds/             # Demo data seeder
│   │   └── server.js          # Express app entry point
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── login/         # Auth pages
│   │   │   ├── register/
│   │   │   └── dashboard/     # Protected dashboard pages
│   │   │       ├── expenses/
│   │   │       ├── income/
│   │   │       ├── tasks/
│   │   │       ├── analytics/
│   │   │       └── settings/
│   │   ├── lib/
│   │   │   ├── api.ts         # Axios client + API methods
│   │   │   ├── utils.ts       # Helper functions, formatters
│   │   │   └── pdfExport.ts   # jsPDF export utilities
│   │   ├── store/
│   │   │   └── authStore.ts   # Zustand auth state
│   │   └── types/
│   │       └── index.ts       # TypeScript interfaces
│   ├── .env.example
│   └── package.json
│
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/expenzo.git
cd expenzo

# Backend
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret

# Frontend
cd ../frontend
npm install
cp .env.example .env.local
```

### 2. Configure Environment Variables

**Backend `.env`:**
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/expenzo
JWT_SECRET=your_super_secret_jwt_key_min_32_chars
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
```

**Frontend `.env.local`:**
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

### 3. Seed Demo Data (Optional)

```bash
cd backend
npm run seed
```

This creates a demo user with 12 months of realistic expense/income data:
- **Email:** demo@expenzo.com
- **Password:** demo1234

### 4. Start Development Servers

```bash
# Terminal 1 — Backend
cd backend
npm run dev   # Runs on http://localhost:5000

# Terminal 2 — Frontend
cd frontend
npm run dev   # Runs on http://localhost:3000
```

---

## 🐳 Docker (Optional)

```yaml
# docker-compose.yml
version: '3.8'
services:
  mongodb:
    image: mongo:7
    ports: ["27017:27017"]
    volumes: [mongo_data:/data/db]
  
  backend:
    build: ./backend
    ports: ["5000:5000"]
    environment:
      MONGODB_URI: mongodb://mongodb:27017/expenzo
      JWT_SECRET: your_jwt_secret
    depends_on: [mongodb]
  
  frontend:
    build: ./frontend
    ports: ["3000:3000"]
    environment:
      NEXT_PUBLIC_API_URL: http://localhost:5000

volumes:
  mongo_data:
```

---

## 📡 API Documentation

See `docs/API.md` for full API reference.

### Base URL: `http://localhost:5000/api`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | — | Create account |
| POST | `/auth/login` | — | Login, get JWT |
| GET | `/auth/me` | ✓ | Get current user |
| GET | `/expenses` | ✓ | List expenses (paginated) |
| POST | `/expenses` | ✓ | Create expense |
| PUT | `/expenses/:id` | ✓ | Update expense |
| DELETE | `/expenses/:id` | ✓ | Delete expense |
| GET | `/expenses/summary` | ✓ | Category totals |
| GET | `/incomes` | ✓ | List incomes |
| POST | `/incomes` | ✓ | Create income |
| GET | `/tasks` | ✓ | List tasks |
| POST | `/tasks` | ✓ | Create task |
| PUT | `/tasks/:id` | ✓ | Update/complete task |
| GET | `/analytics/overview` | ✓ | Dashboard KPIs |
| GET | `/analytics/monthly` | ✓ | Yearly monthly data |
| GET | `/analytics/categories` | ✓ | Category breakdown |
| GET | `/analytics/recent-transactions` | ✓ | Mixed transactions |
| GET | `/profile` | ✓ | Get profile |
| PUT | `/profile` | ✓ | Update profile |
| PUT | `/profile/change-password` | ✓ | Change password |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + custom glassmorphism |
| State Management | Zustand |
| HTTP Client | Axios |
| Charts | Recharts |
| Animations | CSS Keyframes + Framer Motion ready |
| PDF Export | jsPDF + jsPDF-AutoTable |
| Icons | Lucide React |
| Notifications | React Hot Toast |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Authentication | JWT (jsonwebtoken) |
| Password Hashing | bcryptjs |
| Validation | express-validator |
| Security | Helmet.js + CORS + Rate Limiting |
| Fonts | Syne (Google Fonts) |

---

## 📈 Roadmap

- [ ] AI-powered spending insights (Claude API integration)
- [ ] Bank statement CSV import
- [ ] Multi-currency real-time conversion
- [ ] Recurring expense automation
- [ ] Google OAuth login
- [ ] Email notifications (Nodemailer/Resend)
- [ ] PWA support + mobile app feel
- [ ] Budget categories & sub-limits

---

## 🤝 Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feat/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feat/amazing-feature`
5. Open a Pull Request

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

<p align="center">Built with ❤️ for learning and portfolio purposes</p>
