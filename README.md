# 🎓 Final Year Projects — Setup Guide

## Tech Stack
- **Frontend**: React.js (Vite) + React Router + Axios
- **Backend**: Express.js + JWT Auth + bcryptjs
- **Database**: MySQL (MySQL Workbench)

---

## ⚙️ MySQL Setup (Do this FIRST)

Open **MySQL Workbench** and run each schema file:

```
book-basket/backend/database/schema.sql
exam-ease/backend/database/schema.sql
venue-vault/backend/database/schema.sql
```

This creates databases: `bookbasket`, `examease`, `venuevault`

---

## 📚 Project 1: Book-Basket (Port 5001 / 5173)

### Backend
```bash
cd book-basket/backend
# Edit .env → set DB_PASSWORD if needed
npm run dev
```

### Frontend
```bash
cd book-basket/frontned
npm run dev
```
🌐 Open: http://localhost:5173

---

## 🖥️ Project 2: Exam-Ease (Port 5002 / 5174)

### Backend
```bash
cd exam-ease/backend
npm run dev
```

### Frontend
```bash
cd exam-ease/frontned
npm run dev -- --port 5174
```
🌐 Open: http://localhost:5174

**Demo Accounts** (password: `Admin@123`):
- Admin: admin@examease.com
- Examiner: examiner@examease.com  
- Student: student@examease.com

---

## 🏛️ Project 3: Venue-Vault (Port 5003 / 5175)

### Backend
```bash
cd venue-vault/backend
npm run dev
```

### Frontend
```bash
cd venue-vault/frontned
npm run dev -- --port 5175
```
🌐 Open: http://localhost:5175

**Demo Accounts** (password: `Admin@123`):
- Admin: admin@venuevault.com
- Owner: owner@venuevault.com
- Customer: customer@venuevault.com

---

## 🗂️ Project Structure

```
final-year-project/
├── book-basket/
│   ├── backend/          ← Express API (Port 5001)
│   └── frontned/         ← React App (Port 5173)
├── exam-ease/
│   ├── backend/          ← Express API (Port 5002)
│   └── frontned/         ← React App (Port 5174)
└── venue-vault/
    ├── backend/          ← Express API (Port 5003)
    └── frontned/         ← React App (Port 5175)
```

---

## 📋 Features Summary

### Book-Basket
- Browse, search, filter books by category/price/rating
- Shopping cart & wishlist
- Checkout & order management
- User reviews & ratings
- Admin: Book CRUD, order management, analytics

### Exam-Ease
- Multi-role: Admin, Examiner, Student
- Create exams with MCQ/True-False/Short Answer
- AI Proctoring: tab-switch detection, fullscreen enforcement
- Live timer, auto-submit, randomized questions
- Auto-grading & instant results

### Venue-Vault
- Browse venues by type/city/price/capacity
- Real-time booking with conflict detection
- Owner: Approve/reject bookings, manage listings
- Admin: Venue approval, system analytics
- Reviews & ratings
