const { query, queryOne, execute, isSQLite } = require('../db');

/**
 * Get user's cart items
 */
async function getCart(req, res) {
  try {
    const items = await query(
      `
      SELECT
        ci.id,
        ci.quantity,
        ci.shoe_size,
        ci.color,
        p.id AS product_id,
        p.name AS product_name,
        p.price,
        p.image_url,
        p.stock_quantity
      FROM cart_items ci
      JOIN products p ON p.id = ci.product_id
      WHERE ci.user_id = ?
      ORDER BY ci.updated_at DESC
      `,
      [req.user.id]
    );

    return res.json(items);
  } catch (error) {
    console.error('Cart fetch error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

/**
 * Add item to cart
 */
async function addToCart(req, res) {
  try {
    const { productId, quantity, shoeSize, color } = req.body;

    if (!productId || !quantity || quantity < 1) {
      return res.status(400).json({ message: 'Product and quantity are required' });
    }

    const product = await queryOne(
      'SELECT id, stock_quantity FROM products WHERE id = ? AND is_active = 1',
      [productId]
    );
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const sizeValue = shoeSize || null;
    const colorValue = color || null;
    let existing;

    if (isSQLite) {
      existing = await queryOne(
        `
        SELECT id, quantity
        FROM cart_items
        WHERE user_id = ?
          AND product_id = ?
          AND ((shoe_size IS NULL AND ? IS NULL) OR shoe_size = ?)
          AND ((color IS NULL AND ? IS NULL) OR color = ?)
        `,
        [req.user.id, productId, sizeValue, sizeValue, colorValue, colorValue]
      );
    } else {
      existing = await queryOne(
        'SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ? AND shoe_size <=> ? AND color <=> ?',
        [req.user.id, productId, sizeValue, colorValue]
      );
    }

    if (existing) {
      const newQuantity = existing.quantity + Number(quantity);
      await execute(
        'UPDATE cart_items SET quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [Math.min(newQuantity, product.stock_quantity), existing.id]
      );
    } else {
      await execute(
        `INSERT INTO cart_items (user_id, product_id, quantity, shoe_size, color)
         VALUES (?, ?, ?, ?, ?)`,
        [req.user.id, productId, Math.min(quantity, product.stock_quantity), shoeSize || null, color || null]
      );
    }

    return res.status(201).json({ message: 'Item added to cart' });
  } catch (error) {
    console.error('Cart add error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

/**
 * Update cart item quantity
 */
async function updateCartItem(req, res) {
  try {
    const { quantity } = req.body;
    const cartItemId = Number(req.params.id);

    if (!Number.isInteger(quantity) || quantity < 0) {
      return res.status(400).json({ message: 'Quantity must be a non-negative integer' });
    }

    const cartItem = await queryOne(
      'SELECT ci.id, ci.product_id, p.stock_quantity FROM cart_items ci JOIN products p ON p.id = ci.product_id WHERE ci.id = ? AND ci.user_id = ?',
      [cartItemId, req.user.id]
    );
    
    if (!cartItem) {
      return res.status(404).json({ message: 'Cart item not found' });
    }
    
    if (quantity === 0) {
      await execute('DELETE FROM cart_items WHERE id = ?', [cartItemId]);
    } else {
      await execute(
        'UPDATE cart_items SET quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [Math.min(quantity, cartItem.stock_quantity), cartItemId]
      );
    }
    
    return res.json({ message: 'Cart updated' });
  } catch (error) {
    console.error('Cart update error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

/**
 * Remove item from cart
 */
async function removeFromCart(req, res) {
  try {
    await execute('DELETE FROM cart_items WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    return res.json({ message: 'Item removed from cart' });
  } catch (error) {
    console.error('Cart remove error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart
};

