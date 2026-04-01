# E-Commerce Product Listing

A full-stack mobile application that renders a live product catalogue fetched from a RESTful API and displayed inside a polished React Native interface. Prices are converted from USD to PKR in real time on-device.

---

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Database Schema](#database-schema)
- [API Reference](#api-reference)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Network Resolution](#network-resolution)
- [Screenshots](#screenshots)
- [Author](#author)

---

## Overview

This project demonstrates a clean separation of concerns between a Node.js/Express backend service and a cross-platform React Native (Expo) mobile client.

The backend exposes a single, focused REST endpoint that reads product records from a MySQL database and returns them as JSON. The mobile client dynamically resolves the server host at runtime — eliminating hard-coded IP addresses — then renders each product inside a card UI that includes a product image loaded from a remote URL, a display name, and a live PKR price computed by multiplying the stored USD value against a fixed exchange rate.

**Key capabilities:**

- Live product data served over HTTP from a MySQL database
- Dynamic host resolution supporting Android emulator, iOS Simulator, and physical devices on LAN
- USD-to-PKR currency conversion rendered on the client
- Polished card-based layout with shadow depth and safe-area awareness
- Graceful loading and error states with actionable guidance

---

## Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                        React Native Client                       │
│                        (Expo SDK 54, React 19)                   │
│                                                                  │
│   App.js                                                         │
│   ├── Host resolution  (emulator / simulator / LAN device)       │
│   ├── useEffect → fetch(`http://<host>:5001/products`)           │
│   ├── Loading state    → ActivityIndicator                       │
│   ├── Error state      → descriptive message + hint              │
│   └── Success state    → FlatList of Product Cards               │
│         └── Card: Image | Name | "Official Edition" | PKR price  │
└────────────────────────┬─────────────────────────────────────────┘
                         │  HTTP GET /products
                         │  JSON response
┌────────────────────────▼─────────────────────────────────────────┐
│                        Express REST API                          │
│                        Node.js · Port 5001                       │
│                                                                  │
│   GET /products                                                  │
│   └── SELECT id, name, image, price FROM products ORDER BY id    │
└────────────────────────┬─────────────────────────────────────────┘
                         │  mysql2/promise connection pool
┌────────────────────────▼─────────────────────────────────────────┐
│                        MySQL Database                            │
│                        task_01_ecommerce_listing                 │
│                                                                  │
│   products table                                                 │
│   id | name | image (URL) | price (DECIMAL 10,2)                 │
└──────────────────────────────────────────────────────────────────┘
```

### Request Lifecycle

```
Mobile Client
     │
     │  1. App mounts → useEffect fires
     │  2. Resolves server host (LAN IP / loopback / emulator bridge)
     │  3. GET http://<host>:5001/products
     │
Express Server
     │
     │  4. Receives GET /products
     │  5. Executes SQL: SELECT id, name, image, price FROM products
     │  6. Returns JSON array
     │
Mobile Client
     │
     │  7. Receives JSON array
     │  8. Multiplies price × 278 → formats as PKR with Intl.NumberFormat
     │  9. Renders FlatList of product cards
```

---

## Technology Stack

| Layer | Technology | Version |
|---|---|---|
| Mobile Framework | React Native (Expo) | SDK 54 |
| UI Runtime | React | 19.1.0 |
| Backend Runtime | Node.js | LTS |
| Web Framework | Express | 4.x |
| Database Driver | mysql2/promise | 3.x |
| Database Server | MySQL | 8.x |
| Cross-Origin Policy | cors | 2.8.x |
| Safe Area Handling | react-native-safe-area-context | 5.6.x |

---

## Database Schema

```sql
CREATE DATABASE IF NOT EXISTS task_01_ecommerce_listing;
USE task_01_ecommerce_listing;

CREATE TABLE IF NOT EXISTS products (
  id    INT PRIMARY KEY AUTO_INCREMENT,
  name  VARCHAR(120)   NOT NULL,
  image TEXT           NOT NULL,   -- Remote image URL
  price DECIMAL(10,2)  NOT NULL    -- Stored in USD
);
```

### Seed Data

| id | name | price (USD) |
|----|------|-------------|
| 1 | Galaxy Buds Pro | $199.99 |
| 2 | Galaxy Watch 6 | $349.00 |
| 3 | Galaxy Tab S9 | $799.00 |

---

## API Reference

### `GET /products`

Returns all products ordered by ID ascending.

**Response — 200 OK**

```json
[
  {
    "id": 1,
    "name": "Galaxy Buds Pro",
    "image": "https://images.unsplash.com/...",
    "price": "199.99"
  },
  {
    "id": 2,
    "name": "Galaxy Watch 6",
    "image": "https://images.unsplash.com/...",
    "price": "349.00"
  },
  {
    "id": 3,
    "name": "Galaxy Tab S9",
    "image": "https://images.unsplash.com/...",
    "price": "799.00"
  }
]
```

**Response — 500 Internal Server Error**

```json
{
  "message": "Database error",
  "error": "<MySQL error message>"
}
```

---

## Project Structure

```
01-ecommerce-listing/
│
├── backend/
│   ├── server.js          # Express app, MySQL pool, /products route
│   ├── schema.sql         # DDL: CREATE DATABASE, CREATE TABLE, seed INSERT
│   ├── .env.example       # Environment variable template
│   ├── package.json       # Node.js dependencies (express, cors, mysql2)
│   └── .gitignore
│
└── frontend/
    ├── App.js             # Entire React Native application
    │   ├── Host resolver  # Dynamic IP detection for all environments
    │   ├── formatPKR()    # USD → PKR conversion via Intl.NumberFormat
    │   ├── AppContent     # Data fetch, loading/error/success states, FlatList
    │   └── StyleSheet     # All component styles inline
    ├── app.json           # Expo configuration (name, slug, orientation)
    ├── babel.config.js    # Babel preset for Expo
    ├── package.json       # Expo/React Native dependencies
    └── .gitignore
```

---

## Getting Started

### Prerequisites

| Requirement | Minimum Version |
|---|---|
| Node.js | 18 LTS |
| MySQL Server | 8.0 |
| Expo CLI | Latest (`npm i -g expo-cli`) |
| Expo Go (mobile) | Latest from App Store / Play Store |

---

### 1. Database Setup

Open MySQL and execute the schema file:

```bash
mysql -u root -p < backend/schema.sql
```

This creates the `task_01_ecommerce_listing` database, the `products` table, and inserts the three seed records.

---

### 2. Backend Setup

```bash
cd backend
npm install
```

Copy the environment template and configure it:

```bash
cp .env.example .env
```

Start the API server:

```bash
npm start
# Task 1 API running on 5001
```

Verify the endpoint:

```bash
curl http://localhost:5001/products
```

---

### 3. Frontend Setup

```bash
cd frontend
npm install
expo start
```

Expo will open a QR code in the terminal. Scan it with the **Expo Go** app on your phone, or press:

- `a` — open Android emulator
- `i` — open iOS Simulator
- `w` — open in web browser

---

## Environment Variables

Create `backend/.env` from the provided template before starting the server.

| Variable | Default | Description |
|---|---|---|
| `PORT` | `5001` | Port the Express server listens on |
| `DB_HOST` | `localhost` | MySQL host |
| `DB_USER` | `root` | MySQL username |
| `DB_PASSWORD` | _(empty)_ | MySQL password |
| `DB_NAME` | `task_01_ecommerce_listing` | Target database name |

> **Note:** The current `server.js` uses hard-coded pool configuration for simplicity. For production, replace the pool object with environment variable references via `process.env`.

---

## Network Resolution

The frontend uses a three-tier fallback strategy to determine the API host without requiring manual IP configuration:

```
Priority 1: Constants.expoConfig.hostUri   (Expo SDK injected LAN IP)
     |
     v
Priority 2: NativeModules.SourceCode.scriptURL  (Metro bundler URL)
     |
     v
Priority 3: 'localhost' fallback
```

Once a host is resolved, Android emulator traffic is transparently redirected to `10.0.2.2` (the host loopback alias inside Android's virtual network), while iOS Simulator and web keep `localhost`.

This makes the app work correctly across all four environments — Android emulator, iOS Simulator, physical device on LAN, and Expo web — without any code changes.

---

## Screenshots

> Run the application and capture screenshots here. Replace this section with actual device screenshots to demonstrate the loading state, product listing, and error state.

| Loading State | Product Listing | Error State |
|---|---|---|
| ActivityIndicator centred on screen | FlatList of Galaxy product cards | Red error message with LAN hint |

---

## Author

**Hamid Saleem**
Mobile Application Development — Assignment 3, Task 01
