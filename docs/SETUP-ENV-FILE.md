# Setting Up Environment Variables (.env)

## 🚨 Error: JWT_SECRET is not defined

If you see this error:
```
Error: JWT_SECRET doit être défini dans .env
```

It means the `.env` file is missing or incomplete.

## ✅ Quick Fix

### Step 1: Create `.env` file

In the `server/` directory, create a `.env` file:

```bash
cd server
cp .env.example .env
```

Or create it manually by copying the template below.

### Step 2: Configure Your Values

Edit `server/.env` and update these values:

```env
# REQUIRED: JWT Secret (change this!)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# REQUIRED: Database password
DB_PASSWORD=your-mysql-password-here
```

### Step 3: Restart Server

```bash
npm run dev
```

## 📋 Complete .env Template

```env
# Server
PORT=3000
NODE_ENV=development

# JWT (REQUIRED)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# Database (REQUIRED)
DB_CLIENT=mysql
DB_HOST=localhost
DB_PORT=3306
DB_USER=shopuser
DB_PASSWORD=your-mysql-password-here
DB_NAME=running_shoes_shop

# Admin Account
DEFAULT_ADMIN_EMAIL=admin@shoesprint.com
DEFAULT_ADMIN_PASSWORD=Admin123!

# Email
SUPPORT_EMAIL=support@shoesprint.com

# CORS
CLIENT_URLS=http://localhost:8080,http://localhost:5173
```

## 🔐 Generate Secure JWT Secret

For production, generate a secure random secret:

```bash
# Linux/Mac
openssl rand -base64 32

# Or use Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Then set it in `.env`:
```env
JWT_SECRET=the-generated-secret-here
```

## ⚠️ Important Notes

1. **Never commit `.env` to git** - It's already in `.gitignore`
2. **Change default secrets** - Don't use `development-secret` in production
3. **Keep it secure** - Don't share your `.env` file publicly
4. **Database password** - Use your actual MySQL password

## 🔍 Verify Setup

After creating `.env`, verify it loads correctly:

```bash
cd server
node -e "require('dotenv').config(); console.log('JWT_SECRET:', process.env.JWT_SECRET ? '✅ Set' : '❌ Missing')"
```

## 🐛 Troubleshooting

### Error: "JWT_SECRET is undefined"
- ✅ Check that `.env` exists in `server/` directory
- ✅ Check that `JWT_SECRET=...` line is in the file
- ✅ Make sure there are no spaces around `=`
- ✅ Restart the server after creating `.env`

### Error: "Cannot connect to database"
- ✅ Check `DB_PASSWORD` matches your MySQL password
- ✅ Verify MySQL is running
- ✅ Check `DB_USER`, `DB_HOST`, and `DB_NAME` are correct

### File Not Loading
- ✅ Make sure file is named exactly `.env` (not `.env.txt` or `.env.example`)
- ✅ Make sure file is in `server/` directory (same as `server.js`)
- ✅ Check for syntax errors (no quotes needed around values)

## 📝 Example for Different Environments

### Development (.env)
```env
JWT_SECRET=dev-secret-12345
DB_PASSWORD=mypassword
NODE_ENV=development
```

### Production (.env.production)
```env
JWT_SECRET=super-secure-random-generated-secret-here
DB_PASSWORD=strong-production-password
NODE_ENV=production
```

---

**Quick Reference**: The `.env.example` file in `server/` directory shows all available options.



