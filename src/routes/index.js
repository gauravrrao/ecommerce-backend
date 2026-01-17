const express = require('express');
const router = express.Router();

const productController = require('../controllers/productController');
const cartController = require('../controllers/cartController');
const checkoutController = require('../controllers/checkoutController');
const adminController = require('../controllers/adminController');


router.get('/products', productController.getProducts);
router.get('/products/:id', productController.getProduct);


router.post('/cart/add', cartController.addToCart);
router.get('/cart/:userId', cartController.getCart);
router.put('/cart/:userId/item', cartController.updateCartItem);
router.post('/cart/:userId/apply-discount', cartController.applyDiscountCode);
router.delete('/cart/:userId/discount', cartController.removeDiscountCode);


router.post('/checkout', checkoutController.checkout);
router.get('/orders/:userId', checkoutController.getOrderHistory);


router.get('/admin/stats', adminController.getStats);
router.post('/admin/generate-discount', adminController.generateDiscountCode);
router.put('/admin/nth-order', adminController.updateNthOrder);
router.get('/admin/orders', adminController.getAllOrders);

module.exports = router;