const express = require('express');
const router = express.Router();
const { getVenues, getVenueById, createVenue, updateVenue, getOwnerVenues, approveVenue, getAllVenuesAdmin } = require('../controllers/venueController');
const { auth, adminOnly, ownerOrAdmin } = require('../middleware/auth');

router.get('/', getVenues);
router.get('/owner/my', auth, getOwnerVenues);
router.get('/admin/all', auth, adminOnly, getAllVenuesAdmin);
router.get('/:id', getVenueById);
router.post('/', auth, ownerOrAdmin, createVenue);
router.put('/:id', auth, ownerOrAdmin, updateVenue);
router.put('/:id/approve', auth, adminOnly, approveVenue);

module.exports = router;
