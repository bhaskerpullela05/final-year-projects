const db = require('../config/db');

const getVenues = async (req, res) => {
  try {
    const { type, city, search, min_price, max_price, capacity, sort, page = 1, limit = 12 } = req.query;
    let query = `SELECT v.*, u.name as owner_name FROM venues v JOIN users u ON v.owner_id = u.id WHERE v.is_approved = TRUE AND v.is_available = TRUE`;
    const params = [];
    if (type) { query += ' AND v.type = ?'; params.push(type); }
    if (city) { query += ' AND v.city LIKE ?'; params.push(`%${city}%`); }
    if (search) { query += ' AND (v.name LIKE ? OR v.description LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
    if (min_price) { query += ' AND v.price_per_day >= ?'; params.push(min_price); }
    if (max_price) { query += ' AND v.price_per_day <= ?'; params.push(max_price); }
    if (capacity) { query += ' AND v.capacity >= ?'; params.push(capacity); }
    if (sort === 'price_asc') query += ' ORDER BY v.price_per_day ASC';
    else if (sort === 'price_desc') query += ' ORDER BY v.price_per_day DESC';
    else if (sort === 'rating') query += ' ORDER BY v.rating DESC';
    else query += ' ORDER BY v.created_at DESC';
    const offset = (page - 1) * limit;
    query += ` LIMIT ${parseInt(limit)} OFFSET ${offset}`;
    const [venues] = await db.query(query, params);
    res.json(venues);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getVenueById = async (req, res) => {
  try {
    const [venues] = await db.query(`SELECT v.*, u.name as owner_name, u.phone as owner_phone FROM venues v JOIN users u ON v.owner_id = u.id WHERE v.id = ?`, [req.params.id]);
    if (venues.length === 0) return res.status(404).json({ message: 'Venue not found' });
    const [images] = await db.query('SELECT * FROM venue_images WHERE venue_id = ?', [req.params.id]);
    const [amenities] = await db.query('SELECT * FROM amenities WHERE venue_id = ?', [req.params.id]);
    const [reviews] = await db.query(`SELECT r.*, u.name as user_name FROM reviews r JOIN users u ON r.user_id = u.id WHERE r.venue_id = ? ORDER BY r.created_at DESC`, [req.params.id]);
    res.json({ ...venues[0], images, amenities, reviews });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const createVenue = async (req, res) => {
  try {
    const { name, description, type, address, city, state, pincode, capacity, price_per_hour, price_per_day, amenities } = req.body;
    const [result] = await db.query(
      `INSERT INTO venues (owner_id, name, description, type, address, city, state, pincode, capacity, price_per_hour, price_per_day)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
      [req.user.id, name, description, type, address, city, state, pincode, capacity, price_per_hour, price_per_day]);
    const venueId = result.insertId;
    if (amenities && amenities.length > 0) {
      for (const a of amenities) {
        await db.query('INSERT INTO amenities (venue_id, name) VALUES (?,?)', [venueId, a]);
      }
    }
    res.status(201).json({ message: 'Venue submitted for approval', id: venueId });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const updateVenue = async (req, res) => {
  try {
    const { name, description, type, address, city, state, pincode, capacity, price_per_hour, price_per_day, is_available } = req.body;
    await db.query(
      `UPDATE venues SET name=?, description=?, type=?, address=?, city=?, state=?, pincode=?, capacity=?, price_per_hour=?, price_per_day=?, is_available=? WHERE id=? AND owner_id=?`,
      [name, description, type, address, city, state, pincode, capacity, price_per_hour, price_per_day, is_available, req.params.id, req.user.id]);
    res.json({ message: 'Venue updated' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getOwnerVenues = async (req, res) => {
  try {
    const [venues] = await db.query('SELECT * FROM venues WHERE owner_id = ? ORDER BY created_at DESC', [req.user.id]);
    res.json(venues);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const approveVenue = async (req, res) => {
  try {
    await db.query('UPDATE venues SET is_approved = ? WHERE id = ?', [req.body.approve, req.params.id]);
    res.json({ message: 'Venue approval updated' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getAllVenuesAdmin = async (req, res) => {
  try {
    const [venues] = await db.query(`SELECT v.*, u.name as owner_name FROM venues v JOIN users u ON v.owner_id = u.id ORDER BY v.created_at DESC`);
    res.json(venues);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { getVenues, getVenueById, createVenue, updateVenue, getOwnerVenues, approveVenue, getAllVenuesAdmin };
