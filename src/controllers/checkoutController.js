const store = require('../models/store');
const { v4: uuidv4 } = require('uuid');

const checkoutController = {
    checkout(req, res) {
        try {
            const { userId, shippingAddress, paymentMethod } = req.body;

            if (!userId || !shippingAddress) {
                return res.status(400).json({ 
                    error: 'userId and shippingAddress are required' 
                });
            }

            const cart = store.getOrCreateCart(userId);
            
            if (cart.items.length === 0) {
                return res.status(400).json({ error: 'Cart is empty' });
            }

            let discountAmount = 0;
            let discountCode = null;

            if (cart.discountCode) {
                const discountValidation = store.validateDiscountCode(cart.discountCode);
                if (discountValidation.isValid) {
                    discountAmount = cart.discountAmount;
                    discountCode = cart.discountCode;
                    store.useDiscountCode(cart.discountCode);
                } else {
                    return res.status(400).json({ 
                        error: 'Invalid discount code. Please remove it and try again.' 
                    });
                }
            }

            const orderId = uuidv4();
            const order = {
                orderId,
                userId,
                items: [...cart.items],
                subtotal: cart.subtotal,
                discountCode,
                discountAmount,
                totalAmount: cart.total,
                shippingAddress,
                paymentMethod: paymentMethod || 'Credit Card',
                status: 'completed',
                orderNumber: store.nextOrderNumber
            };

            const createdOrder = store.createOrder(order);
            
    
            store.clearCart(userId);

            res.json({
                success: true,
                order: createdOrder,
                message: 'Order placed successfully'
            });

        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },


    getOrderHistory(req, res) {
        try {
            const { userId } = req.params;
            const orders = store.getOrders().filter(order => order.userId === userId);
            
            res.json({
                success: true,
                orders
            });

        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
};

module.exports = checkoutController;