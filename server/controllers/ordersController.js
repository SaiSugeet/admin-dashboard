// controllers/ordersController.js
import db from '../config/database.js';

/* ===========================
   GET /api/orders
=========================== */
export const getAllOrders = async (req, res) => {
  try {
    const orders = await db.getMany(
      `SELECT 
        o.order_id,
        o.order_number,
        o.customer_id,
        o.order_status,
        o.payment_status,
        o.subtotal,
        o.total_amount,
        o.shipping_address,
        o.created_at,
        o.updated_at,
        CONCAT(c.first_name, ' ', c.last_name) AS customer_name,
        c.email AS customer_email
       FROM orders o
       LEFT JOIN customers c ON o.customer_id = c.customer_id
       ORDER BY o.created_at DESC`
    );

    res.json({ success: true, data: orders });
  } catch (error) {
    console.error('Get all orders error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ===========================
   GET /api/orders/:id
=========================== */
export const getOrderById = async (req, res) => {
  try {
    const order = await db.getOne(
      `SELECT 
        o.*,
        CONCAT(c.first_name, ' ', c.last_name) AS customer_name,
        c.email AS customer_email,
        c.phone AS customer_phone
       FROM orders o
       LEFT JOIN customers c ON o.customer_id = c.customer_id
       WHERE o.order_id = ?`,
      [req.params.id]
    );

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    res.json({ success: true, data: order });
  } catch (error) {
    console.error('Get order by ID error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ===========================
   POST /api/orders
=========================== */
export const createOrder = async (req, res) => {
  try {
    const { customer_id, items, shipping_address, billing_address, coupon_code } = req.body;

    if (!customer_id || !items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Customer and items are required' });
    }

    let subtotal = 0;

    // Validate products and calculate subtotal
    for (const item of items) {
      const product = await db.getOne(
        'SELECT base_price FROM products WHERE product_id = ? AND is_active = TRUE',
        [item.product_id]
      );

      if (!product) {
        return res.status(400).json({ success: false, message: `Product with ID ${item.product_id} not found or inactive` });
      }

      // Check variant stock if variant_id provided
      if (item.variant_id) {
        const variant = await db.getOne(
          'SELECT stock_quantity, price_adjustment FROM product_variants WHERE variant_id = ? AND is_available = TRUE',
          [item.variant_id]
        );

        if (!variant || variant.stock_quantity < item.quantity) {
          return res.status(400).json({ success: false, message: `Insufficient stock for variant ID ${item.variant_id}` });
        }

        subtotal += (product.base_price + variant.price_adjustment) * item.quantity;
      } else {
        subtotal += product.base_price * item.quantity;
      }
    }

    // Generate order number
    const orderNumber = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    // Calculate total (subtotal for now, can add tax/shipping logic)
    const totalAmount = subtotal;

    // Create order
    const orderId = await db.insert(
      `INSERT INTO orders (order_number, customer_id, order_status, payment_status, subtotal, total_amount, shipping_address, billing_address, coupon_code)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [orderNumber, customer_id, 'pending', 'pending', subtotal, totalAmount, shipping_address, billing_address || null, coupon_code || null]
    );

    // Insert order items and update stock
    for (const item of items) {
      const product = await db.getOne(
        'SELECT product_name, base_price FROM products WHERE product_id = ?',
        [item.product_id]
      );

      let unitPrice = product.base_price;
      let variantDetails = null;

      if (item.variant_id) {
        const variant = await db.getOne(
          'SELECT price_adjustment, size, color FROM product_variants WHERE variant_id = ?',
          [item.variant_id]
        );
        unitPrice += variant.price_adjustment;
        variantDetails = `${variant.size || ''} ${variant.color || ''}`.trim();

        // Update variant stock
        await db.update(
          'UPDATE product_variants SET stock_quantity = stock_quantity - ? WHERE variant_id = ?',
          [item.quantity, item.variant_id]
        );
      }

      const itemSubtotal = unitPrice * item.quantity;

      await db.insert(
        `INSERT INTO order_items (order_id, product_id, variant_id, product_name, variant_details, quantity, unit_price, subtotal)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [orderId, item.product_id, item.variant_id || null, product.product_name, variantDetails, item.quantity, unitPrice, itemSubtotal]
      );
    }

    res.status(201).json({ success: true, data: { id: orderId, order_number: orderNumber } });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ===========================
   PATCH /api/orders/:id/status
=========================== */
export const updateOrderStatus = async (req, res) => {
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ success: false, message: 'Status is required' });
  }

  try {
    const affected = await db.update(
      'UPDATE orders SET order_status = ?, updated_at = CURRENT_TIMESTAMP WHERE order_id = ?',
      [status, req.params.id]
    );

    if (!affected) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    res.json({ success: true, message: 'Order status updated successfully' });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ===========================
   DELETE /api/orders/:id
=========================== */
export const deleteOrder = async (req, res) => {
  try {
    // Delete order items first (foreign key constraint)
    await db.deleteRecord(
      'DELETE FROM order_items WHERE order_id = ?',
      [req.params.id]
    );

    // Delete the order
    const affected = await db.deleteRecord(
      'DELETE FROM orders WHERE order_id = ?',
      [req.params.id]
    );

    if (!affected) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    res.json({ success: true, message: 'Order deleted successfully' });
  } catch (error) {
    console.error('Delete order error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};