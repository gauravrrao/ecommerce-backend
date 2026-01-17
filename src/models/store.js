
class InMemoryStore {
    constructor() {
       
        this.products = [
            { id: 1, name: 'Laptop', price: 999.99, description: 'High-performance laptop', category: 'Electronics' },
            { id: 2, name: 'Smartphone', price: 699.99, description: 'Latest smartphone', category: 'Electronics' },
            { id: 3, name: 'Headphones', price: 199.99, description: 'Noise-cancelling headphones', category: 'Electronics' },
            { id: 4, name: 'T-Shirt', price: 24.99, description: 'Cotton t-shirt', category: 'Clothing' },
            { id: 5, name: 'Coffee Mug', price: 14.99, description: 'Ceramic coffee mug', category: 'Home' }
        ];
        
        this.carts = new Map(); 
        this.orders = [];
        this.discountCodes = new Map();
        this.nextOrderNumber = 1;
        this.nthOrder = 5;
        this.adminStats = {
            totalItemsPurchased: 0,
            totalPurchaseAmount: 0,
            totalDiscountAmount: 0,
            discountCodesGenerated: 0
        };
    }

    getProducts() {
        return this.products;
    }

    getProductById(id) {
        return this.products.find(p => p.id === id);
    }


    getOrCreateCart(userId) {
        if (!this.carts.has(userId)) {
            this.carts.set(userId, {
                userId,
                items: [],
                discountCode: null,
                createdAt: new Date()
            });
        }
        return this.carts.get(userId);
    }

    updateCart(userId, cart) {
        this.carts.set(userId, cart);
        return cart;
    }

    clearCart(userId) {
        this.carts.delete(userId);
    }


    createOrder(orderData) {
        const order = {
            ...orderData,
            orderNumber: this.nextOrderNumber++,
            createdAt: new Date()
        };
        this.orders.push(order);
        
        
        this.adminStats.totalItemsPurchased += order.items.reduce((sum, item) => sum + item.quantity, 0);
        this.adminStats.totalPurchaseAmount += order.totalAmount;
        this.adminStats.totalDiscountAmount += order.discountAmount || 0;

       
        if (order.orderNumber % this.nthOrder === 0) {
            const discountCode = this.generateDiscountCode(order.orderId);
            order.discountCodeGenerated = discountCode;
        }

        return order;
    }

    getOrders() {
        return this.orders;
    }

    getOrderById(orderId) {
        return this.orders.find(o => o.orderId === orderId);
    }


    generateDiscountCode(orderId) {
        const code = `DISCOUNT${Date.now()}`;
        this.discountCodes.set(code, {
            isUsed: false,
            orderId,
            generatedAt: new Date(),
            discountPercent: 10
        });
        this.adminStats.discountCodesGenerated++;
        return code;
    }

    validateDiscountCode(code) {
        const discount = this.discountCodes.get(code);
        if (!discount || discount.isUsed) {
            return { isValid: false };
        }
        return {
            isValid: true,
            discountPercent: discount.discountPercent,
            code
        };
    }

    useDiscountCode(code) {
        const discount = this.discountCodes.get(code);
        if (discount) {
            discount.isUsed = true;
            discount.usedAt = new Date();
            return true;
        }
        return false;
    }


    getAdminStats() {
        const activeDiscountCodes = Array.from(this.discountCodes.entries())
            .filter(([_, discount]) => !discount.isUsed)
            .map(([code, discount]) => ({
                code,
                generatedAt: discount.generatedAt,
                discountPercent: discount.discountPercent
            }));

        return {
            ...this.adminStats,
            activeDiscountCodes,
            totalOrders: this.orders.length,
            nthOrderSetting: this.nthOrder
        };
    }

    updateNthOrder(n) {
        this.nthOrder = n;
        return this.nthOrder;
    }
}

module.exports = new InMemoryStore();