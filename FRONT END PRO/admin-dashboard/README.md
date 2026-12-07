# K Fresh Admin Dashboard

A responsive admin portal for managing dairy and cold-pressed oil products, orders and customers.
Built with React, React Router, Tailwind CSS and a `json-server` mock API.

## Features
- Full CRUD over REST (GET, POST, PUT, PATCH, DELETE) for products, customers and orders
- Order search, status filter and inline status updates (PATCH)
- Form validation, loading indicators, empty states and error handling for failed requests
- Overview page with pending orders, delivered revenue and low-stock items
- API calls live in `src/services/`, so a real backend needs only a new base URL

## Run it
```bash
npm install
npm start          # runs json-server on :3001 and Vite on :5173
```
Or run them separately: `npm run api` and `npm run dev`.

## Connect a real backend
Copy `.env.example` to `.env` and change `VITE_API_URL`. No other code changes.

## Project structure
```
src/
  components/   Layout, Modal, ConfirmDialog, Field, status badge, loading/error/empty states
  hooks/        useFetch (useState + useEffect data loading)
  pages/        Dashboard, Products, Orders, Customers
  services/     api.js (fetch wrapper) and per-resource services
db.json         Mock data served by json-server
```
