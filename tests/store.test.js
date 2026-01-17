const store = require('../src/models/store');

describe('InMemoryStore', () => {
    beforeEach(() => {
        store.products = [...originalProducts];
        store.carts.clear();
        store.orders = [];
        store.discountCodes.clear();
        store.nextOrderNumber = 1;
        store.adminStats = {
            totalItemsPurchased: 0,
            totalPurchaseAmount: 0,
            totalDiscountAmount: 0,
            discountCodesGenerated: 0
        };
    });

    test('should get all products', () => {
        const products = store.getProducts();
        expect(products.length).toBe(5);
    });

    test('should create and retrieve cart', () => {
        const cart = store.getOrCreateCart('user1');
        expect(cart.userId).toBe('user1');
        expect(cart.items).toEqual([]);
    });

    test('should generate discount code for nth order', () => {
        store.nthOrder = 3;
        
        for (let i = 1; i <= 3; i++) {
            store.createOrder({
                orderId: `order${i}`,
                userId: `user${i}`,
                items: [],
                totalAmount: 100
            });
        }
        
        const order3 = store.getOrderById('order3');
        expect(order3.discountCodeGenerated).toBeDefined();
    });

    test('should validate discount code correctly', () => {
        const code = store.generateDiscountCode('test-order');
        const validation = store.validateDiscountCode(code);
        
        expect(validation.isValid).toBe(true);
        expect(validation.discountPercent).toBe(10);
        
        store.useDiscountCode(code);
        const validationAfterUse = store.validateDiscountCode(code);
        expect(validationAfterUse.isValid).toBe(false);
    });
});