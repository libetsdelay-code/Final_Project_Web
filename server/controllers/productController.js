const { query, queryOne, execute } = require('../db');
const { buildPagination } = require('../utils/helpers');

/**
 * Get all categories
 */
async function getCategories(req, res) {
  try {
    const categories = await query('SELECT id, name, description, image_url FROM categories ORDER BY name ASC');
    return res.json(categories);
  } catch (error) {
    console.error('Categories error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

/**
 * Get products with filtering and pagination
 */
async function getProducts(req, res) {
  try {
    const { category, search, minPrice, maxPrice, sort } = req.query;
    const { currentPage, perPage, offset } = buildPagination(req.query);

    const filters = ['p.is_active = 1'];
    const params = [];
    
    if (category) {
      filters.push('p.category_id = ?');
      params.push(Number(category));
    }
    
    if (search) {
      filters.push('(LOWER(p.name) LIKE ? OR LOWER(p.description) LIKE ?)');
      const pattern = `%${search.toLowerCase()}%`;
      params.push(pattern, pattern);
    }

    if (minPrice) {
      filters.push('p.price >= ?');
      params.push(Number(minPrice));
    }

    if (maxPrice) {
      filters.push('p.price <= ?');
      params.push(Number(maxPrice));
    }

    const filterClause = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
    const countResult = await queryOne(
      `SELECT COUNT(*) AS total FROM products p ${filterClause}`,
      params
    );

    let orderClause = 'p.created_at DESC';
    if (sort === 'price-asc') orderClause = 'p.price ASC';
    if (sort === 'price-desc') orderClause = 'p.price DESC';
    if (sort === 'rating-desc') orderClause = 'average_rating DESC';

    // MySQL doesn't allow LIMIT/OFFSET as parameters, must be in SQL string
    const safeLimit = Math.max(1, Math.min(100, parseInt(perPage, 10) || 12));
    const safeOffset = Math.max(0, parseInt(offset, 10) || 0);
    
    const products = await query(
      `
      SELECT
        p.id,
        p.name,
        p.slug,
        p.description,
        p.price,
        p.stock_quantity,
        p.color,
        p.image_url,
        c.name AS category_name,
        COALESCE(AVG(r.rating), 0) AS average_rating,
        COUNT(r.id) AS rating_count
      FROM products p
      JOIN categories c ON c.id = p.category_id
      LEFT JOIN product_ratings r ON r.product_id = p.id
      ${filterClause}
      GROUP BY p.id
      ORDER BY ${orderClause}
      LIMIT ${safeLimit} OFFSET ${safeOffset}
      `,
      params
    );

    return res.json({
      products,
      pagination: {
        page: currentPage,
        limit: perPage,
        total: countResult?.total || 0,
        pages: Math.ceil((countResult?.total || 0) / perPage)
      }
    });
  } catch (error) {
    console.error('Products error:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      sqlState: error.sqlState,
      code: error.code
    });
    return res.status(500).json({ 
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}

/**
 * Get single product by ID
 */
async function getProductById(req, res) {
  try {
    const product = await queryOne(
      `
      SELECT
        p.id,
        p.name,
        p.slug,
        p.description,
        p.price,
        p.stock_quantity,
        p.color,
        p.image_url,
        c.id AS category_id,
        c.name AS category_name,
        COALESCE(AVG(r.rating), 0) AS average_rating,
        COUNT(r.id) AS rating_count
      FROM products p
      JOIN categories c ON c.id = p.category_id
      LEFT JOIN product_ratings r ON r.product_id = p.id
      WHERE p.id = ? AND p.is_active = 1
      GROUP BY p.id
      `,
      [req.params.id]
    );
    
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    return res.json(product);
  } catch (error) {
    console.error('Product details error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

/**
 * Submit product rating
 */
async function submitRating(req, res) {
  try {
    const { rating, comment } = req.body;
    const productId = Number(req.params.id);

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be an integer between 1 and 5' });
    }

    const product = await queryOne('SELECT id FROM products WHERE id = ? AND is_active = 1', [productId]);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const existing = await queryOne(
      'SELECT id FROM product_ratings WHERE product_id = ? AND user_id = ?',
      [productId, req.user.id]
    );

    if (existing) {
      await execute(
        'UPDATE product_ratings SET rating = ?, comment = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [rating, comment || null, existing.id]
      );
    } else {
      await execute(
        'INSERT INTO product_ratings (product_id, user_id, rating, comment) VALUES (?, ?, ?, ?)',
        [productId, req.user.id, rating, comment || null]
      );
    }

    const updated = await queryOne(
      `
      SELECT
        COALESCE(AVG(r.rating), 0) AS average_rating,
        COUNT(r.id) AS rating_count
      FROM product_ratings r
      WHERE r.product_id = ?
      `,
      [productId]
    );

    return res.json({
      message: 'Rating saved',
      averageRating: Number(updated.average_rating || 0),
      ratingCount: Number(updated.rating_count || 0)
    });
  } catch (error) {
    console.error('Rating error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

/**
 * Get product ratings
 */
async function getRatings(req, res) {
  try {
    const ratings = await query(
      `
      SELECT
        r.id,
        r.rating,
        r.comment,
        r.created_at,
        u.nickname
      FROM product_ratings r
      JOIN users u ON u.id = r.user_id
      WHERE r.product_id = ?
      ORDER BY r.created_at DESC
      `,
      [req.params.id]
    );

    return res.json(ratings);
  } catch (error) {
    console.error('Fetch ratings error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

module.exports = {
  getCategories,
  getProducts,
  getProductById,
  submitRating,
  getRatings
};

