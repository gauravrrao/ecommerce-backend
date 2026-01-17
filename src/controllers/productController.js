const store = require('../models/store');

const productController = {
    getProducts(req, res) {
        try {
            const products = store.getProducts();
            res.json({
                success: true,
                products
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    getProduct(req, res) {
        try {
            const { id } = req.params;
            const product = store.getProductById(parseInt(id));
            
            if (!product) {
                return res.status(404).json({ error: 'Product not found' });
            }

            res.json({
                success: true,
                product
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
};

module.exports = productController;