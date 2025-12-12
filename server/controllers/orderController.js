const dayjs = require('dayjs');
const { initDatabase, query, queryOne, execute } = require('../db');
const emailService = require('../services/emailService');

/**
 * Create new order from cart
 */
async function createOrder(req, res) {
  const db = await initDatabase();
  const connection = db.getConnection ? await db.getConnection() : db;

  try {
    const {
      paymentMethod,
      shippingFullName,
      shippingAddressLine,
      shippingCity,
      shippingPostalCode,
      shippingCountry,
      notes
    } = req.body;

    const cartItems = await query(
      `
      SELECT
        ci.id,
        ci.quantity,
        ci.shoe_size,
        ci.color,
        p.id AS product_id,
        p.name,
        p.price,
        p.stock_quantity
      FROM cart_items ci
      JOIN products p ON p.id = ci.product_id
      WHERE ci.user_id = ?
      `,
      [req.user.id],
      connection
    );

    if (cartItems.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty' });
    }

    await connection.beginTransaction?.();

    for (const item of cartItems) {
      if (item.quantity > item.stock_quantity) {
        throw new Error(`Insufficient stock for ${item.name}`);
      }
    }

    const totalAmount = cartItems.reduce((total, item) => total + Number(item.price) * item.quantity, 0);
    const orderNumber = `RS${dayjs().format('YYYYMMDDHHmmss')}${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

    const orderResult = await execute(
      `
      INSERT INTO orders (
        user_id,
        order_number,
        total_amount,
        payment_method,
        shipping_full_name,
        shipping_address_line,
        shipping_city,
        shipping_postal_code,
        shipping_country,
        notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        req.user.id,
        orderNumber,
        totalAmount.toFixed(2),
        paymentMethod || 'cash_on_delivery',
        shippingFullName || null,
        shippingAddressLine || null,
        shippingCity || null,
        shippingPostalCode || null,
        shippingCountry || null,
        notes || null
      ],
      connection
    );

    for (const item of cartItems) {
      await execute(
        `
        INSERT INTO order_items (
          order_id,
          product_id,
          product_name,
          quantity,
          unit_price,
          shoe_size,
          color
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
        `,
        [
          orderResult.insertId,
          item.product_id,
          item.name,
          item.quantity,
          item.price,
          item.shoe_size || null,
          item.color || null
        ],
        connection
      );

      await execute(
        'UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?',
        [item.quantity, item.product_id],
        connection
      );
    }

    await execute('DELETE FROM cart_items WHERE user_id = ?', [req.user.id], connection);

    if (connection.commit) {
      await connection.commit();
    }

    if (req.user.email) {
      await emailService.sendMail({
        to: req.user.email,
        subject: `Order confirmation ${orderNumber}`,
        html: `<p>Thanks ${req.user.nickname}! Your order total is $${totalAmount.toFixed(2)}.</p>`
      });
    }

    return res.status(201).json({
      message: 'Order created',
      orderNumber
    });
  } catch (error) {
    console.error('Order create error:', error);
    if (connection.rollback) {
      await connection.rollback();
    }
    return res.status(500).json({ message: error.message || 'Failed to create order' });
  } finally {
    if (connection.release) {
      connection.release();
    }
  }
}

/**
 * Get user's orders
 */
async function getOrders(req, res) {
  try {
    const orders = await query(
      `
      SELECT
        o.id,
        o.order_number,
        o.total_amount,
        o.status,
        o.payment_status,
        o.shipping_city,
        o.shipping_country,
        o.created_at
      FROM orders o
      WHERE o.user_id = ?
      ORDER BY o.created_at DESC
      `,
      [req.user.id]
    );

    return res.json(orders);
  } catch (error) {
    console.error('Orders list error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

/**
 * Get order by ID
 */
async function getOrderById(req, res) {
  try {
    const order = await queryOne(
      `
      SELECT
        o.id,
        o.order_number,
        o.total_amount,
        o.status,
        o.payment_status,
        o.created_at,
        o.shipping_full_name,
        o.shipping_address_line,
        o.shipping_city,
        o.shipping_postal_code,
        o.shipping_country,
        o.notes
      FROM orders o
      WHERE o.id = ? AND o.user_id = ?
      `,
      [req.params.id, req.user.id]
    );
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    const items = await query(
      `
      SELECT
        oi.id,
        oi.product_id,
        oi.product_name,
        oi.quantity,
        oi.unit_price,
        oi.shoe_size,
        oi.color
      FROM order_items oi
      WHERE oi.order_id = ?
      `,
      [order.id]
    );

    return res.json({ order, items });
  } catch (error) {
    console.error('Order details error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

module.exports = {
  createOrder,
  getOrders,
  getOrderById
};

