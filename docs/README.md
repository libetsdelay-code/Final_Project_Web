# ShoeSprint Running Shoes E-commerce

A full-stack e-commerce platform focused on performance running shoes built with Vue.js, Node.js, and MySQL.

## Project Overview

This project is a complete e-commerce solution for selling premium running shoes. It features a modern web interface, secure authentication, shopping cart functionality, product ratings, and order management. Role-based navigation ensures tailored experiences for guests, runners, and administrators.

## Technology Stack

### Frontend
- **Vue.js 3** - Progressive JavaScript framework
- **Vue Router** - Client-side routing
- **Vuex** - State management
- **Axios** - HTTP client for API communication
- **CSS3** - Modern styling with responsive design

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **MySQL** - Relational database
- **JWT** - JSON Web Tokens for authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing

### Database
- **MySQL** - Primary database
- Tables: users, products, categories, cart_items, orders, order_items

## Features

### User Features
- User registration and authentication with nickname support
- Product browsing with category, price, and text filters plus rating-based sorting
- Shopping cart management with size and color selections
- Checkout flow with order tracking
- Product rating and review submission
- User profile overview with status indicators

### Admin Features
- Product management (create, update, delete, activate/deactivate)
- Order visibility (via user checkout history)
- User management including banning/unbanning accounts

### Security Features
- Password hashing with bcrypt
- JWT-based authentication
- Rate limiting
- Input validation
- CORS protection

## Project Structure

```
running-clothes-ecommerce/
├── client/                 # Vue.js frontend
│   ├── src/
│   │   ├── components/    # Vue components
│   │   ├── views/         # Page components
│   │   ├── router/        # Vue Router configuration
│   │   ├── store/         # Vuex store
│   │   └── services/      # API services
│   └── public/            # Static assets
├── server/                # Node.js backend
│   ├── index.js          # Main server file
│   └── package.json      # Dependencies
├── database/             # Database files
│   └── schema.sql        # Database schema
└── README.md            # This file
```

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MySQL (v8.0 or higher)
- npm or yarn

### Database Setup (MySQL default)

The API now targets MySQL by default.

1. Create the database:
   ```sql
   CREATE DATABASE running_shoes_shop;
   ```

2. Import the schema:
   ```bash
   mysql -h mysql.agh.edu.pl -P 3306 -u colnimax -p colnimax < database/schema.sql
   ```
   Replace the host / credentials above with those supplied by your AGH MySQL panel.

See [`docs/mysql-setup.md`](docs/mysql-setup.md) for a detailed step-by-step walkthrough.

### Backend Setup
1. Navigate to the server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file with your configuration:
```env
# Example: AGH MySQL panel credentials
DB_HOST=mysql.agh.edu.pl
DB_PORT=3306
DB_USER=colnimax
DB_PASSWORD=27CVdEQuWnhbtr5f
DB_NAME=colnimax
JWT_SECRET=your_jwt_secret_key
PORT=3000
NODE_ENV=development
DB_CLIENT=mysql
CLIENT_URLS=http://localhost:8080,http://localhost:5173
```
If you prefer using SQLite for local experimentation set `DB_CLIENT=sqlite` and (optionally) `SQLITE_FILENAME=database/dev.sqlite`.
4. Start the server:
```bash
npm run dev
```

### Frontend Setup
1. Navigate to the client directory:
```bash
cd client
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file:
```env
VUE_APP_API_URL=http://localhost:3000/api
```

4. Start the development server:
```bash
npm run serve
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Products
- `GET /api/products` - Get all products (with pagination and filtering)
- `GET /api/products/:id` - Get product by ID

### Categories
- `GET /api/categories` - Get all categories

### Cart
- `GET /api/cart` - Get user's cart
- `POST /api/cart` - Add item to cart
- `PUT /api/cart/:id` - Update cart item
- `DELETE /api/cart/:id` - Remove item from cart

### Orders
- `POST /api/orders` - Create new order
- `GET /api/orders` - Get user's orders
- `GET /api/orders/:id` - Get order details

## Development

### Running the Full Application
From the root directory:
```bash
npm run dev
```

This will start both the backend server (port 3000) and frontend development server (port 8080).

### Testing
- Backend API can be tested using tools like Postman or curl
- Frontend can be tested in the browser at http://localhost:8080

## Deployment

### Backend Deployment
1. Build the application:
```bash
cd server
npm install --production
```

2. Set environment variables for production
3. Use a process manager like PM2:
```bash
pm2 start index.js --name "running-clothes-api"
```

### Frontend Deployment
1. Build the frontend:
```bash
cd client
npm run build
```

2. Serve the `dist` folder with a web server like Nginx or Apache


## Presentation Notes

### Key Features to Demonstrate
1. User registration and login
2. Product browsing and search
3. Shopping cart functionality
4. Order placement
5. Order tracking
6. Responsive design

### Technical Highlights
- RESTful API design
- JWT authentication
- Database relationships
- Vue.js SPA architecture
- Responsive CSS design

## Future Enhancements

- Payment integration (Stripe, PayPal)
- Email notifications
- Admin dashboard
- Product reviews and ratings
- Wishlist functionality
- Advanced search and filtering
- Mobile app development

## License

MIT License - see LICENSE file for details.

# 1. Créer la base
sudo mysql -e "CREATE DATABASE running_shoes_shop;"

# 2. Importer le schéma dans cette base
sudo mysql running_shoes_shop < database/schema.sql

   sudo mysql running_shoes_shop < database/schema.sql
   ```
   (ou `sudo mysql -u root running_shoes_shop < ...` ; pas besoin de mot de passe si l’auth socket est active)

2. Créer un compte MySQL dédié avec un mot de passe, par exemple :
   ```sql
   CREATE USER 'devuser'@'localhost' IDENTIFIED BY 'DevPassword123!';
   GRANT ALL PRIVILEGES ON running_shoes_shop.* TO 'devuser'@'localhost';
   FLUSH PRIVILEGES;
   ```
   Puis importer :
   ```bash
   mysql -u devuser -p running_shoes_shop < database/schema.sql
   ```
