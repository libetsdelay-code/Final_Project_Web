const { query, queryOne, execute } = require('../db');

/**
 * Get all users (admin only)
 */
async function getUsers(req, res) {
  try {
    const users = await query(
      `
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
      ORDER BY created_at DESC
      `
    );
    return res.json(users);
  } catch (error) {
    console.error('Admin users list error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

/**
 * Ban/unban user (admin only)
 */
async function toggleUserBan(req, res) {
  try {
    const { isBanned } = req.body;
    await execute(
      'UPDATE users SET is_banned = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [isBanned ? 1 : 0, req.params.id]
    );
    return res.json({ message: `User ${isBanned ? 'banned' : 'unbanned'} successfully` });
  } catch (error) {
    console.error('Admin ban user error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

/**
 * Get all products (admin view)
 */
async function getProducts(req, res) {
  try {
    const products = await query(
      `
      SELECT
        p.id,
        p.category_id,
        p.name,
        p.slug,
        p.description,
        p.price,
        p.stock_quantity,
        p.color,
        p.image_url,
        p.is_active,
        c.name AS category_name
      FROM products p
      JOIN categories c ON c.id = p.category_id
      ORDER BY p.updated_at DESC
      `
    );
    return res.json(products);
  } catch (error) {
    console.error('Admin products list error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

/**
 * Create product (admin only)
 */
async function createProduct(req, res) {
  try {
    const {
      name,
      slug,
      description,
      price,
      stockQuantity,
      color,
      imageUrl,
      categoryId,
      isActive
    } = req.body;

    if (!name || !slug || !price || !categoryId) {
      return res.status(400).json({ message: 'Name, slug, price, and category are required' });
    }

    const result = await execute(
      `
      INSERT INTO products
      (category_id, name, slug, description, price, stock_quantity, color, image_url, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        categoryId,
        name,
        slug,
        description || null,
        price,
        stockQuantity || 0,
        color || null,
        imageUrl || null,
        isActive ? 1 : 0
      ]
    );

    const product = await queryOne('SELECT * FROM products WHERE id = ?', [result.insertId]);
    return res.status(201).json(product);
  } catch (error) {
    console.error('Admin product create error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

/**
 * Update product (admin only)
 */
async function updateProduct(req, res) {
  try {
    const {
      name,
      slug,
      description,
      price,
      stockQuantity,
      color,
      imageUrl,
      categoryId,
      isActive
    } = req.body;

    const product = await queryOne('SELECT id FROM products WHERE id = ?', [req.params.id]);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    await execute(
      `
      UPDATE products
      SET category_id = ?,
          name = ?,
          slug = ?,
          description = ?,
          price = ?,
          stock_quantity = ?,
          color = ?,
          image_url = ?,
          is_active = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
      `,
      [
        categoryId,
        name,
        slug,
        description || null,
        price,
        stockQuantity || 0,
        color || null,
        imageUrl || null,
        isActive ? 1 : 0,
        req.params.id
      ]
    );

    const updated = await queryOne('SELECT * FROM products WHERE id = ?', [req.params.id]);
    return res.json(updated);
  } catch (error) {
    console.error('Admin product update error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

/**
 * Delete product (admin only)
 */
async function deleteProduct(req, res) {
  try {
    await execute('DELETE FROM products WHERE id = ?', [req.params.id]);
    return res.json({ message: 'Product deleted' });
  } catch (error) {
    console.error('Admin product delete error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

module.exports = {
  getUsers,
  toggleUserBan,
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct
};

