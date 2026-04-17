const express = require('express');
const router = express.Router();
const { getCart, addToCart, updateCart, removeFromCart, getWishlist, toggleWishlist } = require('../controllers/cartController');
const { auth } = require('../middleware/auth');

router.get('/', auth, getCart);
router.post('/', auth, addToCart);
router.put('/:id', auth, updateCart);
router.delete('/:id', auth, removeFromCart);

router.get('/wishlist', auth, getWishlist);
router.post('/wishlist', auth, toggleWishlist);

module.exports = router;
