# Expense Tracker Web App

A production-ready MERN-stack equivalent Expense Tracker built with **React 19, Vite, Tailwind CSS v4** on the frontend, and **Node.js 20, Express 5, and SQLite (better-sqlite3)** on the backend.

## Features

*   **Authentication**: JWT-based authentication with access tokens stored in memory and refresh tokens in `httpOnly` cookies.
*   **Transactions**: Add, edit, and delete income and expenses. Filter by category, date range, and search notes.
*   **Budgets**: Set monthly spending limits per category. Visual progress bars and toast warnings when approaching or exceeding limits.
*   **Analytics**: Beautiful interactive charts (Pie, Bar, Line) using Recharts to visualize spending habits and balance trends.
*   **Export**: Export transactions to CSV.
*   **Profile**: Update name and upload an avatar (stored as Base64 in the database).
*   **Modern UI**: Glassmorphism aesthetic, default dark mode with a light mode toggle, fully responsive layout.

## Tech Stack

*   **Frontend**: React 19, React Router v7, Vite, Tailwind CSS v4, React Hook Form, Zod, Axios, Recharts, date-fns, react-hot-toast.
*   **Backend**: Node.js, Express 5, better-sqlite3, bcryptjs, jsonwebtoken, express-validator.
*   **Database**: SQLite (No external setup required! The database file is automatically created at `backend/database/expense_tracker.db` on first run).

## Setup Instructions

### 1. Backend Setup

1.  Navigate to the backend directory:
    ```bash
    cd backend
    ```
2.  Install dependencies (if not already installed):
    ```bash
    npm install
    ```
3.  Set up your environment variables. Copy `.env.example` to `.env`:
    ```bash
    cp .env.example .env
    ```
    *Ensure you set secure, random strings for `JWT_SECRET` and `JWT_REFRESH_SECRET`.*
4.  Start the backend server (development mode):
    ```bash
    npm run dev
    ```
    *The server will start on port 5000 and automatically initialize the SQLite database.*

### 2. Frontend Setup

1.  Open a new terminal and navigate to the frontend directory:
    ```bash
    cd frontend
    ```
2.  Install dependencies (if not already installed):
    ```bash
    npm install
    ```
3.  Start the frontend development server:
    ```bash
    npm run dev
    ```
    *The application will be available at `http://localhost:5173`. API requests are automatically proxied to the backend.*

## Architecture Notes

*   **Zero-Config Database**: By using SQLite, you don't need to configure MongoDB or PostgreSQL. Everything is stored locally in a single file, perfect for personal use.
*   **Secure Auth Flow**: The application uses a robust authentication flow. Short-lived access tokens are kept in React state, and long-lived refresh tokens are handled securely via `httpOnly` cookies and validated against a database table.
*   **MVC Backend**: The Express application strictly follows the Model-View-Controller architecture.

Enjoy tracking your expenses!
