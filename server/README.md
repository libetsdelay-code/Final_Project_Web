# Backend Server Structure

This backend follows a clean, modular architecture with separation of concerns.

## 📁 Directory Structure

```
server/
├── config/              # Configuration files
│   ├── app.js          # App configuration (JWT, ports, etc.)
│   └── cors.js         # CORS configuration
├── controllers/        # Request handlers (business logic)
│   ├── adminController.js
│   ├── authController.js
│   ├── cartController.js
│   ├── contactController.js
│   ├── orderController.js
│   └── productController.js
├── middleware/         # Express middleware
│   ├── auth.js        # Authentication & authorization middleware
│   └── errorHandler.js # Error handling middleware
├── routes/            # API route definitions
│   ├── adminRoutes.js
│   ├── authRoutes.js
│   ├── cartRoutes.js
│   ├── index.js       # Route aggregator
│   ├── orderRoutes.js
│   └── productRoutes.js
├── services/          # Business services
│   ├── databaseService.js # Database schema & seeding
│   └── emailService.js    # Email service
├── utils/             # Utility functions
│   └── helpers.js     # Helper functions (auth, pagination, etc.)
├── app.js             # Express app setup
├── server.js          # Server bootstrap & startup
└── db.js              # Database connection & queries
```

## 🏗️ Architecture Overview

### **Config Layer** (`config/`)
Centralized configuration management:
- `app.js`: Application settings (ports, JWT secrets, etc.)
- `cors.js`: CORS policy configuration

### **Middleware Layer** (`middleware/`)
Express middleware functions:
- `auth.js`: JWT authentication, admin checks, user status validation
- `errorHandler.js`: Global error handling and 404 handling

### **Route Layer** (`routes/`)
API route definitions organized by feature:
- Each route file maps HTTP methods to controller functions
- `index.js` aggregates all routes and mounts them to `/api`

### **Controller Layer** (`controllers/`)
Business logic handlers:
- Process requests, validate input, interact with database
- Return JSON responses
- Handle errors appropriately

### **Service Layer** (`services/`)
Reusable business services:
- `databaseService.js`: Database schema initialization and data seeding
- `emailService.js`: Email sending functionality

### **Utility Layer** (`utils/`)
Shared helper functions:
- `helpers.js`: JWT token handling, user presentation, pagination

## 🔄 Request Flow

1. **Request arrives** → `app.js` (Express app setup)
2. **Routes** → `routes/*.js` (route matching)
3. **Middleware** → `middleware/auth.js` (authentication, if needed)
4. **Controller** → `controllers/*Controller.js` (business logic)
5. **Database** → `db.js` (data access)
6. **Response** → JSON response sent to client

## 🚀 Running the Server

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

## 📝 Adding New Features

### To add a new API endpoint:

1. **Create controller function** in appropriate `controllers/*Controller.js`
2. **Define route** in appropriate `routes/*Routes.js`
3. **Add middleware** if authentication/authorization needed
4. **Test** the endpoint

### Example: Adding a new user profile endpoint

1. Add to `controllers/authController.js`:
```javascript
async function updateProfile(req, res) {
  // ... implementation
}
```

2. Add to `routes/authRoutes.js`:
```javascript
router.put('/profile', authenticateToken, authController.updateProfile);
```

## 🔐 Authentication Flow

1. User registers/logs in → `authController`
2. JWT token created → `helpers.issueAuthCookie()`
3. Token stored in HTTP-only cookie
4. Protected routes use `authenticateToken` middleware
5. Admin routes use `requireAdmin` middleware

## 📊 Database Access

All database queries go through `db.js`:
- `query()`: SELECT queries (returns array)
- `queryOne()`: SELECT single row (returns object or null)
- `execute()`: INSERT/UPDATE/DELETE (returns result object)

## 🛡️ Security Features

- **Helmet.js**: Security headers
- **CORS**: Configurable origin whitelist
- **Rate Limiting**: Prevents abuse (200 requests per 15 min)
- **JWT Authentication**: Secure token-based auth
- **Password Hashing**: bcrypt with 12 rounds
- **SQL Injection Protection**: Parameterized queries

## 📦 Dependencies

- **express**: Web framework
- **mysql2**: MySQL database driver
- **sqlite3**: SQLite database driver (fallback)
- **jsonwebtoken**: JWT token generation/validation
- **bcryptjs**: Password hashing
- **cors**: CORS middleware
- **helmet**: Security headers
- **express-rate-limit**: Rate limiting
- **cookie-parser**: Cookie parsing
- **dotenv**: Environment variables

