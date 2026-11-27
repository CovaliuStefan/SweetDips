// The menu and the pricing rules. Pure functions, no React, no network.
// The server has its own copy of the pricing in netlify/functions/lib/pricing.js (it can't
// import ES modules). Both read menu.data.json, and a test checks they always agree.
import data from './menu.data.json';

export const MENU = data;
export const SHAPES = Object.keys(data.shapes);
export const TOPPINGS = Object.keys(data.toppings);
export const CANDIES = Object.keys(data.candies);
export const SAUCES = Object.keys(data.sauces);

// a configured product: { shape, topping, candy: id | null, sauce: id | null }
export const itemKey = ({ shape, topping, candy = null, sauce = null }) =>
    [shape, topping, candy || 'none', sauce || 'none'].join('|');

// price of one piece: topping + optional candy + optional sauce
export function unitPrice({ topping, candy = null, sauce = null }) {
    return data.toppings[topping].price
        + (candy ? data.candies[candy].price : 0)
        + (sauce ? data.sauces[sauce].price : 0);
}

export const piecesOf = (item) => data.shapes[item.shape].pieces * (item.qty || 1);

// price of a cart line: pieces in the pack x unit price x number of packs
export const linePrice = (item) => unitPrice(item) * piecesOf(item);

export const cartTotal = (items) => items.reduce((sum, item) => sum + linePrice(item), 0);
export const cartPieces = (items) => items.reduce((sum, item) => sum + piecesOf(item), 0);

// returns null when the product is valid, otherwise a short reason
export function configError(item) {
    if (!item || typeof item !== 'object') return 'Produs invalid.';
    if (!data.shapes[item.shape]) return 'Forma nu există.';
    if (!data.toppings[item.topping]) return 'Alege un topping de ciocolată.';
    if (item.candy && !data.candies[item.candy]) return 'Bomboanele alese nu există.';
    if (item.sauce && !data.sauces[item.sauce]) return 'Sosul ales nu există.';
    if (item.qty !== undefined && (!Number.isInteger(item.qty) || item.qty < 1 || item.qty > 30)) return 'Cantitate invalidă.';
    return null;
}

// a readable one line description: "Ciocolată neagră, Oreo, Caramel"
export function describe(item) {
    return [
        data.toppings[item.topping].label,
        item.candy && data.candies[item.candy].label,
        item.sauce && data.sauces[item.sauce].label,
    ].filter(Boolean).join(', ');
}

export function validateCart(items) {
    if (!Array.isArray(items) || items.length === 0) return 'Coșul este gol.';
    if (items.length > 30) return 'Prea multe produse diferite în comandă.';
    for (const item of items) {
        const err = configError({ ...item, qty: item.qty ?? 1 });
        if (err) return err;
    }
    if (cartPieces(items) > data.maxPiecesPerOrder) return `Comanda poate avea cel mult ${data.maxPiecesPerOrder} de bucăți.`;
    return null;
}

export const formatPrice = (n) => `${n} ${data.currency}`;
