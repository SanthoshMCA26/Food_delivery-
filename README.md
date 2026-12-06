# QuickBite — Full-Stack Food Delivery Web Application

A clean, beginner-friendly full-stack Food Delivery Web Application built for college and portfolio projects using **HTML5, CSS3, Bootstrap 5, Vanilla JavaScript, Node.js, Express.js, MongoDB, Mongoose, and JWT authentication**.

---

## Features

- **Browse & Filter Restaurants**: Search by name or cuisine (with debouncing), filter by cuisine type, and filter by Pure Veg / Mixed.
- **Interactive Menu Page**: View restaurant details, browse menu items grouped by category, and adjust item quantities inline.
- **Single-Restaurant Cart**: Cart persisted in `localStorage` with automatic enforcement of ordering from one restaurant at a time (prompts before replacing).
- **Authentication & Role-Based Access**: Register and log in using JWT + `bcryptjs` password hashing. Protected routes redirect unauthenticated users or non-admins.
- **Cash-on-Delivery (COD) Checkout**: Delivery address validation, server-side price recalculation, order confirmation, and order history with color-coded status badges.
- **Admin Dashboard**:
  - Add, edit, and delete restaurants (via Bootstrap modals)
  - Select a restaurant and add, edit, or delete its menu items
  - View all customer orders and update order status in real time

---

## Tech Stack

- **Frontend**: HTML5, CSS3, Bootstrap 5.3, Bootstrap Icons, Vanilla JavaScript
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JSON Web Tokens (`jsonwebtoken`) + `bcryptjs`
- **Utilities**: `dotenv`, `cors`

---

## Folder Structure

```text
food-delivery/
├── README.md
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── adminOnly.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Restaurant.js
│   │   ├── MenuItem.js
│   │   └── Order.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── restaurants.js
│   │   ├── menu.js
│   │   └── orders.js
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── server.js
└── frontend/
    ├── index.html
    ├── menu.html
    ├── cart.html
    ├── checkout.html
    ├── login.html
    ├── register.html
    ├── orders.html
    ├── admin.html
    ├── css/
    │   └── style.css
    └── js/
        ├── api.js
        ├── auth.js
        ├── home.js
        ├── menu.js
        ├── cart.js
        ├── checkout.js
        ├── orders.js
        └── admin.js
```

---

## Local Setup Instructions

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [MongoDB](https://www.mongodb.com/try/download/community) running locally OR a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster

### 1. Install Backend Dependencies
```bash
cd food-delivery/backend
npm install
```

### 2. Configure Environment Variables
Create a `.env` file inside `backend/` based on `.env.example`:
```bash
cp .env.example .env
```
Update `backend/.env` with your values:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/food-delivery
JWT_SECRET=your_super_secret_jwt_key_change_me
```

### 3. Seed Sample Data
Populate MongoDB with 1 admin user, 1 demo customer, 5 restaurants, and 30 menu items:
```bash
npm run seed
```

**Seeded Demo Credentials:**
- **Admin**: `admin@quickbite.com` / `admin123`
- **Customer**: `user@quickbite.com` / `user123`

### 4. Start the Application
```bash
npm start
# Or for auto-restart during development:
npm run dev
```
Open your browser and visit: **http://localhost:5000**

*(Express automatically serves the `frontend/` folder as static files alongside the `/api/*` endpoints.)*

---

## REST API Reference

### Auth
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new customer and return JWT |
| `POST` | `/api/auth/login` | Public | Log in and receive JWT + user info |

### Restaurants
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/restaurants` | Public | List restaurants (`?search=`, `?cuisine=`, `?isVeg=`) |
| `GET` | `/api/restaurants/:id` | Public | Get single restaurant details |
| `POST` | `/api/restaurants` | Admin | Create a restaurant |
| `PUT` | `/api/restaurants/:id` | Admin | Update a restaurant |
| `DELETE` | `/api/restaurants/:id` | Admin | Delete a restaurant and its menu items |

### Menu Items
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/menu/:restaurantId` | Public | Get menu items for a restaurant |
| `POST` | `/api/menu` | Admin | Add a menu item |
| `PUT` | `/api/menu/:id` | Admin | Update a menu item |
| `DELETE` | `/api/menu/:id` | Admin | Delete a menu item |

### Orders
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/orders` | User | Place a COD order |
| `GET` | `/api/orders` | User / Admin | Own orders (User) or all orders (Admin) |
| `PUT` | `/api/orders/:id/status` | Admin | Update order status |

---

## Screenshots

> Add screenshots of your running app inside a `screenshots/` folder and link them below:

- **Home & Restaurant Filters**: `![Home Page](screenshots/home.png)`
- **Restaurant Menu & Cart Controls**: `![Menu Page](screenshots/menu.png)`
- **Checkout & Order History**: `![Orders Page](screenshots/orders.png)`
- **Admin Dashboard**: `![Admin Dashboard](screenshots/admin.png)`

---

## Deployment Guide (Render + MongoDB Atlas)

Because the Express backend serves both the REST API and the static `frontend/` folder, you can deploy the entire app as a single **Render Web Service**:

### Step 1: Set Up MongoDB Atlas
1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a new **M0 Free Cluster**.
3. Under **Database Access**, create a database user with a username and password.
4. Under **Network Access**, add `0.0.0.0/0` so Render can connect to your cluster.
5. Click **Connect -> Drivers** and copy your connection string, e.g.:
   `mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/food-delivery?retryWrites=true&w=majority`

### Step 2: Push Code to GitHub
1. Initialize Git in `food-delivery/` (make sure `.env` and `node_modules/` are ignored via `.gitignore`).
2. Push your repository to GitHub.

### Step 3: Deploy on Render
1. Log in to [Render](https://render.com/) and click **New + -> Web Service**.
2. Connect your GitHub repository.
3. Configure the service settings:
   - **Root Directory**: `backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
4. Under **Environment Variables**, add:
   - `MONGO_URI` = your MongoDB Atlas connection string
   - `JWT_SECRET` = a long random secret string
   - `PORT` = `10000` (optional; Render sets `PORT` automatically)
5. Click **Create Web Service**.
6. Once deployed, open the Render **Shell** tab (or run locally once pointing `MONGO_URI` to Atlas) and run `npm run seed` to populate your initial restaurants and admin account.
