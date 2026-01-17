const store = require('../models/store');
const { v4: uuidv4 } = require('uuid');

const cartController = {
    addToCart(req, res) {
        try {
            const { userId, productId, quantity = 1 } = req.body;
            
            if (!userId || !productId) {
                return res.status(400).json({ error: 'userId and productId are required' });
            }

            const product = store.getProductById(parseInt(productId));
            if (!product) {
                return res.status(404).json({ error: 'Product not found' });
            }

            const cart = store.getOrCreateCart(userId);
            const existingItemIndex = cart.items.findIndex(item => item.productId === productId);

            if (existingItemIndex > -1) {
                cart.items[existingItemIndex].quantity += quantity;
            } else {
                cart.items.push({
                    productId,
                    name: product.name,
                    price: product.price,
                    quantity,
                    itemTotal: product.price * quantity
                });
            }

            cart.subtotal = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            cart.totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
            
            if (cart.discountCode) {
                const discountValidation = store.validateDiscountCode(cart.discountCode);
                if (discountValidation.isValid) {
                    cart.discountAmount = cart.subtotal * (discountValidation.discountPercent / 100);
                    cart.total = cart.subtotal - cart.discountAmount;
                } else {
                    cart.discountCode = null;
                    cart.discountAmount = 0;
                    cart.total = cart.subtotal;
                }
            } else {
                cart.total = cart.subtotal;
            }

            store.updateCart(userId, cart);
            
            res.json({
                success: true,
                cart,
                message: 'Item added to cart successfully'
            });

        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    getCart(req, res) {
        try {
            const { userId } = req.params;
            const cart = store.getOrCreateCart(userId);
            res.json({ success: true, cart });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    updateCartItem(req, res) {
        try {
            const { userId } = req.params;
            const { productId, quantity } = req.body;

            const cart = store.getOrCreateCart(userId);
            const itemIndex = cart.items.findIndex(item => item.productId === productId);

            if (itemIndex === -1) {
                return res.status(404).json({ error: 'Item not found in cart' });
            }

            if (quantity <= 0) {
                cart.items.splice(itemIndex, 1);
            } else {
                cart.items[itemIndex].quantity = quantity;
                cart.items[itemIndex].itemTotal = cart.items[itemIndex].price * quantity;
            }

            
            cart.subtotal = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            cart.totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
            
            if (cart.discountCode) {
                const discountValidation = store.validateDiscountCode(cart.discountCode);
                if (discountValidation.isValid) {
                    cart.discountAmount = cart.subtotal * (discountValidation.discountPercent / 100);
                    cart.total = cart.subtotal - cart.discountAmount;
                } else {
                    cart.discountCode = null;
                    cart.discountAmount = 0;
                    cart.total = cart.subtotal;
                }
            } else {
                cart.total = cart.subtotal;
            }

            store.updateCart(userId, cart);
            res.json({ success: true, cart });

        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

  
    applyDiscountCode(req, res) {
        try {
            const { userId } = req.params;
            const { code } = req.body;

            if (!code) {
                return res.status(400).json({ error: 'Discount code is required' });
            }

            const cart = store.getOrCreateCart(userId);
            
            if (cart.items.length === 0) {
                return res.status(400).json({ error: 'Cart is empty' });
            }

            const discountValidation = store.validateDiscountCode(code);
            
            if (!discountValidation.isValid) {
                return res.status(400).json({ 
                    error: 'Invalid or already used discount code' 
                });
            }

            cart.discountCode = code;
            cart.discountAmount = cart.subtotal * (discountValidation.discountPercent / 100);
            cart.total = cart.subtotal - cart.discountAmount;

            store.updateCart(userId, cart);

            res.json({
                success: true,
                cart,
                message: 'Discount code applied successfully'
            });

        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

 
    removeDiscountCode(req, res) {
        try {
            const { userId } = req.params;
            const cart = store.getOrCreateCart(userId);
            
            cart.discountCode = null;
            cart.discountAmount = 0;
            cart.total = cart.subtotal;

            store.updateCart(userId, cart);

            res.json({
                success: true,
                cart,
                message: 'Discount code removed'
            });

        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
};

module.exports = cartController;