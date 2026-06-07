# NexCRM — Customer Relationship Management System

**Air University | BSSE VI-B | Full Stack Programming Lab | Spring 2026**

A full-stack CRM system built with the **MERN + Next.js** stack.

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 13, React 18, CSS Modules |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (JSON Web Tokens) + bcryptjs |
| HTTP Client | Axios |
| Notifications | React Hot Toast |
| PDF Generation | PDFKit |

---

## 📁 Project Structure

```
Final_Term_Project_CRM/
├── backend/
│   ├── models/
│   │   ├── User.js          # User schema with password hashing
│   │   ├── Customer.js      # Customer schema
│   │   └── Invoice.js       # Invoice schema with auto-numbering
│   ├── routes/
│   │   ├── auth.js          # Register, login, logout, /me
│   │   ├── customers.js     # Full CRUD + search/filter/stats
│   │   └── invoices.js      # CRUD + PDF generation
│   ├── middleware/
│   │   └── auth.js          # JWT protect middleware
│   ├── server.js            # Express app entry point
│   ├── seed.js              # Database seeder (16 customers)
│   └── package.json
│
└── frontend/
    ├── pages/
    │   ├── index.js         # Redirect to dashboard or login
    │   ├── login.js         # Login page
    │   ├── register.js      # Registration page
    │   ├── dashboard.js     # Main dashboard with stats
    │   ├── customers.js     # Customer management (CRUD + search)
    │   └── invoice.js       # Invoice generation + PDF download
    ├── components/
    │   ├── Layout.js        # Sidebar layout wrapper
    │   ├── withAuth.js      # Protected route HOC
    │   ├── CustomerModal.js # Add/Edit customer modal
    │   └── Chatbot.js       # Rule-based CRM chatbot
    ├── lib/
    │   ├── api.js           # Axios instance + all API calls
    │   └── auth.js          # Auth context (login/logout/user state)
    ├── styles/
    │   └── globals.css      # Full dark theme design system
    └── package.json
```

---

## ⚙️ Setup & Installation

### Prerequisites
- Node.js v16+
- MongoDB (local or MongoDB Atlas)
- npm or yarn

---

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/Full-Stack-Programming-Lab.git
cd Full-Stack-Programming-Lab/Final_Term_Project_CRM
```

---

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file (copy from `.env.example`):

```bash
cp .env.example .env
```

Edit `.env`:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/crm_db
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=7d
```

**Seed the database** (creates admin user + 16 customers):
```bash
npm run seed
```

**Start the backend:**
```bash
npm run dev     # development (with nodemon)
npm start       # production
```

Backend runs at: `http://localhost:5000`

---

### 3. Frontend Setup

```bash
cd ../frontend
npm install
```

Create `.env.local`:
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

**Start the frontend:**
```bash
npm run dev
```

Frontend runs at: `http://localhost:3000`

---

## 🔐 Demo Login Credentials

```
Email:    admin@crm.com
Password: admin123
```

---

## ✅ Features Implemented

### I. Authentication System
- ✅ User registration (name, email, password)
- ✅ Password hashing with bcryptjs (12 rounds)
- ✅ JWT token generation on login/register
- ✅ Protected routes via `withAuth` HOC
- ✅ Logout clears token from localStorage
- ✅ Unauthorized API access blocked (401)

### II. Customer Management (CRUD)
- ✅ Add new customer records
- ✅ View all customers in dashboard table
- ✅ Edit/Update customer information (modal)
- ✅ Delete with confirmation dialog
- ✅ MongoDB schema with validation
- ✅ 16 seeded customer records

### III. Search & Filter
- ✅ Real-time search by name, email, company
- ✅ Filter by status: Lead / Active / Inactive
- ✅ Dynamic results without page reload (debounced)
- ✅ Applied on all 16 records

### IV. Next.js Frontend
- ✅ Login and registration pages (SSR-ready)
- ✅ CRM dashboard with stats cards
- ✅ Add/Edit customer forms (modal)
- ✅ Protected routing system (`withAuth`)
- ✅ Reusable components (Layout, Modal, Chatbot)
- ✅ API integration via Axios with interceptors

### V. Invoice Generation
- ✅ Generate invoice for selected customer
- ✅ Line items with description, qty, unit price
- ✅ Tax %, discount, subtotal, total calculation
- ✅ Date, due date, and notes fields
- ✅ Download as professional PDF (PDFKit)

### VI. Notification System
- ✅ Success toasts on customer creation/update
- ✅ Confirmation messages on delete
- ✅ Error messages for failed operations
- ✅ Toast-based notifications (react-hot-toast)

### VII. Chatbot
- ✅ Rule-based (no external AI API)
- ✅ Commands: `list customers`, `add customer`, `open invoice`, `go to dashboard`, `show stats`, `help`
- ✅ Quick-command chips UI
- ✅ Live data fetching (customer list, stats)

### VIII. UI / Code Quality
- ✅ Dark professional theme with CSS variables
- ✅ Responsive design (sidebar, grid layouts)
- ✅ Modular component structure
- ✅ Consistent naming conventions
- ✅ Well-organized folder structure

---

## 📡 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login, get JWT |
| GET | `/api/auth/me` | Get current user |
| POST | `/api/auth/logout` | Logout |

### Customers (all protected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/customers?search=&status=` | Get all (with search/filter) |
| GET | `/api/customers/stats` | Dashboard stats |
| GET | `/api/customers/:id` | Get single customer |
| POST | `/api/customers` | Create customer |
| PUT | `/api/customers/:id` | Update customer |
| DELETE | `/api/customers/:id` | Delete customer |

### Invoices (all protected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/invoices` | Get all invoices |
| GET | `/api/invoices/:id` | Get single invoice |
| POST | `/api/invoices` | Create invoice |
| GET | `/api/invoices/:id/pdf` | Download PDF |
| DELETE | `/api/invoices/:id` | Delete invoice |

---

## 👨‍💻 Developer

**Student:** [Your Name]  
**Roll No:** [Your Roll No]  
**Class:** BSSE VI-B  
**Subject:** Full Stack Programming Lab  
**Institution:** Air University, Islamabad  
**Semester:** Spring 2026
