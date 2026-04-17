const db = require('../config/db');

const getBooks = async (req, res) => {
  try {
    const { category, search, sort, featured, bestseller, page = 1, limit = 12 } = req.query;
    let query = `SELECT b.*, c.name as category_name, a.name as author_name 
                 FROM books b 
                 LEFT JOIN categories c ON b.category_id = c.id 
                 LEFT JOIN authors a ON b.author_id = a.id WHERE 1=1`;
    const params = [];
    if (category) { query += ' AND b.category_id = ?'; params.push(category); }
    if (search) { query += ' AND (b.title LIKE ? OR a.name LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
    if (featured === 'true') { query += ' AND b.is_featured = TRUE'; }
    if (bestseller === 'true') { query += ' AND b.is_bestseller = TRUE'; }
    if (sort === 'price_asc') query += ' ORDER BY b.price ASC';
    else if (sort === 'price_desc') query += ' ORDER BY b.price DESC';
    else if (sort === 'rating') query += ' ORDER BY b.rating DESC';
    else query += ' ORDER BY b.created_at DESC';
    const offset = (page - 1) * limit;
    query += ` LIMIT ${parseInt(limit)} OFFSET ${offset}`;
    const [books] = await db.query(query, params);
    res.json(books);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getBookById = async (req, res) => {
  try {
    const [books] = await db.query(
      `SELECT b.*, c.name as category_name, a.name as author_name, a.bio as author_bio
       FROM books b LEFT JOIN categories c ON b.category_id = c.id LEFT JOIN authors a ON b.author_id = a.id
       WHERE b.id = ?`, [req.params.id]);
    if (books.length === 0) return res.status(404).json({ message: 'Book not found' });
    const [reviews] = await db.query(
      `SELECT r.*, u.name as user_name FROM reviews r LEFT JOIN users u ON r.user_id = u.id WHERE r.book_id = ? ORDER BY r.created_at DESC`, [req.params.id]);
    res.json({ ...books[0], reviews });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getFeaturedBooks = async (req, res) => {
  try {
    const [books] = await db.query(
      `SELECT b.*, c.name as category_name, a.name as author_name FROM books b
       LEFT JOIN categories c ON b.category_id = c.id LEFT JOIN authors a ON b.author_id = a.id
       WHERE b.is_featured = TRUE LIMIT 8`);
    res.json(books);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const createBook = async (req, res) => {
  try {
    const { title, author_id, category_id, description, price, original_price, stock, pages, publisher, published_year, language, isbn, is_featured, is_bestseller } = req.body;
    const [result] = await db.query(
      `INSERT INTO books (title, author_id, category_id, description, price, original_price, stock, pages, publisher, published_year, language, isbn, is_featured, is_bestseller)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [title, author_id, category_id, description, price, original_price, stock, pages, publisher, published_year, language, isbn, is_featured, is_bestseller]);
    res.status(201).json({ message: 'Book created', id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const updateBook = async (req, res) => {
  try {
    const { title, author_id, category_id, description, price, original_price, stock, is_featured, is_bestseller } = req.body;
    await db.query(
      `UPDATE books SET title=?, author_id=?, category_id=?, description=?, price=?, original_price=?, stock=?, is_featured=?, is_bestseller=? WHERE id=?`,
      [title, author_id, category_id, description, price, original_price, stock, is_featured, is_bestseller, req.params.id]);
    res.json({ message: 'Book updated' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const deleteBook = async (req, res) => {
  try {
    await db.query('DELETE FROM books WHERE id = ?', [req.params.id]);
    res.json({ message: 'Book deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getCategories = async (req, res) => {
  try {
    const [cats] = await db.query('SELECT * FROM categories');
    res.json(cats);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { getBooks, getBookById, getFeaturedBooks, createBook, updateBook, deleteBook, getCategories };
