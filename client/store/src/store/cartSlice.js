import { createSlice } from '@reduxjs/toolkit';
import { itemKey, configError, cartPieces, cartTotal, MENU } from '../domain/menu';

// cart line: { id, shape, topping, candy, sauce, qty }. The same recipe is one line with a bigger qty.
const slice = createSlice({
    name: 'cart',
    initialState: { items: [] },
    reducers: {
        addItem(state, { payload }) {
            const item = { shape: payload.shape, topping: payload.topping, candy: payload.candy || null, sauce: payload.sauce || null, qty: payload.qty || 1 };
            if (configError(item)) return;
            const id = itemKey(item);
            const existing = state.items.find(i => i.id === id);
            if (existing) existing.qty = Math.min(30, existing.qty + item.qty);
            else state.items.push({ id, ...item });
            // never above the order limit
            while (cartPieces(state.items) > MENU.maxPiecesPerOrder && state.items.length) {
                const last = state.items[state.items.length - 1];
                if (last.qty > 1) last.qty -= 1; else state.items.pop();
            }
        },
        // change the recipe of a line, merging it with an identical one if there is one
        updateItem(state, { payload: { id, changes } }) {
            const index = state.items.findIndex(i => i.id === id);
            if (index < 0) return;
            const next = { ...state.items[index], ...changes };
            next.candy = next.candy || null;
            next.sauce = next.sauce || null;
            if (configError(next)) return;
            const newId = itemKey(next);
            const twin = state.items.find((i, k) => i.id === newId && k !== index);
            if (twin) { twin.qty = Math.min(30, twin.qty + next.qty); state.items.splice(index, 1); }
            else state.items[index] = { ...next, id: newId };
        },
        setQty(state, { payload: { id, qty } }) {
            const item = state.items.find(i => i.id === id);
            if (!item) return;
            if (qty < 1) state.items = state.items.filter(i => i.id !== id);
            else item.qty = Math.min(30, Math.floor(qty));
        },
        removeItem(state, { payload: id }) {
            state.items = state.items.filter(i => i.id !== id);
        },
        clearCart(state) {
            state.items = [];
        },
    },
});

export const { addItem, updateItem, setQty, removeItem, clearCart } = slice.actions;
export const selectItems = (state) => state.cart.items;
export const selectTotal = (state) => cartTotal(state.cart.items);
export const selectPieces = (state) => cartPieces(state.cart.items);
export const selectCount = (state) => state.cart.items.reduce((n, i) => n + i.qty, 0);

export default slice.reducer;
