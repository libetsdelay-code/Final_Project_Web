# 🚀 Quick Start Guide - All Commands

This guide contains **all commands** you need to set up and run the e-commerce website.

---

## 📋 Table of Contents

1. [MySQL Database Setup](#mysql-database-setup)
   - [MySQL Commands to View Everything](#-mysql-commands-to-view-everything)
2. [Backend Setup & Start](#backend-setup--start)
3. [Frontend Setup & Start](#frontend-setup--start)
4. [Troubleshooting](#troubleshooting)

---

## 🗄️ MySQL Database Setup

### Option 1: Using Local MySQL (localhost)

#### Step 1: Install MySQL (if not already installed)
```bash
sudo apt update
sudo apt install mysql-server
```

#### Step 2: Start MySQL Service
```bash
sudo systemctl start mysql
sudo systemctl enable mysql
```

#### Step 3: Create Database and User
```bash
# Login as root
sudo mysql

# Then run these SQL commands in MySQL:
CREATE DATABASE running_shoes_shop;
CREATE USER 'shopuser'@'localhost' IDENTIFIED BY 'J3ssH3im!';
GRANT ALL PRIVILEGES ON running_shoes_shop.* TO 'shopuser'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

#### Step 4: Import Database Schema
```bash
# From project root directory
mysql -u shopuser -p running_shoes_shop < database/schema.sql
# Enter password: J3ssH3im!
```

#### Step 5: Verify Database
```bash
mysql -u shopuser -p running_shoes_shop -e "SHOW TABLES;"
```

---

### 🔍 MySQL Commands to View Everything

#### Connect to MySQL
```bash
# Local MySQL
mysql -u shopuser -p running_shoes_shop

# AGH MySQL
mysql -h mysql.agh.edu.pl -P 3306 -u colinmax -p colinmax
```

#### View All Tables
```sql
SHOW TABLES;
```

#### View Table Structure
```sql
-- View structure of a specific table
DESCRIBE products;
DESCRIBE categories;
DESCRIBE users;
DESCRIBE orders;
DESCRIBE order_items;
DESCRIBE cart_items;
DESCRIBE product_ratings;

-- Or use this format
SHOW COLUMNS FROM products;
```

#### View All Data in Tables
```sql
-- View all products
SELECT * FROM products;

-- View all categories
SELECT * FROM categories;

-- View all users
SELECT * FROM users;

-- View all orders
SELECT * FROM orders;

-- View all cart items
SELECT * FROM cart_items;

-- View all product ratings
SELECT * FROM product_ratings;
```

#### Count Records in Each Table
```sql
SELECT COUNT(*) AS total_products FROM products;
SELECT COUNT(*) AS total_categories FROM categories;
SELECT COUNT(*) AS total_users FROM users;
SELECT COUNT(*) AS total_orders FROM orders;
SELECT COUNT(*) AS total_cart_items FROM cart_items;
SELECT COUNT(*) AS total_ratings FROM product_ratings;
```

#### View Specific Data (Useful Queries)
```sql
-- View products with categories and ratings
SELECT 
    p.id, 
    p.name, 
    p.price, 
    c.name AS category,
    COALESCE(AVG(r.rating), 0) AS avg_rating
FROM products p
JOIN categories c ON c.id = p.category_id
LEFT JOIN product_ratings r ON r.product_id = p.id
GROUP BY p.id
ORDER BY p.created_at DESC;

-- View orders with user information
SELECT 
    o.id,
    o.order_number,
    u.email,
    o.total_amount,
    o.status,
    o.created_at
FROM orders o
JOIN users u ON u.id = o.user_id
ORDER BY o.created_at DESC;

-- View user cart items
SELECT 
    ci.id,
    u.email,
    p.name AS product_name,
    ci.quantity,
    ci.price
FROM cart_items ci
JOIN users u ON u.id = ci.user_id
JOIN products p ON p.id = ci.product_id;
```

#### Check Current User Information
```sql
-- View all users with their details
SELECT 
    id,
    email,
    nickname,
    first_name,
    last_name,
    is_admin,
    is_banned,
    created_at
FROM users
ORDER BY created_at DESC;

-- Find specific user by email
SELECT 
    id,
    email,
    nickname,
    first_name,
    last_name,
    is_admin,
    is_banned,
    created_at
FROM users
WHERE email = 'user@example.com';

-- View recently registered users
SELECT 
    id,
    email,
    nickname,
    created_at
FROM users
ORDER BY created_at DESC
LIMIT 10;
```

#### Check Current Orders
```sql
-- View all orders with user information
SELECT 
    o.id,
    o.order_number,
    u.email,
    u.nickname,
    o.total_amount,
    o.status,
    o.shipping_address,
    o.created_at
FROM orders o
JOIN users u ON u.id = o.user_id
ORDER BY o.created_at DESC;

-- View recent orders (last 10)
SELECT 
    o.id,
    o.order_number,
    u.email,
    o.total_amount,
    o.status,
    o.created_at
FROM orders o
JOIN users u ON u.id = o.user_id
ORDER BY o.created_at DESC
LIMIT 10;

-- View orders by specific user (replace USER_ID)
SELECT 
    o.id,
    o.order_number,
    o.total_amount,
    o.status,
    o.shipping_address,
    o.created_at
FROM orders o
WHERE o.user_id = USER_ID
ORDER BY o.created_at DESC;

-- View order items for a specific order
SELECT 
    oi.id,
    o.order_number,
    p.name AS product_name,
    oi.quantity,
    oi.price,
    (oi.quantity * oi.price) AS subtotal
FROM order_items oi
JOIN orders o ON o.id = oi.order_id
JOIN products p ON p.id = oi.product_id
WHERE o.id = ORDER_ID;

-- View orders by status
SELECT 
    o.id,
    o.order_number,
    u.email,
    o.total_amount,
    o.status,
    o.created_at
FROM orders o
JOIN users u ON u.id = o.user_id
WHERE o.status = 'pending'
ORDER BY o.created_at DESC;
```

#### Check Products (Selected/Active)
```sql
-- View all active products
SELECT 
    id,
    name,
    price,
    stock_quantity,
    is_active,
    created_at
FROM products
WHERE is_active = 1
ORDER BY created_at DESC;

-- View inactive/hidden products
SELECT 
    id,
    name,
    price,
    stock_quantity,
    is_active,
    created_at
FROM products
WHERE is_active = 0
ORDER BY created_at DESC;

-- View products with low stock (less than 10)
SELECT 
    id,
    name,
    price,
    stock_quantity,
    is_active
FROM products
WHERE stock_quantity < 10 AND is_active = 1
ORDER BY stock_quantity ASC;

-- View most popular products (by order count)
SELECT 
    p.id,
    p.name,
    p.price,
    SUM(oi.quantity) AS total_ordered,
    COUNT(DISTINCT oi.order_id) AS order_count
FROM products p
LEFT JOIN order_items oi ON oi.product_id = p.id
GROUP BY p.id
ORDER BY total_ordered DESC
LIMIT 10;
```

#### Check What's Currently in User Carts
```sql
-- View all active cart items
SELECT 
    ci.id,
    u.email,
    p.name AS product_name,
    p.price AS product_price,
    ci.quantity,
    ci.price AS cart_price,
    ci.created_at
FROM cart_items ci
JOIN users u ON u.id = ci.user_id
JOIN products p ON p.id = ci.product_id
ORDER BY ci.created_at DESC;

-- View cart items for specific user (replace USER_ID)
SELECT 
    ci.id,
    p.name AS product_name,
    p.price AS product_price,
    ci.quantity,
    ci.price AS cart_price,
    (ci.quantity * ci.price) AS subtotal
FROM cart_items ci
JOIN products p ON p.id = ci.product_id
WHERE ci.user_id = USER_ID;

-- View users with items in cart
SELECT 
    u.id,
    u.email,
    COUNT(ci.id) AS cart_item_count,
    SUM(ci.quantity * ci.price) AS cart_total
FROM users u
JOIN cart_items ci ON ci.user_id = u.id
GROUP BY u.id, u.email
ORDER BY cart_total DESC;
```

#### View Database Information
```sql
-- Show current database
SELECT DATABASE();

-- Show all databases
SHOW DATABASES;

-- Show database size
SELECT 
    table_schema AS 'Database',
    ROUND(SUM(data_length + index_length) / 1024 / 1024, 2) AS 'Size (MB)'
FROM information_schema.tables
WHERE table_schema = 'running_shoes_shop'
GROUP BY table_schema;
```

#### View User Privileges
```sql
-- Show current user
SELECT USER();

-- Show privileges for current user
SHOW GRANTS;

-- Show privileges for specific user
SHOW GRANTS FOR 'shopuser'@'localhost';
```

#### Quick MySQL Commands (One-Liners)
```bash
# View all tables (one-line)
mysql -u shopuser -p running_shoes_shop -e "SHOW TABLES;"

# Count products
mysql -u shopuser -p running_shoes_shop -e "SELECT COUNT(*) FROM products;"

# View all products
mysql -u shopuser -p running_shoes_shop -e "SELECT id, name, price FROM products;"

# View all categories
mysql -u shopuser -p running_shoes_shop -e "SELECT * FROM categories;"

# View all users (without passwords)
mysql -u shopuser -p running_shoes_shop -e "SELECT id, email, nickname, is_admin, is_banned, created_at FROM users;"

# View recent orders
mysql -u shopuser -p running_shoes_shop -e "SELECT o.id, o.order_number, u.email, o.total_amount, o.status, o.created_at FROM orders o JOIN users u ON u.id = o.user_id ORDER BY o.created_at DESC LIMIT 10;"

# View active cart items
mysql -u shopuser -p running_shoes_shop -e "SELECT u.email, p.name, ci.quantity, ci.price FROM cart_items ci JOIN users u ON u.id = ci.user_id JOIN products p ON p.id = ci.product_id ORDER BY ci.created_at DESC;"

# View active products
mysql -u shopuser -p running_shoes_shop -e "SELECT id, name, price, stock_quantity FROM products WHERE is_active = 1 ORDER BY created_at DESC;"

# Find user by email
mysql -u shopuser -p running_shoes_shop -e "SELECT id, email, nickname, is_admin, is_banned FROM users WHERE email = 'user@example.com';"

# View database size
mysql -u shopuser -p running_shoes_shop -e "SELECT table_name, ROUND(((data_length + index_length) / 1024 / 1024), 2) AS 'Size (MB)' FROM information_schema.TABLES WHERE table_schema = 'running_shoes_shop';"

# View table structure
mysql -u shopuser -p running_shoes_shop -e "DESCRIBE products;"
```

#### Exit MySQL
```sql
EXIT;
-- or
QUIT;
```

---


---

## 👤 Admin Account Access

### Default Admin Credentials

When the database is initialized, a default admin account is automatically created if no admin exists.

**Default Admin Login:**
- **Email:** `admin@shoesprint.com`
- **Password:** `Admin123!`
- **Nickname:** `coach-admin`

**Default  Login:**
- **Email:** `bobby@gmail.com`
- **Password:** `bobby123!`
- **Nickname:** `coach-admin`

**Default  Login:**
- **Email:** `juju.zivkovic@gmail.com`
- **Password:** `newpassword123!`
- **Nickname:** ''



### Using Admin Account

1. **Login to the website:**
   - Go to http://localhost:8080/login
   - Enter the admin credentials above
   - Click "Login"

2. **Access Admin Dashboard:**
   - After login, navigate to http://localhost:8080/admin
   - You can manage products, users, and view statistics

3. **Change Admin Credentials (Optional):**
   
   You can customize the admin account by setting environment variables in `server/.env`:
   ```env
   DEFAULT_ADMIN_EMAIL=your-admin@email.com
   DEFAULT_ADMIN_PASSWORD=YourSecurePassword123!
   ```
   Then restart the backend server - it will create the admin with your custom credentials.

### Make an Existing User an Admin

If you want to make an existing user an admin, run this MySQL command:

```sql
-- Replace 'user@example.com' with the user's email
UPDATE users 
SET is_admin = 1 
WHERE email = 'user@example.com';
```

### Check Current Admin Users

```sql
-- View all admin users
SELECT 
    id,
    email,
    nickname,
    first_name,
    last_name,
    is_admin,
    created_at
FROM users
WHERE is_admin = 1;
```

Or use one-liner:
```bash
mysql -u shopuser -p running_shoes_shop -e "SELECT id, email, nickname FROM users WHERE is_admin = 1;"
```

### Password Management

**⚠️ Important:** Passwords are hashed using bcrypt and **CANNOT be retrieved** in plain text. If a user forgets their password, you must reset it to a new one.

#### Check if User Exists

```sql
-- Check if a specific user exists
SELECT 
    id,
    email,
    nickname,
    first_name,
    last_name,
    is_admin,
    is_banned,
    created_at
FROM users
WHERE email = 'juju.zivkovic@gmail.com';
```

Or use one-liner:
```bash
mysql -u shopuser -p running_shoes_shop -e "SELECT id, email, nickname, is_admin FROM users WHERE email = 'juju.zivkovic@gmail.com';"
```

#### Reset User Password

Since passwords are hashed, you need to generate a new hash. You can do this by:

**Option 1: Use Node.js to generate bcrypt hash**

```bash
# In the server directory
cd server
node -e "const bcrypt = require('bcryptjs'); bcrypt.hash('newpassword123!', 12).then(hash => console.log(hash));"
```

Then update the password in MySQL:
```sql
-- Replace 'newpassword123!' hash with the output from above command
UPDATE users 
SET password_hash = '$2a$12$YOUR_GENERATED_HASH_HERE'
WHERE email = 'juju.zivkovic@gmail.com';
```

**Option 2: Use the Reset Script (Recommended)**

A password reset script is already available at `server/reset-password.js`.

**Step-by-Step:**

1. **Generate the password hash:**
```bash
cd server
node reset-password.js juju.zivkovic@gmail.com newpassword123!
```

This will output something like:
```
✅ Password hash generated!

Run this SQL command in MySQL:

UPDATE users SET password_hash = '$2a$12$xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx' WHERE email = 'juju.zivkovic@gmail.com';

User juju.zivkovic@gmail.com can now login with password: newpassword123!
```

2. **Run the SQL command in MySQL - Method 1 (Interactive):**
```bash
# Connect to MySQL
mysql -u shopuser -p running_shoes_shop

# Enter your MySQL password when prompted

# Then paste and run the UPDATE command (the one starting with UPDATE users...)
UPDATE users SET password_hash = '$2a$12$...' WHERE email = 'juju.zivkovic@gmail.com';

# Verify it worked
SELECT id, email, nickname FROM users WHERE email = 'juju.zivkovic@gmail.com';

# Exit MySQL
EXIT;
```

3. **Run the SQL command in MySQL - Method 2 (One-liner):**
```bash
# Generate hash and update in one command
cd server
node reset-password.js juju.zivkovic@gmail.com newpassword123! | grep "UPDATE" | mysql -u shopuser -p running_shoes_shop
# Enter MySQL password when prompted
```

4. **Run the SQL command in MySQL - Method 3 (Copy-Paste):**
```bash
# Step 1: Generate the hash
cd server
node reset-password.js juju.zivkovic@gmail.com newpassword123!

# Step 2: Copy the UPDATE command from the output

# Step 3: Run it directly
mysql -u shopuser -p running_shoes_shop -e "UPDATE users SET password_hash = 'PASTE_HASH_HERE' WHERE email = 'juju.zivkovic@gmail.com';"
```

**Example Complete Flow:**
```bash
# Navigate to server directory
cd /home/swank/Downloads/AGH/web/running-clothes-ecommerce/server

# Generate password hash for the user
node reset-password.js juju.zivkovic@gmail.com newpassword123!

# Copy the UPDATE command that appears

# Run it in MySQL (replace PASTE_HASH_HERE with actual hash)
mysql -u shopuser -p running_shoes_shop -e "UPDATE users SET password_hash = 'PASTE_HASH_HERE' WHERE email = 'juju.zivkovic@gmail.com';"

# Verify password was reset
mysql -u shopuser -p running_shoes_shop -e "SELECT id, email, nickname FROM users WHERE email = 'juju.zivkovic@gmail.com';"
```

**Option 3: Quick MySQL Reset (Less Secure - Only for Development)**

For development/testing purposes, you can use a known hash:

```sql
-- Reset password to "password123!" (development only!)
UPDATE users 
SET password_hash = '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYtQJqe7vJK'
WHERE email = 'juju.zivkovic@gmail.com';
```

This hash corresponds to the password: `password123!`

⚠️ **Warning:** Only use this in development! Change it immediately after testing.

#### View All Users and Their Account Status

```sql
-- View all users (passwords are not shown - they're hashed)
SELECT 
    id,
    email,
    nickname,
    first_name,
    last_name,
    is_admin,
    is_banned,
    created_at
FROM users
ORDER BY created_at DESC;
```

Or use one-liner:
```bash
mysql -u shopuser -p running_shoes_shop -e "SELECT id, email, nickname, is_admin, is_banned FROM users ORDER BY created_at DESC;"
```

---

## ⚙️ Backend Setup & Start

### Step 1: Navigate to Server Directory
```bash
cd server
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Create `.env` File

Create `server/.env` file with the following content:


**To create the file:**
```bash
cd server
nano .env

```

### Step 4: Start Backend Server
```bash
npm run dev
```

**You should see:**
```
Server running on port 3000
Environment: development
```

**To stop:** Press `Ctrl+C`

---

## 🎨 Frontend Setup & Start

### Step 1: Navigate to Client Directory
```bash
cd client
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Create `.env` File (Optional)

Create `client/.env` file if it doesn't exist:

```env
VUE_APP_API_URL=http://localhost:3000/api
```

**To create the file:**
```bash
cd client
nano .env
# Paste the content above, save with Ctrl+O, Enter, Ctrl+X
```

### Step 4: Start Frontend Server
```bash
npm run serve
```

**You should see:**
```
App running at:
- Local:   http://localhost:8080/
```

**To stop:** Press `Ctrl+C`

---

## 🔧 Troubleshooting

### Port 3000 Already in Use

**Check what's using port 3000:**
```bash
lsof -ti :3000
```

**Kill the process:**
```bash
kill -9 $(lsof -ti :3000)
```

**Or find and kill manually:**
```bash
lsof -ti :3000
# Note the PID number, then:
kill -9 <PID>
```

### Port 8080 Already in Use

**Check what's using port 8080:**
```bash
lsof -ti :8080
```

**Kill the process:**
```bash
kill -9 $(lsof -ti :8080)
```

### MySQL Connection Error

**Check MySQL is running:**
```bash
sudo systemctl status mysql
```

**Start MySQL if not running:**
```bash
sudo systemctl start mysql
```

**Test MySQL connection:**
```bash
mysql -u shopuser -p running_shoes_shop
# Enter password
```

### Products Not Loading (500 Error)

**Check backend terminal** - it will show the exact error.

**Common fixes:**
1. Restart backend: `Ctrl+C`, then `npm run dev`
2. Verify database has products:
   ```bash
   mysql -u shopuser -p running_shoes_shop -e "SELECT COUNT(*) FROM products;"
   ```
3. Check `.env` file has correct MySQL credentials

### Clear Cache and Restart

**Backend:**
```bash
cd server
rm -rf node_modules
npm install
npm run dev
```

**Frontend:**
```bash
cd client
rm -rf node_modules
npm install
npm run serve
```

---

## 📝 Complete Startup Sequence

### First Time Setup:

```bash
# 1. MySQL Setup (if using local MySQL)
sudo mysql
# Run SQL commands from MySQL Setup section above
EXIT;

mysql -u shopuser -p running_shoes_shop < database/schema.sql

# 2. Backend Setup
cd server
npm install
# Create .env file (see Backend Setup Step 3)
npm run dev
# Keep this terminal open!

# 3. Frontend Setup (in a NEW terminal)
cd client
npm install
# Create .env file (see Frontend Setup Step 3)
npm run serve
```

### Daily Startup:

**Terminal 1 (Backend):**
```bash
cd server
npm run dev
```

**Terminal 2 (Frontend):**
```bash
cd client
npm run serve
```

---

## 🌐 Access the Website

Once both servers are running:

- **Frontend:** http://localhost:8080
- **Backend API:** http://localhost:3000/api

---

## ✅ Quick Verification

**Test Backend:**
```bash
curl http://localhost:3000/api/products
curl http://localhost:3000/api/categories
```

**Test Frontend:**
Open browser: http://localhost:8080

---

## 📚 Additional Notes

- Backend runs on **port 3000**
- Frontend runs on **port 8080**
- Backend must be running before frontend can work
- Keep both terminals open while developing
- Use `npm run dev` for backend (auto-restarts on changes)
- Use `npm run serve` for frontend (auto-reloads on changes)

---

**🎉 You're all set! Happy coding!**

