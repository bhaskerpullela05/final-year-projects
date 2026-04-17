const db = require('../config/db');

const placeOrder = async (req, res) => {
  try {
    const { shipping_address, payment_method } = req.body;
    const [cartItems] = await db.query(
      `SELECT c.quantity, b.price, b.id as book_id, b.stock FROM cart c JOIN books b ON c.book_id = b.id WHERE c.user_id = ?`,
      [req.user.id]);
    if (cartItems.length === 0) return res.status(400).json({ message: 'Cart is empty' });
    const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const [order] = await db.query(
      `INSERT INTO orders (user_id, total_amount, shipping_address, payment_method) VALUES (?,?,?,?)`,
      [req.user.id, total, shipping_address, payment_method]);
    const orderId = order.insertId;
    for (const item of cartItems) {
      await db.query(`INSERT INTO order_items (order_id, book_id, quantity, price) VALUES (?,?,?,?)`,
        [orderId, item.book_id, item.quantity, item.price]);
      await db.query(`UPDATE books SET stock = stock - ? WHERE id = ?`, [item.quantity, item.book_id]);
    }
    await db.query('DELETE FROM cart WHERE user_id = ?', [req.user.id]);
    res.status(201).json({ message: 'Order placed successfully', orderId });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getMyOrders = async (req, res) => {
  try {
    const [orders] = await db.query(
      `SELECT o.*, GROUP_CONCAT(b.title SEPARATOR ', ') as book_titles
       FROM orders o LEFT JOIN order_items oi ON o.id = oi.order_id LEFT JOIN books b ON oi.book_id = b.id
       WHERE o.user_id = ? GROUP BY o.id ORDER BY o.created_at DESC`, [req.user.id]);
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getOrderById = async (req, res) => {
  try {
    const [orders] = await db.query('SELECT * FROM orders WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (orders.length === 0) return res.status(404).json({ message: 'Order not found' });
    const [items] = await db.query(
      `SELECT oi.*, b.title, b.cover_image FROM order_items oi JOIN books b ON oi.book_id = b.id WHERE oi.order_id = ?`,
      [req.params.id]);
    res.json({ ...orders[0], items });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const [orders] = await db.query(
      `SELECT o.*, u.name as user_name, u.email FROM orders o JOIN users u ON o.user_id = u.id ORDER BY o.created_at DESC`);
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    await db.query('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: 'Order status updated' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const book_id = req.params.bookId;
    await db.query(
      `INSERT INTO reviews (user_id, book_id, rating, comment) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE rating=?, comment=?`,
      [req.user.id, book_id, rating, comment, rating, comment]);
    const [avg] = await db.query('SELECT AVG(rating) as avg_rating, COUNT(*) as count FROM reviews WHERE book_id = ?', [book_id]);
    await db.query('UPDATE books SET rating = ?, rating_count = ? WHERE id = ?', [avg[0].avg_rating, avg[0].count, book_id]);
    res.json({ message: 'Review submitted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getAdminStats = async (req, res) => {
  try {
    const [[totalBooks]] = await db.query('SELECT COUNT(*) as count FROM books');
    const [[totalUsers]] = await db.query('SELECT COUNT(*) as count FROM users');
    const [[totalOrders]] = await db.query('SELECT COUNT(*) as count FROM orders');
    const [[revenue]] = await db.query(`SELECT COALESCE(SUM(total_amount),0) as total FROM orders WHERE status != 'cancelled'`);
    const [recentOrders] = await db.query(
      `SELECT o.id, o.total_amount, o.status, o.created_at, u.name as user_name FROM orders o JOIN users u ON o.user_id = u.id ORDER BY o.created_at DESC LIMIT 5`);
    res.json({ stats: { books: totalBooks.count, users: totalUsers.count, orders: totalOrders.count, revenue: revenue.total }, recentOrders });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const [users] = await db.query('SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { placeOrder, getMyOrders, getOrderById, getAllOrders, updateOrderStatus, addReview, getAdminStats, getAllUsers };
