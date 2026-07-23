# Smart Expense Tracker 💰

A full-stack expense tracker with AI-powered insights using React, Node.js, PostgreSQL, and Google Gemini AI.

## Features
- Manual expense entry with categories, dates, and descriptions
- Dashboard with charts (pie + bar) and category breakdowns
- Filter and search expenses
- AI-generated financial report with:
  - Financial health score
  - Spending pattern analysis
  - Smart saving suggestions
  - Anomaly detection
  - Budget advice

## Tech Stack
- **Frontend**: React 18, Recharts, Lucide Icons
- **Backend**: Node.js, Express
- **Database**: PostgreSQL
- **AI**: Google Gemini 1.5 Flash (or OpenAI GPT-3.5)

---

## Setup Instructions

### 1. PostgreSQL Database
```sql
-- Create the database
CREATE DATABASE expense_tracker;

-- Then run the schema
psql -U postgres -d expense_tracker -f backend/src/db/schema.sql
```

### 2. Backend Setup
```bash
cd backend
npm install

# Copy env file and fill in your values
copy .env.example .env
```

Edit `backend/.env`:
```
PORT=5000
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/expense_tracker
GEMINI_API_KEY=your_gemini_api_key_here
AI_PROVIDER=gemini
```

Get a free Gemini API key: https://aistudio.google.com/app/apikey

```bash
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm start
```

Open http://localhost:3000

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/expenses | List expenses |
| POST | /api/expenses | Add expense |
| PUT | /api/expenses/:id | Update expense |
| DELETE | /api/expenses/:id | Delete expense |
| GET | /api/expenses/summary | Get aggregated summary |
| POST | /api/reports/generate | Generate AI report |
| GET | /api/reports/latest | Get latest report |

## Project Structure
```
Smart Expense Tracker/
├── backend/
│   ├── src/
│   │   ├── db/
│   │   │   ├── index.js        # DB connection pool
│   │   │   └── schema.sql      # Database schema
│   │   ├── routes/
│   │   │   ├── expenses.js     # Expense CRUD
│   │   │   └── reports.js      # AI report generation
│   │   ├── services/
│   │   │   └── aiService.js    # Gemini/OpenAI integration
│   │   └── server.js
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/
    │   │   └── expenseApi.js   # API calls
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   ├── Dashboard.jsx   # Charts & stats
    │   │   ├── ExpenseForm.jsx # Add/Edit expense
    │   │   ├── ExpenseList.jsx # List with search/filter
    │   │   └── AIReport.jsx    # AI insights report
    │   ├── App.jsx
    │   └── index.js
    └── package.json
```
