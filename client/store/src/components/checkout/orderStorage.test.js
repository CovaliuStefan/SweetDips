import { saveLastOrder, loadLastOrder, clearLastOrder } from './orderStorage';

describe('last order storage', () => {
    beforeEach(() => window.sessionStorage.clear());

    test('saves, loads and clears an order', () => {
        saveLastOrder({ orderId: 'SD-ABC234', total: 49, currency: 'lei', pieces: 7 });
        expect(loadLastOrder().orderId).toBe('SD-ABC234');
        clearLastOrder();
        expect(loadLastOrder()).toBeNull();
    });

    test('ignores broken or foreign data', () => {
        window.sessionStorage.setItem('sweetdips:last-order', '{nope');
        expect(loadLastOrder()).toBeNull();
        window.sessionStorage.setItem('sweetdips:last-order', JSON.stringify({ total: 5 }));
        expect(loadLastOrder()).toBeNull();
    });
});
