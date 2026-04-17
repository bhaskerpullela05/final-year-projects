const express = require('express');
const router = express.Router();
const { placeOrder, getMyOrders, getOrderById, getAllOrders, updateOrderStatus, addReview, getAdminStats, getAllUsers } = require('../controllers/orderController');
const { auth, adminOnly } = require('../middleware/auth');

router.post('/', auth, placeOrder);
router.get('/my', auth, getMyOrders);
router.get('/admin/all', auth, adminOnly, getAllOrders);
router.get('/admin/stats', auth, adminOnly, getAdminStats);
router.get('/admin/users', auth, adminOnly, getAllUsers);
router.get('/:id', auth, getOrderById);
router.put('/:id/status', auth, adminOnly, updateOrderStatus);
router.post('/review/:bookId', auth, addReview);

module.exports = router;
