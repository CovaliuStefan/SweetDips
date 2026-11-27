import { MENU, unitPrice, linePrice, cartTotal, cartPieces, configError, validateCart, itemKey, describe as describeItem } from './menu';

const dark = { shape: 'full', topping: 'darkChocolate' };

describe('menu pricing', () => {
    test('a plain banana costs the topping only', () => {
        expect(unitPrice(dark)).toBe(7);
        expect(linePrice({ ...dark, qty: 1 })).toBe(7);
    });

    test('candy and sauce are added to the price of one piece', () => {
        expect(unitPrice({ ...dark, candy: 'oreo', sauce: 'honeyTopping' })).toBe(7 + 4 + 2);
    });

    test('a pack counts every piece: halves are 3 pieces, slices are 5', () => {
        expect(linePrice({ shape: 'half', topping: 'darkChocolate', qty: 1 })).toBe(21);
        expect(linePrice({ shape: 'slice', topping: 'whiteChocolate', candy: 'twix', qty: 2 })).toBe((7 + 4) * 5 * 2);
    });

    test('the cart total and piece count add up the lines', () => {
        const items = [{ ...dark, qty: 2 }, { shape: 'half', topping: 'whiteChocolate', qty: 1 }];
        expect(cartTotal(items)).toBe(14 + 21);
        expect(cartPieces(items)).toBe(2 + 3);
    });
});

describe('menu validation', () => {
    test('accepts valid products and rejects unknown ingredients', () => {
        expect(configError({ ...dark, qty: 1 })).toBeNull();
        expect(configError({ shape: 'huge', topping: 'darkChocolate' })).toMatch(/Forma/);
        expect(configError({ shape: 'full', topping: 'mud' })).toMatch(/topping/);
        expect(configError({ ...dark, candy: 'gold' })).toMatch(/Bomboanele/);
        expect(configError({ ...dark, qty: 0 })).toMatch(/Cantitate/);
        expect(configError({ ...dark, qty: 999 })).toMatch(/Cantitate/);
    });

    test('an order must have items and stay under the piece limit', () => {
        expect(validateCart([])).toMatch(/gol/);
        expect(validateCart([{ ...dark, qty: 30 }, { shape: 'slice', topping: 'darkChocolate', qty: 30 }])).toMatch(/cel mult/);
        expect(validateCart([{ ...dark, qty: 2 }])).toBeNull();
    });

    test('keys are stable and describe() reads well', () => {
        expect(itemKey({ ...dark })).toBe('full|darkChocolate|none|none');
        expect(describeItem({ ...dark, candy: 'oreo', sauce: 'caramelTopping' })).toBe('Ciocolată neagră, Oreo, Caramel');
        expect(MENU.currency).toBe('lei');
    });
});
