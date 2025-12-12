# 🏗️ Project Architecture Cheat Sheet

Complete technical overview of the **Running Shoes E-commerce** project infrastructure, API usage, Vue.js patterns, and how everything connects.

---

## 📋 Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture Diagram](#architecture-diagram)
3. [Frontend Architecture (Vue.js)](#frontend-architecture-vuejs)
4. [Backend Architecture (Node.js/Express)](#backend-architecture-nodejsexpress)
5. [Database Layer](#database-layer)
6. [API Communication Flow](#api-communication-flow)
7. [Authentication & Authorization](#authentication--authorization)
8. [State Management (Vuex)](#state-management-vuex)
9. [Routing (Vue Router)](#routing-vue-router)
10. [Project Structure](#project-structure)
11. [Data Flow Examples](#data-flow-examples)

---

## 🎯 Project Overview

**Tech Stack:**
- **Frontend:** Vue.js 3, Vue Router, Vuex, Axios
- **Backend:** Node.js, Express.js
- **Database:** MySQL (or SQLite for development)
- **Authentication:** JWT (JSON Web Tokens)
- **API Communication:** RESTful API with JSON

**Project Type:** Full-stack E-commerce Application

---

## 🏛️ Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                         BROWSER                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              Vue.js Frontend (Port 8080)            │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐         │  │
│  │  │Components│→ │  Vuex    │→ │  Router  │         │  │
│  │  │  (Views) │  │  Store   │  │  Guards  │         │  │
│  │  └────┬─────┘  └────┬─────┘  └────┬─────┘         │  │
│  │       │              │              │               │  │
│  │       └──────────────┴──────────────┘               │  │
│  │                      │                              │  │
│  │              ┌───────▼───────┐                     │  │
│  │              │   API Service │                     │  │
│  │              │    (Axios)    │                     │  │
│  │              └───────┬───────┘                     │  │
│  └──────────────────────┼──────────────────────────────┘  │
└─────────────────────────┼─────────────────────────────────┘
                          │ HTTP/HTTPS
                          │ (JSON, JWT)
┌─────────────────────────▼─────────────────────────────────┐
│            Express.js Backend (Port 3000)                 │
│  ┌────────────────────────────────────────────────────┐  │
│  │              Middleware Layer                      │  │
│  │  ┌────────┐  ┌────────┐  ┌────────┐  ┌────────┐ │  │
│  │  │  CORS  │→ │ Helmet │→ │ Cookie │→ │  Auth  │ │  │
│  │  │        │  │        │  │Parser  │  │  JWT   │ │  │
│  │  └────────┘  └────────┘  └────────┘  └────────┘ │  │
│  └───────────────────┬───────────────────────────────┘  │
│                      │                                    │
│  ┌───────────────────▼───────────────────────────────┐  │
│  │              API Routes                            │  │
│  │  /api/auth/*  /api/products/*  /api/cart/*  etc. │  │
│  └───────────────────┬───────────────────────────────┘  │
│                      │                                    │
│  ┌───────────────────▼───────────────────────────────┐  │
│  │              Database Layer (db.js)                │  │
│  │     ┌──────────────┐      ┌──────────────┐       │  │
│  │     │   MySQL      │  OR  │   SQLite     │       │  │
│  │     │ (Production) │      │ (Dev Option) │       │  │
│  │     └──────────────┘      └──────────────┘       │  │
│  └───────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────┘
```

---

## 🎨 Frontend Architecture (Vue.js)

### Vue.js Basics in This Project

Vue.js 3 uses the **Composition API** style with Single File Components (`.vue` files).

#### Component Structure
```vue
<template>
  <!-- HTML Template -->
  <div>{{ message }}</div>
</template>

<script>
export default {
  name: 'ComponentName',
  data() {
    return {
      message: 'Hello'
    }
  },
  methods: {
    handleClick() {
      // Handle events
    }
  }
}
</script>

<style>
/* Component styles */
</style>
```

### Key Frontend Directories

#### `client/src/` Structure

```
src/
├── main.js              # Application entry point
├── App.vue              # Root component
├── components/          # Reusable components
│   ├── Navbar.vue      # Navigation bar (appears on all pages)
│   └── Footer.vue      # Footer component
├── views/               # Page-level components (routes)
│   ├── Home.vue
│   ├── Products.vue
│   ├── ProductDetail.vue
│   ├── Cart.vue
│   ├── Login.vue
│   ├── Register.vue
│   ├── Profile.vue
│   ├── Orders.vue
│   ├── Checkout.vue
│   ├── Contact.vue
│   └── admin/          # Admin-only pages
│       ├── AdminDashboard.vue
│       ├── AdminProducts.vue
│       └── AdminUsers.vue
├── router/
│   └── index.js        # Vue Router configuration
├── store/
│   └── index.js        # Vuex store (state management)
└── services/
    └── api.js          # Axios API client
```

### How Vue Components Work

#### 1. **App.vue** (Root Component)
```vue
<template>
  <div id="app">
    <Navbar />           <!-- Always visible -->
    <main>
      <router-view />    <!-- Changes based on route -->
    </main>
    <Footer />           <!-- Always visible -->
  </div>
</template>
```

- **Purpose:** Root wrapper that contains all pages
- **Key Features:**
  - `RouterView`: Dynamically displays different pages based on URL
  - Global components (Navbar, Footer) available on all pages

#### 2. **View Components** (Pages)

Views are loaded by the router based on the URL path:

- `/` → `Home.vue`
- `/products` → `Products.vue`
- `/products/:id` → `ProductDetail.vue`
- `/cart` → `Cart.vue` (requires auth)
- `/login` → `Login.vue`
- `/admin` → `AdminDashboard.vue` (requires admin)

**Example View Component Pattern:**
```vue
<template>
  <div class="products-page">
    <div v-for="product in products" :key="product.id">
      {{ product.name }}
    </div>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex'

export default {
  name: 'Products',
  computed: {
    ...mapState(['products', 'loading'])
  },
  methods: {
    ...mapActions(['fetchProducts'])
  },
  async mounted() {
    await this.fetchProducts()
  }
}
</script>
```

#### 3. **Reusable Components**

Components in `components/` folder can be imported and used anywhere:

```vue
<!-- In any view -->
<template>
  <Navbar />
</template>

<script>
import Navbar from '@/components/Navbar.vue'

export default {
  components: {
    Navbar
  }
}
</script>
```

---

## 🔌 Backend Architecture (Node.js/Express)

### Server Entry Point: `server/index.js`

This is the main backend file containing:
- Express app setup
- Middleware configuration
- All API routes
- Authentication logic
- Database queries

### Middleware Stack (Applied in Order)

```javascript
// 1. Security
app.use(helmet())           // Security headers

// 2. CORS (Cross-Origin Resource Sharing)
app.use(cors({
  origin: allowedOrigins,
  credentials: true
}))

// 3. Body Parsing
app.use(express.json())     // Parse JSON bodies
app.use(cookieParser())     // Parse cookies

// 4. Rate Limiting
app.use(rateLimit(...))     // Prevent abuse

// 5. Routes
app.use('/api/auth', ...)
app.use('/api/products', ...)
// etc.
```

### API Routes Structure

```
/api
├── /auth              # Authentication endpoints
│   ├── POST /register
│   ├── POST /login
│   ├── POST /logout
│   └── GET  /me
├── /products          # Product endpoints
│   ├── GET    /              # List products (with filters)
│   ├── GET    /:id           # Get product details
│   ├── GET    /:id/ratings   # Get product ratings
│   └── POST   /:id/ratings   # Submit rating
├── /categories        # Category endpoints
│   └── GET    /              # List all categories
├── /cart              # Shopping cart endpoints
│   ├── GET    /              # Get user's cart
│   ├── POST   /              # Add item to cart
│   ├── PUT    /:id           # Update cart item
│   └── DELETE /:id           # Remove from cart
├── /orders            # Order endpoints
│   ├── GET    /              # Get user's orders
│   ├── GET    /:id           # Get order details
│   └── POST   /              # Create new order
├── /admin             # Admin endpoints
│   ├── /users
│   │   ├── GET    /          # List all users
│   │   └── PATCH  /:id/ban   # Ban/unban user
│   └── /products
│       ├── GET    /          # List all products
│       ├── POST   /          # Create product
│       ├── PUT    /:id       # Update product
│       └── DELETE /:id       # Delete product
└── /contact           # Contact form
    └── POST   /              # Send message
```

### Authentication Middleware

```javascript
// Public route (no auth required)
app.get('/api/products', async (req, res) => {
  // Anyone can access
})

// Protected route (auth required)
app.get('/api/cart', authenticateToken, async (req, res) => {
  // req.user is available (from JWT)
  // Only authenticated users can access
})

// Admin route (admin only)
app.get('/api/admin/users', authenticateToken, requireAdmin, async (req, res) => {
  // req.user.is_admin must be true
  // Only admins can access
})
```

### Request Flow Example

```
1. Browser sends: GET /api/products?page=1
   ↓
2. Express receives request
   ↓
3. Middleware processes (CORS, body parsing, etc.)
   ↓
4. Route handler executes:
   - Builds SQL query with filters
   - Calls db.query()
   - Returns JSON response
   ↓
5. Browser receives JSON
   ↓
6. Vue component updates state
   ↓
7. UI re-renders
```

---

## 🗄️ Database Layer

### Database Abstraction: `server/db.js`

**Purpose:** Provides a unified interface for MySQL and SQLite.

#### Key Functions

```javascript
// Execute SELECT query (returns array)
const products = await query('SELECT * FROM products')

// Execute SELECT query (returns single row)
const product = await queryOne('SELECT * FROM products WHERE id = ?', [1])

// Execute INSERT/UPDATE/DELETE (returns result object)
const result = await execute('INSERT INTO products ...', [...params])
// result.insertId - new record ID
// result.affectedRows - number of rows affected
```

### Database Connection

**MySQL (Production):**
- Connection pooling (reuses connections)
- Configured via `.env`:
  ```
  DB_CLIENT=mysql
  DB_HOST=localhost
  DB_USER=shopuser
  DB_PASSWORD=...
  DB_NAME=running_shoes_shop
  ```

**SQLite (Development Option):**
- File-based database
- Configured via `.env`:
  ```
  DB_CLIENT=sqlite
  SQLITE_FILENAME=database/dev.sqlite
  ```

### Database Schema

Main tables:
- `users` - User accounts
- `products` - Product catalog
- `categories` - Product categories
- `cart_items` - Shopping cart items
- `orders` - Orders
- `order_items` - Order line items
- `product_ratings` - Product reviews/ratings

---

## 🌐 API Communication Flow

### Axios Service: `client/src/services/api.js`

**Purpose:** Centralized HTTP client for API calls.

#### Configuration

```javascript
const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  withCredentials: true  // Sends cookies (for JWT)
})
```

#### Request/Response Interceptors

**Request Interceptor:**
- Can add auth headers
- Can modify requests before sending

**Response Interceptor:**
- Handles 401 (Unauthorized) errors
- Redirects to login if token expired
- Prevents infinite redirect loops

```javascript
// Auto-redirect on 401
error => {
  if (error.response?.status === 401) {
    localStorage.removeItem('user')
    if (currentPath !== '/login') {
      window.location.href = '/login'
    }
  }
}
```

### API Call Pattern in Vue Components

#### Method 1: Using Vuex Actions (Recommended)

```javascript
// In component
import { mapActions } from 'vuex'

methods: {
  ...mapActions(['fetchProducts']),
  async loadProducts() {
    await this.fetchProducts({ page: 1, category: 1 })
  }
}
```

**Flow:**
```
Component → Vuex Action → API Service → Backend → Database
                ↓
          Update State
                ↓
         Component Reacts
```

#### Method 2: Direct API Calls

```javascript
// In component
import api from '@/services/api'

methods: {
  async loadProducts() {
    const response = await api.get('/products', {
      params: { page: 1, category: 1 }
    })
    this.products = response.data.products
  }
}
```

### API Response Format

```json
{
  "products": [...],
  "pagination": {
    "page": 1,
    "pages": 5,
    "total": 48,
    "limit": 12
  }
}
```

---

## 🔐 Authentication & Authorization

### Authentication Flow

```
1. User enters credentials on /login
   ↓
2. Frontend sends POST /api/auth/login
   ↓
3. Backend verifies credentials
   ↓
4. Backend creates JWT token
   ↓
5. Backend sends JWT in:
   - Response cookie (httpOnly)
   - Response body (for localStorage)
   ↓
6. Frontend stores JWT in localStorage
   ↓
7. Frontend includes JWT in subsequent requests:
   - Cookie (automatically sent)
   - OR Authorization header: "Bearer <token>"
   ↓
8. Backend validates JWT on protected routes
```

### JWT Token Structure

```javascript
{
  userId: 123,
  email: "user@example.com",
  iat: 1234567890,  // Issued at
  exp: 1234567890   // Expires at
}
```

### Role-Based Access Control

**Roles:**
- **Guest** - No authentication (default)
- **User** - Authenticated user
- **Admin** - Authenticated user with `is_admin = true`
- **Banned** - User with `is_banned = true` (restricted access)

**Route Protection:**

```javascript
// In router/index.js
{
  path: '/cart',
  meta: { requiresAuth: true }  // Must be logged in
}

{
  path: '/admin',
  meta: { requiresAuth: true, requiresAdmin: true }  // Must be admin
}
```

**Navigation Guards:**

```javascript
router.beforeEach((to, from, next) => {
  if (to.meta.requiresAuth && !isAuthenticated) {
    return next('/login')
  }
  if (to.meta.requiresAdmin && !isAdmin) {
    return next('/')
  }
  next()
})
```

---

## 📦 State Management (Vuex)

### Vuex Store: `client/src/store/index.js`

**Purpose:** Centralized state management for the entire application.

### Store Structure

```javascript
{
  state: {           // Application state (data)
    user: null,
    products: [],
    cart: [],
    loading: false
  },
  
  mutations: {       // Synchronous state changes
    SET_USER(state, user) {
      state.user = user
    }
  },
  
  actions: {         // Async operations (API calls)
    async login({ commit }, credentials) {
      const { data } = await api.post('/auth/login', credentials)
      commit('SET_USER', data.user)
    }
  },
  
  getters: {         // Computed values from state
    isAuthenticated: state => !!state.user,
    cartItemCount: state => state.cart.reduce(...)
  }
}
```

### State Properties

| Property | Type | Description |
|----------|------|-------------|
| `user` | Object/null | Current logged-in user |
| `products` | Array | List of products |
| `productPagination` | Object | Pagination info |
| `categories` | Array | All categories |
| `cart` | Array | Shopping cart items |
| `orders` | Array | User's orders |
| `loading` | Boolean | Global loading state |
| `error` | String/null | Error message |

### Using Vuex in Components

#### Accessing State

```javascript
// Method 1: mapState
computed: {
  ...mapState(['products', 'user'])
}

// Method 2: Direct access
computed: {
  products() {
    return this.$store.state.products
  }
}
```

#### Calling Actions

```javascript
// Method 1: mapActions
methods: {
  ...mapActions(['fetchProducts']),
  async load() {
    await this.fetchProducts({ page: 1 })
  }
}

// Method 2: Direct dispatch
methods: {
  async load() {
    await this.$store.dispatch('fetchProducts', { page: 1 })
  }
}
```

#### Using Getters

```javascript
// Method 1: mapGetters
computed: {
  ...mapGetters(['isAuthenticated', 'cartItemCount'])
}

// Method 2: Direct access
computed: {
  isAuthenticated() {
    return this.$store.getters.isAuthenticated
  }
}
```

### State Flow Example: Adding to Cart

```
1. User clicks "Add to Cart"
   ↓
2. Component calls: this.$store.dispatch('addToCart', { productId, quantity })
   ↓
3. Vuex Action executes:
   - Calls API: POST /api/cart
   - Backend adds item to database
   ↓
4. Action calls: dispatch('fetchCart')
   - Refreshes cart from backend
   ↓
5. Mutation updates: SET_CART(cart)
   ↓
6. All components using cart state automatically update
   - Navbar shows new cart count
   - Cart page shows new item
```

---

## 🛣️ Routing (Vue Router)

### Router Configuration: `client/src/router/index.js`

**Purpose:** Maps URLs to Vue components.

### Route Definitions

```javascript
const routes = [
  {
    path: '/products',
    name: 'Products',
    component: Products,
    // No meta = public route
  },
  {
    path: '/cart',
    name: 'Cart',
    component: Cart,
    meta: { requiresAuth: true }  // Protected
  },
  {
    path: '/admin',
    name: 'AdminDashboard',
    component: AdminDashboard,
    meta: { 
      requiresAuth: true,
      requiresAdmin: true  // Admin only
    }
  },
  {
    path: '/products/:id',
    name: 'ProductDetail',
    component: ProductDetail,
    props: true  // Pass route params as props
  }
]
```

### Navigation

```javascript
// Programmatic navigation
this.$router.push('/products')
this.$router.push({ name: 'Products' })
this.$router.push({ name: 'ProductDetail', params: { id: 1 } })

// In template
<router-link to="/products">Products</router-link>
<router-link :to="{ name: 'ProductDetail', params: { id: product.id }}">
  View
</router-link>
```

### Route Parameters

```javascript
// URL: /products/123

// In component
export default {
  props: ['id'],  // Receives '123'
  async mounted() {
    await this.fetchProduct(this.id)
  }
}

// Or access via $route
this.$route.params.id  // '123'
this.$route.query.page // ?page=1 → '1'
```

### Navigation Guards

**Global Guard** (applies to all routes):
```javascript
router.beforeEach((to, from, next) => {
  // Check authentication
  // Check permissions
  // Redirect if needed
  next()
})
```

**Per-Route Guard:**
```javascript
{
  path: '/checkout',
  beforeEnter: (to, from, next) => {
    if (!store.getters.isAuthenticated) {
      next('/login')
    } else {
      next()
    }
  }
}
```

---

## 📁 Project Structure

### Complete Directory Tree

```
running-clothes-ecommerce/
├── client/                    # Vue.js Frontend
│   ├── public/
│   │   ├── index.html        # HTML entry point
│   │   └── images/           # Static images
│   ├── src/
│   │   ├── main.js           # App entry point
│   │   ├── App.vue           # Root component
│   │   ├── assets/           # CSS, images
│   │   ├── components/       # Reusable components
│   │   ├── views/            # Page components
│   │   ├── router/           # Vue Router config
│   │   ├── store/            # Vuex store
│   │   └── services/         # API service
│   ├── package.json
│   └── vue.config.js
│
├── server/                    # Node.js Backend
│   ├── index.js              # Main server file
│   ├── db.js                 # Database abstraction
│   ├── .env                  # Environment variables
│   └── package.json
│
├── database/
│   ├── schema.sql            # Database schema
│   └── dev.sqlite            # SQLite file (if used)
│
├── docs/                     # Documentation
├── README.md
└── QUICK-START-GUIDE.md
```

---

## 🔄 Data Flow Examples

### Example 1: Loading Products Page

```
1. User navigates to /products
   ↓
2. Router loads Products.vue component
   ↓
3. Component's mounted() hook fires
   ↓
4. Component calls: this.fetchProducts()
   ↓
5. Vuex action: fetchProducts() executes
   ↓
6. Action calls: api.get('/products', { params: {...} })
   ↓
7. Axios sends HTTP GET to http://localhost:3000/api/products
   ↓
8. Express route handler receives request
   ↓
9. Handler builds SQL query with filters
   ↓
10. Handler calls: db.query(sql, params)
    ↓
11. MySQL executes query
    ↓
12. Results returned to handler
    ↓
13. Handler sends JSON response: { products: [...], pagination: {...} }
    ↓
14. Axios receives response
    ↓
15. Vuex action commits: SET_PRODUCTS(products)
    ↓
16. Store state updates
    ↓
17. Component's computed property products() updates
    ↓
18. Vue re-renders template with new data
```

### Example 2: User Login

```
1. User submits login form
   ↓
2. Component calls: this.$store.dispatch('login', credentials)
   ↓
3. Vuex action sends: POST /api/auth/login
   ↓
4. Backend validates credentials
   ↓
5. Backend creates JWT token
   ↓
6. Backend sends response with user data and token
   ↓
7. Action commits: SET_USER(user)
   ↓
8. User stored in localStorage
   ↓
9. Router guard checks: isAuthenticated = true
   ↓
10. User redirected to intended page (or /)
    ↓
11. Navbar updates to show user menu
    ↓
12. Cart is automatically loaded
```

### Example 3: Adding to Cart

```
1. User clicks "Add to Cart" button
   ↓
2. Component calls: this.$store.dispatch('addToCart', { productId, quantity })
   ↓
3. Action sends: POST /api/cart with { productId, quantity }
   ↓
4. Backend authenticates user (JWT)
   ↓
5. Backend adds/updates cart_item in database
   ↓
6. Action calls: dispatch('fetchCart')
   ↓
7. Fetches updated cart: GET /api/cart
   ↓
8. Backend returns user's cart items
   ↓
9. Action commits: SET_CART(cart)
   ↓
10. Cart state updates
    ↓
11. Navbar cart count badge updates (via getter: cartItemCount)
    ↓
12. Cart page updates (if open)
```

### Example 4: Admin Creating Product

```
1. Admin fills product form in AdminProducts.vue
   ↓
2. Component calls: this.$store.dispatch('createProduct', productData)
   ↓
3. Action sends: POST /api/admin/products
   ↓
4. Router checks: authenticateToken → requireAdmin
   ↓
5. Backend validates admin role
   ↓
6. Backend inserts product into database
   ↓
7. Action calls: dispatch('fetchAdminProducts')
   ↓
8. Action calls: dispatch('fetchProducts') (refresh public list)
   ↓
9. Both admin and public product lists update
```

---

## 🔑 Key Concepts Summary

### Frontend Concepts

| Concept | Purpose | Location |
|---------|---------|----------|
| **Vue Component** | Reusable UI element | `src/components/`, `src/views/` |
| **Vuex Store** | Global state management | `src/store/index.js` |
| **Vue Router** | Client-side routing | `src/router/index.js` |
| **Axios** | HTTP client for API calls | `src/services/api.js` |
| **Computed Properties** | Reactive derived data | `computed: { ... }` |
| **Methods** | Component functions | `methods: { ... }` |
| **Lifecycle Hooks** | Component events (mounted, etc.) | `mounted() { ... }` |

### Backend Concepts

| Concept | Purpose | Location |
|---------|---------|----------|
| **Express App** | HTTP server | `server/index.js` |
| **Middleware** | Request processors | `app.use(...)` |
| **Route Handler** | Endpoint logic | `app.get('/api/...', handler)` |
| **JWT Authentication** | User authentication | `authenticateToken()` |
| **Database Query** | Data operations | `db.js` → `query()`, `queryOne()`, `execute()` |
| **CORS** | Cross-origin requests | `cors()` middleware |

### Data Flow Pattern

```
Component → Action → API → Backend → Database
   ↑                                        ↓
   └────────── State Update ←──────────────┘
```

---

## 🎓 Best Practices Used

1. **Separation of Concerns**
   - Frontend handles UI
   - Backend handles business logic
   - Database handles data storage

2. **Single Source of Truth**
   - Vuex store for global state
   - Components read from store, not duplicate data

3. **Reusability**
   - Components in `components/` folder
   - API service centralizes HTTP calls

4. **Security**
   - JWT for authentication
   - Role-based access control
   - SQL injection prevention (parameterized queries)
   - CORS protection
   - Helmet for security headers

5. **Error Handling**
   - Try-catch blocks in async operations
   - User-friendly error messages
   - Error state in Vuex

6. **Code Organization**
   - Feature-based folder structure
   - Clear naming conventions
   - Consistent patterns

---

## 📚 Quick Reference

### Common Vue.js Patterns

```javascript
// Access store state
this.$store.state.products

// Call store action
this.$store.dispatch('fetchProducts')

// Access getter
this.$store.getters.isAuthenticated

// Navigate programmatically
this.$router.push('/products')

// Access route params
this.$route.params.id
```

### Common API Calls

```javascript
// GET request
const { data } = await api.get('/products', { params: { page: 1 } })

// POST request
const { data } = await api.post('/cart', { productId: 1, quantity: 2 })

// PUT request
await api.put('/cart/123', { quantity: 3 })

// DELETE request
await api.delete('/cart/123')
```

### Common Database Queries

```javascript
// Select multiple rows
const products = await query('SELECT * FROM products WHERE category_id = ?', [1])

// Select single row
const user = await queryOne('SELECT * FROM users WHERE id = ?', [userId])

// Insert
const result = await execute('INSERT INTO products (name, price) VALUES (?, ?)', ['Shoe', 99.99])
const newId = result.insertId

// Update
await execute('UPDATE products SET price = ? WHERE id = ?', [89.99, productId])

// Delete
await execute('DELETE FROM products WHERE id = ?', [productId])
```

---

**🎉 This cheat sheet covers the entire project infrastructure!**

Use this as a reference when working with the codebase, understanding data flows, or explaining the architecture to others.

