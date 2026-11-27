import reducer, { addItem, updateItem, setQty, removeItem, clearCart, selectCount, selectTotal, selectPieces } from './cartSlice';

const wrap = (cart) => ({ cart });
const empty = reducer(undefined, { type: 'init' });
const dark = { shape: 'full', topping: 'darkChocolate' };

describe('cart', () => {
    test('adding the same recipe twice raises the quantity of one line', () => {
        let state = reducer(empty, addItem(dark));
        state = reducer(state, addItem(dark));
        expect(state.items).toHaveLength(1);
        expect(state.items[0].qty).toBe(2);
    });

    test('different recipes are different lines and totals add up', () => {
        let state = reducer(empty, addItem(dark));
        state = reducer(state, addItem({ shape: 'half', topping: 'whiteChocolate', candy: 'nuci' }));
        expect(state.items).toHaveLength(2);
        expect(selectCount(wrap(state))).toBe(2);
        expect(selectPieces(wrap(state))).toBe(4);
        expect(selectTotal(wrap(state))).toBe(7 + (7 + 4) * 3);
    });

    test('invalid products are ignored', () => {
        const state = reducer(empty, addItem({ shape: 'full', topping: 'mud' }));
        expect(state.items).toHaveLength(0);
    });

    test('setQty changes, and zero removes the line', () => {
        let state = reducer(empty, addItem(dark));
        const id = state.items[0].id;
        state = reducer(state, setQty({ id, qty: 4 }));
        expect(state.items[0].qty).toBe(4);
        state = reducer(state, setQty({ id, qty: 0 }));
        expect(state.items).toHaveLength(0);
    });

    test('editing a line into an existing recipe merges them', () => {
        let state = reducer(empty, addItem(dark));
        state = reducer(state, addItem({ ...dark, candy: 'oreo' }));
        const oreoId = state.items[1].id;
        state = reducer(state, updateItem({ id: oreoId, changes: { candy: null } }));
        expect(state.items).toHaveLength(1);
        expect(state.items[0].qty).toBe(2);
    });

    test('remove and clear', () => {
        let state = reducer(empty, addItem(dark));
        state = reducer(state, addItem({ ...dark, candy: 'twix' }));
        state = reducer(state, removeItem(state.items[0].id));
        expect(state.items).toHaveLength(1);
        state = reducer(state, clearCart());
        expect(state.items).toHaveLength(0);
    });

    test('the order limit of pieces is respected', () => {
        let state = empty;
        for (let i = 0; i < 20; i++) state = reducer(state, addItem({ shape: 'slice', topping: 'darkChocolate', qty: 5 }));
        expect(selectPieces(wrap(state))).toBeLessThanOrEqual(60);
    });
});
