const db = require('../config/db');

const createBooking = async (req, res) => {
  try {
    const { venue_id, event_name, event_type, guests_count, booking_date, start_time, end_time, special_requests } = req.body;
    const [venue] = await db.query('SELECT * FROM venues WHERE id = ? AND is_approved = TRUE', [venue_id]);
    if (venue.length === 0) return res.status(404).json({ message: 'Venue not found or not available' });
    const [conflict] = await db.query(
      `SELECT id FROM bookings WHERE venue_id = ? AND booking_date = ? AND status NOT IN ('rejected','cancelled') AND ((start_time < ? AND end_time > ?))`,
      [venue_id, booking_date, end_time, start_time]);
    if (conflict.length > 0) return res.status(400).json({ message: 'Venue already booked for this time slot' });
    const total_amount = venue[0].price_per_day;
    const [result] = await db.query(
      `INSERT INTO bookings (venue_id, user_id, event_name, event_type, guests_count, booking_date, start_time, end_time, total_amount, special_requests)
       VALUES (?,?,?,?,?,?,?,?,?,?)`,
      [venue_id, req.user.id, event_name, event_type, guests_count, booking_date, start_time, end_time, total_amount, special_requests]);
    await db.query(`INSERT INTO notifications (user_id, title, message) VALUES (?,?,?)`,
      [venue[0].owner_id, 'New Booking Request', `You have a new booking request for ${venue[0].name} on ${booking_date}`]);
    res.status(201).json({ message: 'Booking request sent', id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getMyBookings = async (req, res) => {
  try {
    const [bookings] = await db.query(
      `SELECT b.*, v.name as venue_name, v.city, v.cover_image FROM bookings b JOIN venues v ON b.venue_id = v.id
       WHERE b.user_id = ? ORDER BY b.created_at DESC`, [req.user.id]);
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getOwnerBookings = async (req, res) => {
  try {
    const [bookings] = await db.query(
      `SELECT b.*, v.name as venue_name, u.name as customer_name, u.email as customer_email, u.phone as customer_phone
       FROM bookings b JOIN venues v ON b.venue_id = v.id JOIN users u ON b.user_id = u.id
       WHERE v.owner_id = ? ORDER BY b.created_at DESC`, [req.user.id]);
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const [booking] = await db.query(
      `SELECT b.*, v.owner_id FROM bookings b JOIN venues v ON b.venue_id = v.id WHERE b.id = ?`, [req.params.id]);
    if (booking.length === 0) return res.status(404).json({ message: 'Booking not found' });
    if (booking[0].owner_id !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ message: 'Not authorized' });
    await db.query('UPDATE bookings SET status = ? WHERE id = ?', [status, req.params.id]);
    await db.query(`INSERT INTO notifications (user_id, title, message) VALUES (?,?,?)`,
      [booking[0].user_id, 'Booking Update', `Your booking status has been updated to: ${status}`]);
    res.json({ message: 'Booking status updated' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const cancelBooking = async (req, res) => {
  try {
    await db.query(`UPDATE bookings SET status = 'cancelled' WHERE id = ? AND user_id = ?`, [req.params.id, req.user.id]);
    res.json({ message: 'Booking cancelled' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const venue_id = req.params.venueId;
    await db.query(
      `INSERT INTO reviews (venue_id, user_id, rating, comment) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE rating=?, comment=?`,
      [venue_id, req.user.id, rating, comment, rating, comment]);
    const [avg] = await db.query('SELECT AVG(rating) as avg_rating, COUNT(*) as count FROM reviews WHERE venue_id = ?', [venue_id]);
    await db.query('UPDATE venues SET rating = ?, rating_count = ? WHERE id = ?', [avg[0].avg_rating, avg[0].count, venue_id]);
    res.json({ message: 'Review submitted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getAdminStats = async (req, res) => {
  try {
    const [[totalVenues]] = await db.query('SELECT COUNT(*) as count FROM venues WHERE is_approved = TRUE');
    const [[totalUsers]] = await db.query('SELECT COUNT(*) as count FROM users');
    const [[totalBookings]] = await db.query('SELECT COUNT(*) as count FROM bookings');
    const [[revenue]] = await db.query(`SELECT COALESCE(SUM(total_amount),0) as total FROM bookings WHERE status = 'confirmed'`);
    const [recentBookings] = await db.query(
      `SELECT b.id, b.booking_date, b.status, b.total_amount, v.name as venue_name, u.name as customer_name
       FROM bookings b JOIN venues v ON b.venue_id = v.id JOIN users u ON b.user_id = u.id ORDER BY b.created_at DESC LIMIT 5`);
    res.json({ stats: { venues: totalVenues.count, users: totalUsers.count, bookings: totalBookings.count, revenue: revenue.total }, recentBookings });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getNotifications = async (req, res) => {
  try {
    const [notifs] = await db.query('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC', [req.user.id]);
    res.json(notifs);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { createBooking, getMyBookings, getOwnerBookings, updateBookingStatus, cancelBooking, addReview, getAdminStats, getNotifications };
