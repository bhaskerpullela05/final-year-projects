const express = require('express');
const router = express.Router();
const { createBooking, getMyBookings, getOwnerBookings, updateBookingStatus, cancelBooking, addReview, getAdminStats, getNotifications } = require('../controllers/bookingController');
const { auth, adminOnly } = require('../middleware/auth');

router.post('/', auth, createBooking);
router.get('/my', auth, getMyBookings);
router.get('/owner', auth, getOwnerBookings);
router.get('/admin/stats', auth, adminOnly, getAdminStats);
router.get('/notifications', auth, getNotifications);
router.put('/:id/status', auth, updateBookingStatus);
router.put('/:id/cancel', auth, cancelBooking);
router.post('/review/:venueId', auth, addReview);

module.exports = router;
