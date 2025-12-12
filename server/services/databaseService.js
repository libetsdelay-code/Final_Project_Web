const bcrypt = require('bcryptjs');
const { query, queryOne, execute, isSQLite } = require('../db');
const config = require('../config/app');

/**
 * Get SQL schema statements based on database type
 */
function getSchemaStatements() {
  if (!isSQLite) {
    return [
      `
      CREATE TABLE IF NOT EXISTS users (
        id INT PRIMARY KEY AUTO_INCREMENT,
        email VARCHAR(255) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        nickname VARCHAR(80) NOT NULL,
        first_name VARCHAR(120),
        last_name VARCHAR(120),
        phone VARCHAR(40),
        address_line VARCHAR(255),
        city VARCHAR(120),
        postal_code VARCHAR(40),
        country VARCHAR(120),
        is_admin TINYINT(1) DEFAULT 0,
        is_banned TINYINT(1) DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
      `,
      `
      CREATE TABLE IF NOT EXISTS categories (
        id INT PRIMARY KEY AUTO_INCREMENT,
        name VARCHAR(120) NOT NULL UNIQUE,
        description TEXT,
        image_url VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
      `,
      `
      CREATE TABLE IF NOT EXISTS products (
        id INT PRIMARY KEY AUTO_INCREMENT,
        category_id INT NOT NULL,
        name VARCHAR(255) NOT NULL,
        slug VARCHAR(255) NOT NULL UNIQUE,
        description TEXT,
        price DECIMAL(10,2) NOT NULL,
        stock_quantity INT DEFAULT 0,
        color VARCHAR(80),
        size_guide TEXT,
        image_url VARCHAR(255),
        is_active TINYINT(1) DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES categories(id)
      )
      `,
      `
      CREATE TABLE IF NOT EXISTS product_ratings (
        id INT PRIMARY KEY AUTO_INCREMENT,
        product_id INT NOT NULL,
        user_id INT NOT NULL,
        rating TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
        comment TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY unique_product_user (product_id, user_id),
        CONSTRAINT fk_ratings_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
        CONSTRAINT fk_ratings_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
      `,
      `
      CREATE TABLE IF NOT EXISTS cart_items (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        product_id INT NOT NULL,
        quantity INT NOT NULL,
        shoe_size VARCHAR(20),
        color VARCHAR(80),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY unique_cart_item (user_id, product_id, shoe_size, color),
        CONSTRAINT fk_cart_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        CONSTRAINT fk_cart_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
      )
      `,
      `
      CREATE TABLE IF NOT EXISTS orders (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        order_number VARCHAR(40) NOT NULL UNIQUE,
        total_amount DECIMAL(10,2) NOT NULL,
        status ENUM('pending','paid','shipped','completed','cancelled') DEFAULT 'pending',
        payment_method VARCHAR(40),
        payment_status ENUM('pending','authorized','paid','failed','refunded') DEFAULT 'pending',
        shipping_full_name VARCHAR(160),
        shipping_address_line VARCHAR(255),
        shipping_city VARCHAR(120),
        shipping_postal_code VARCHAR(40),
        shipping_country VARCHAR(120),
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
      `,
      `
      CREATE TABLE IF NOT EXISTS order_items (
        id INT PRIMARY KEY AUTO_INCREMENT,
        order_id INT NOT NULL,
        product_id INT NOT NULL,
        product_name VARCHAR(255) NOT NULL,
        quantity INT NOT NULL,
        unit_price DECIMAL(10,2) NOT NULL,
        shoe_size VARCHAR(20),
        color VARCHAR(80),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
        CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES products(id)
      )
      `
    ];
  }

  return [
    `
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      nickname TEXT NOT NULL,
      first_name TEXT,
      last_name TEXT,
      phone TEXT,
      address_line TEXT,
      city TEXT,
      postal_code TEXT,
      country TEXT,
      is_admin INTEGER DEFAULT 0,
      is_banned INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
    `,
    `
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      description TEXT,
      image_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
    `,
    `
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT,
      price REAL NOT NULL,
      stock_quantity INTEGER DEFAULT 0,
      color TEXT,
      size_guide TEXT,
      image_url TEXT,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
    )
    `,
    `
    CREATE TABLE IF NOT EXISTS product_ratings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
      comment TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE (product_id, user_id),
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
    `,
    `
    CREATE TABLE IF NOT EXISTS cart_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      shoe_size TEXT,
      color TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE (user_id, product_id, shoe_size, color),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    )
    `,
    `
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      order_number TEXT NOT NULL UNIQUE,
      total_amount REAL NOT NULL,
      status TEXT DEFAULT 'pending',
      payment_method TEXT,
      payment_status TEXT DEFAULT 'pending',
      shipping_full_name TEXT,
      shipping_address_line TEXT,
      shipping_city TEXT,
      shipping_postal_code TEXT,
      shipping_country TEXT,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
    `,
    `
    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      product_name TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      unit_price REAL NOT NULL,
      shoe_size TEXT,
      color TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id)
    )
    `
  ];
}

/**
 * Initialize database schema and seed initial data
 */
