import { recipeFromQuery, recipeFromLine, toItem, priceBreakdown, overLimit, packLabel, DEFAULT_RECIPE } from './helpers';

describe('recipeFromQuery', () => {
    test('reads a complete link', () => {
        expect(recipeFromQuery('?shape=half&topping=darkChocolate&candy=oreo&sauce=caramelTopping&qty=3')).toEqual({
            shape: 'half', topping: 'darkChocolate', candy: 'oreo', sauce: 'caramelTopping', qty: 3,
        });
    });

    test('falls back to the default for an empty or edited link', () => {
        expect(recipeFromQuery('')).toEqual(DEFAULT_RECIPE);
        expect(recipeFromQuery('?shape=giant&topping=mud&candy=gold&sauce=oil&qty=999')).toEqual(DEFAULT_RECIPE);
        expect(recipeFromQuery('?qty=abc').qty).toBe(1);
        expect(recipeFromQuery('?qty=0').qty).toBe(1);
    });

    test('a link from the menu keeps what it knows', () => {
        const r = recipeFromQuery('?topping=whiteChocolate&candy=nuci');
        expect(r).toMatchObject({ shape: 'full', topping: 'whiteChocolate', candy: 'nuci', sauce: '' });
    });
});

describe('recipe conversions', () => {
    test('toItem turns empty choices into null for the cart', () => {
        expect(toItem({ shape: 'full', topping: 'darkChocolate', candy: '', sauce: '', qty: 2 })).toEqual({
            shape: 'full', topping: 'darkChocolate', candy: null, sauce: null, qty: 2,
        });
    });

    test('recipeFromLine turns null into empty strings for the form', () => {
        expect(recipeFromLine({ shape: 'slice', topping: 'whiteChocolate', candy: null, sauce: 'honeyTopping', qty: 1 }))
            .toEqual({ shape: 'slice', topping: 'whiteChocolate', candy: '', sauce: 'honeyTopping', qty: 1 });
    });
});

describe('priceBreakdown', () => {
    test('is null until a topping is chosen', () => {
        expect(priceBreakdown(DEFAULT_RECIPE)).toBeNull();
    });

    test('a plain banana is the topping price', () => {
        const b = priceBreakdown({ shape: 'full', topping: 'darkChocolate', candy: '', sauce: '', qty: 1 });
        expect(b.perPiece).toBe(7);
        expect(b.total).toBe(7);
        expect(b.parts).toHaveLength(1);
    });

    test('adds candy and sauce per piece, then multiplies by pieces and packs', () => {
        const b = priceBreakdown({ shape: 'slice', topping: 'whiteChocolate', candy: 'twix', sauce: 'honeyTopping', qty: 2 });
        expect(b.perPiece).toBe(7 + 4 + 2);
        expect(b.piecesPerPack).toBe(5);
        expect(b.pieces).toBe(10);
        expect(b.total).toBe(13 * 10);
        expect(b.parts.map(p => p.key)).toEqual(['topping', 'candy', 'sauce']);
    });
});

describe('overLimit', () => {
    const line = (qty, id = 'a') => ({ id, shape: 'slice', topping: 'darkChocolate', candy: null, sauce: null, qty });

    test('allows an order under 60 pieces', () => {
        expect(overLimit([line(2)], { shape: 'full', topping: 'darkChocolate', qty: 1 })).toBeNull();
    });

    test('reports when the cart plus the new recipe would pass the limit', () => {
        const res = overLimit([line(11)], { shape: 'half', topping: 'darkChocolate', qty: 2 });
        expect(res).toEqual({ total: 55 + 6, max: 60 });
    });

    test('ignores the line being edited', () => {
        expect(overLimit([line(11, 'edit')], { shape: 'slice', topping: 'darkChocolate', qty: 11 }, 'edit')).toBeNull();
    });
});

test('packLabel reads like the menu', () => {
    expect(packLabel('slice')).toBe('Felii, 5 bucăți');
    expect(packLabel('full')).toBe('Întreagă, 1 bucată');
});
