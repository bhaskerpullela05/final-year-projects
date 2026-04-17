const db = require('../config/db');

const getCart = async (req, res) => {
  try {
    const [items] = await db.query(
      `SELECT c.id, c.quantity, b.id as book_id, b.title, b.price, b.cover_image, b.stock
       FROM cart c JOIN books b ON c.book_id = b.id WHERE c.user_id = ?`, [req.user.id]);
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const addToCart = async (req, res) => {
  try {
    const { book_id, quantity = 1 } = req.body;
    await db.query(
      `INSERT INTO cart (user_id, book_id, quantity) VALUES (?,?,?) ON DUPLICATE KEY UPDATE quantity = quantity + ?`,
      [req.user.id, book_id, quantity, quantity]);
    res.json({ message: 'Added to cart' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const updateCart = async (req, res) => {
  try {
    const { quantity } = req.body;
    if (quantity < 1) {
      await db.query('DELETE FROM cart WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
      return res.json({ message: 'Item removed' });
    }
    await db.query('UPDATE cart SET quantity = ? WHERE id = ? AND user_id = ?', [quantity, req.params.id, req.user.id]);
    res.json({ message: 'Cart updated' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const removeFromCart = async (req, res) => {
  try {
    await db.query('DELETE FROM cart WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    res.json({ message: 'Removed from cart' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getWishlist = async (req, res) => {
  try {
    const [items] = await db.query(
      `SELECT w.id, b.id as book_id, b.title, b.price, b.original_price, b.cover_image, b.rating
       FROM wishlist w JOIN books b ON w.book_id = b.id WHERE w.user_id = ?`, [req.user.id]);
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const toggleWishlist = async (req, res) => {
  try {
    const { book_id } = req.body;
    const [existing] = await db.query('SELECT id FROM wishlist WHERE user_id = ? AND book_id = ?', [req.user.id, book_id]);
    if (existing.length > 0) {
      await db.query('DELETE FROM wishlist WHERE user_id = ? AND book_id = ?', [req.user.id, book_id]);
      return res.json({ message: 'Removed from wishlist', action: 'removed' });
    }
    await db.query('INSERT INTO wishlist (user_id, book_id) VALUES (?,?)', [req.user.id, book_id]);
    res.json({ message: 'Added to wishlist', action: 'added' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { getCart, addToCart, updateCart, removeFromCart, getWishlist, toggleWishlist };