async function initializeSchema() {
  const statements = getSchemaStatements();
  for (const statement of statements) {
    await execute(statement);
  }

  // Seed categories
  const existingCategories = await queryOne('SELECT COUNT(*) AS count FROM categories');
  if (!existingCategories || existingCategories.count === 0) {
    const seedCategories = [
      {
        name: 'Daily Trainers',
        description: 'Reliable mileage shoes built for everyday comfort.',
        image_url: '/images/categories/daily-trainers.jpg'
      },
      {
        name: 'Race Day',
        description: 'Featherweight footwear engineered for personal bests.',
        image_url: '/images/categories/race-day.jpg'
      },
      {
        name: 'Apparel',
        description: 'Premium race kits and singlets built for speed.',
        image_url: '/images/categories/apparel.jpg'
      },
      {
        name: 'Accessories',
        description: 'Performance eyewear to keep your focus sharp.',
        image_url: '/images/categories/accessories.jpg'
      },
      {
        name: 'Nutrition',
        description: 'Energy solutions to fuel training and race day.',
        image_url: '/images/categories/nutrition.jpg'
      }
    ];

    for (const category of seedCategories) {
      await execute(
        'INSERT INTO categories (name, description, image_url) VALUES (?, ?, ?)',
        [category.name, category.description, category.image_url]
      );
    }
  }

  // Seed products
  const existingProducts = await queryOne('SELECT COUNT(*) AS count FROM products');
  if (!existingProducts || existingProducts.count === 0) {
    const productsToSeed = [
      {
        categoryName: 'Daily Trainers',
        name: 'Nike Pegasus 40',
        slug: 'nike-pegasus-40',
        description: 'Neutral daily trainer with responsive React foam and breathable mesh upper.',
        price: 220.0,
        stock_quantity: 28,
        color: 'White / Black',
        image_url: '/images/products/nike_pegasus.webp'
      },
      {
        categoryName: 'Race Day',
        name: 'Nike Zoom Fly 6',
        slug: 'nike-zoom-fly-6',
        description: 'Carbon-infused race shoe tuned for marathon pace stability.',
        price: 185.0,
        stock_quantity: 18,
        color: 'Volt / Charcoal',
        image_url: '/images/products/zoom_fly6.webp'
      },
      {
        categoryName: 'Race Day',
        name: 'Adidas Adizero Evo SL',
        slug: 'adizero-evo-sl',
        description: 'Ultra-lightweight racer featuring Lightstrike Pro cushioning with snappy toe-off.',
        price: 155.0,
        stock_quantity: 20,
        color: 'Signal Coral',
        image_url: '/images/products/evo_sl.webp'
      },
      {
        categoryName: 'Apparel',
        name: 'Nike Aeroswift Race Singlet',
        slug: 'nike-aeroswift-singlet',
        description: 'Race-ready singlet with targeted ventilation to keep you cool on the finish stretch.',
        price: 275.0,
        stock_quantity: 35,
        color: 'Bright Crimson',
        image_url: '/images/products/aeroswift.webp'
      },
      {
        categoryName: 'Daily Trainers',
        name: 'On Cloudsurfer Men\'s',
        slug: 'on-cloudsurfer-mens',
        description: 'CloudTec Phase™ midsole delivers smooth, rolling transitions with every stride.',
        price: 185.0,
        stock_quantity: 22,
        color: 'Glacier / Alloy',
        image_url: '/images/products/on_mens.webp'
      },
      {
        categoryName: 'Accessories',
        name: 'Oakley Sutro Lite Sweep',
        slug: 'oakley-sutro-lite-sweep',
        description: 'Wraparound sports eyewear offering elite coverage and Prizm road contrast.',
        price: 211.0,
        stock_quantity: 16,
        color: 'Matte Carbon',
        image_url: '/images/products/oakley.webp'
      },
      {
        categoryName: 'Accessories',
        name: 'Oakley Flak 2.0 XL',
        slug: 'oakley-flak-2-xl',
        description: 'Performance sunglasses with interchangeable lenses for any light conditions.',
        price: 234.0,
        stock_quantity: 14,
        color: 'Polished Black',
        image_url: '/images/products/flak.webp'
      },
      {
        categoryName: 'Nutrition',
        name: 'Maurten Drink Mix 320 CAF 100',
        slug: 'maurten-drink-mix-320-caf-100',
        description: 'High carbohydrate hydrogel drink mix delivering 100 mg of caffeine per serving.',
        price: 5.4,
        stock_quantity: 120,
        color: 'Neutral',
        image_url: '/images/products/morten.webp'
      },
      {
        categoryName: 'Nutrition',
        name: 'Maurten Gel 100 CAF 100',
        slug: 'maurten-gel-100-caf-100',
        description: 'Hydrogel energy gel combining 100 mg of caffeine with 25g of fast carbs.',
        price: 6.0,
        stock_quantity: 150,
        color: 'Neutral',
        image_url: '/images/products/gel.webp'
      }
    ];

    for (const product of productsToSeed) {
      const category = await queryOne('SELECT id FROM categories WHERE name = ?', [product.categoryName]);
      if (category) {
        await execute(
          `INSERT INTO products
           (category_id, name, slug, description, price, stock_quantity, color, image_url)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            category.id,
            product.name,
            product.slug,
            product.description,
            product.price,
            product.stock_quantity,
            product.color,
            product.image_url
          ]
        );
      }
    }
  }

  // Seed admin user
  const existingAdmin = await queryOne('SELECT COUNT(*) AS count FROM users WHERE is_admin = 1');
  if (!existingAdmin || existingAdmin.count === 0) {
    const adminPasswordHash = await bcrypt.hash(config.defaultAdminPassword, 12);
    await execute(
      `INSERT INTO users (email, password_hash, nickname, first_name, last_name, is_admin)
       VALUES (?, ?, ?, ?, ?, 1)`,
      [
        config.defaultAdminEmail,
        adminPasswordHash,
        'coach-admin',
        'Coach',
        'Admin'
      ]
    );
  }
}

module.exports = {
  initializeSchema
};

