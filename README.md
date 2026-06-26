# Store Rating Platform

A production-ready Full Stack Store Rating Platform built using **React.js (Vite)**, **Node.js (Express.js)**, **MySQL**, **Sequelize ORM**, **JWT Authentication**, and **Tailwind CSS**.

---

## Features

### Role-Based Access
1. **System Administrator**:
   - Manage Users (Add Admin, Store Owner, User; View, Search, Filter, Sort).
   - Manage Stores (Add Store, Allocate Store Owners; View, Search, Sort by Average Rating).
   - View detailed profiles with associated store rating summaries.
2. **Normal User**:
   - Register and Login.
   - View Store list with address, average rating, and user's submitted rating.
   - Search stores by name or address.
   - Submit a rating (1-5 stars) or update an existing rating (only one rating per store per user).
   - Change account password.
3. **Store Owner**:
   - View dashboard showing store average rating and total rating count.
   - Access ratings logs showing reviewer name, email, rating score, and review date.
   - Change account password.

---

## Tech Stack

- **Frontend**: React.js (Vite), React Router DOM (v6), Axios, Tailwind CSS (v3), Context API, Lucide React (for premium dashboard icons).
- **Backend**: Node.js, Express.js, Sequelize ORM, mysql2, JWT, bcryptjs, express-validator.
- **Database**: MySQL.

---

## Directory Structure

```
c:/Store Rating Platform/
├── backend/
│   ├── config/          # Sequelize & Database config (db.js)
│   ├── controllers/     # Controller handlers (auth, user, store, rating, dashboard)
│   ├── middlewares/     # Middlewares (auth, authorize, validate)
│   ├── models/          # Sequelize models (User, Store, Rating, index)
│   ├── routes/          # Express routing (auth, user, store, rating, dashboard)
│   ├── scripts/         # DB seed script (seed.js)
│   ├── .env             # Environment configuration
│   ├── package.json     # Node backend dependencies
│   └── server.js        # Entry server script
├── frontend/
│   ├── src/
│   │   ├── components/  # Shared layouts, Toast, ProtectedRoute, Spinner
│   │   ├── context/     # AuthContext provider
│   │   ├── hooks/       # useAuth hook
│   │   ├── layouts/     # DashboardLayout wrapper
│   │   ├── pages/       # Login, Register, Dashboards, UserDetails, Profile
│   │   ├── services/    # Axios API client (api.js)
│   │   ├── index.css    # Tailwind styling & global animations
│   │   ├── App.jsx      # Router configuration
│   │   └── main.jsx     # Vite client entrypoint
│   ├── index.html       # HTML entry shell (Outfit font config)
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── vite.config.js
│   └── package.json     # Node frontend dependencies
├── package.json         # Root orchestrator package.json
└── README.md            # Detailed documentation
```

---

## Prerequisites

1. **Node.js** (v16.x or higher recommended)
2. **MySQL Server** (running locally on port 3066 or default 3306)

---

## Installation & Setup

Follow these steps to run the application:

### 1. Database & Environment Configuration
1. Open [backend/.env](file:///c:/Store%20Rating%20Platform/backend/.env) and configure your MySQL credentials:
   ```env
   PORT=5000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=store_rating_platform
   JWT_SECRET=super_secret_key_for_store_rating_platform_123!
   JWT_EXPIRES_IN=24h
   ```

### 2. Install Dependencies & Build
Run the following command in the root folder. It will install packages in the root, backend, and frontend folders:
```bash
npm install
```

### 3. Database Initialization & Seeding
Run the seed script in the root directory to check/create the MySQL database, create tables, and populate seed users/stores:
```bash
npm run seed
```

### 4. Run the Application
Start both the backend server and frontend development server concurrently:
```bash
npm run dev
```
- **Frontend URL**: `http://localhost:3000`
- **Backend API URL**: `http://localhost:5000`

---

## Default Login Accounts (Pre-Seeded)

| Role | Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **System Administrator** | `admin@store.com` | `Admin@123` | Can create accounts, stores, and allocate owners. |
| **Store Owner** | `owner1@store.com` | `Owner@123` | Assigned to *Apex Digital Electronics Store*. |
| **Store Owner** | `owner2@store.com` | `Owner@123` | Assigned to *Organic Harvest Fresh Grocers*. |
| **Normal User** | `user1@store.com` | `User@123` | Can rate stores and update ratings. |

---

## SQL Schema Design (Sequelize Auto-Generated)

### `users` Table
- `id` INT AUTO_INCREMENT PRIMARY KEY
- `name` VARCHAR(60) NOT NULL (Constraint: 20-60 characters)
- `email` VARCHAR(255) NOT NULL UNIQUE (Constraint: Valid email format)
- `password` VARCHAR(255) NOT NULL
- `address` VARCHAR(400) NOT NULL (Constraint: Max 400 characters)
- `role` ENUM('admin', 'user', 'owner') DEFAULT 'user'
- `createdAt` DATETIME
- `updatedAt` DATETIME

### `stores` Table
- `id` INT AUTO_INCREMENT PRIMARY KEY
- `name` VARCHAR(60) NOT NULL (Constraint: 3-60 characters)
- `email` VARCHAR(255) NOT NULL (Constraint: Valid email format)
- `address` VARCHAR(400) NOT NULL
- `ownerId` INT FOREIGN KEY REFERENCES `users(id)` (Constraint: One owner per store)
- `createdAt` DATETIME
- `updatedAt` DATETIME

### `ratings` Table
- `id` INT AUTO_INCREMENT PRIMARY KEY
- `userId` INT FOREIGN KEY REFERENCES `users(id)`
- `storeId` INT FOREIGN KEY REFERENCES `stores(id)`
- `rating` INT NOT NULL (Constraint: 1-5 stars)
- `createdAt` DATETIME
- `updatedAt` DATETIME
- *INDEX: UNIQUE KEY (userId, storeId) to enforce single ratings*
