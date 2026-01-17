const store = require('../models/store');

const adminController = {
    getStats(req, res) {
        try {
            const stats = store.getAdminStats();
            res.json({
                success: true,
                stats
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },


    generateDiscountCode(req, res) {
        try {
            const { orderId } = req.body;
            const code = store.generateDiscountCode(orderId || 'admin-generated');
            
            res.json({
                success: true,
                code,
                message: 'Discount code generated successfully'
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    updateNthOrder(req, res) {
        try {
            const { n } = req.body;
            
            if (!n || n < 1) {
                return res.status(400).json({ 
                    error: 'n must be a positive integer' 
                });
            }

            const newN = store.updateNthOrder(parseInt(n));
            
            res.json({
                success: true,
                nthOrder: newN,
                message: `Discount code will now be generated for every ${newN}th order`
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    getAllOrders(req, res) {
        try {
            const orders = store.getOrders();
            res.json({
                success: true,
                orders
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
};

module.exports = adminController;