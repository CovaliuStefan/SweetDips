// Pure helpers for the builder page: reading the URL, the price breakdown, the order limit.
import { MENU, unitPrice, piecesOf, cartPieces } from '../../domain/menu';

export const DEFAULT_RECIPE = { shape: 'full', topping: '', candy: '', sauce: '', qty: 1 };
export const MAX_QTY = 30;

const pick = (value, allowed) => (allowed[value] ? value : '');

// ?shape=half&topping=darkChocolate&candy=oreo&sauce=caramelTopping&qty=2  ->  a recipe the form can use.
// Unknown ingredient names are dropped, so a hand edited link can't break the page.
export function recipeFromQuery(search) {
    const params = new URLSearchParams(search);
    const qty = Number.parseInt(params.get('qty'), 10);
    return {
        shape: pick(params.get('shape'), MENU.shapes) || DEFAULT_RECIPE.shape,
        topping: pick(params.get('topping'), MENU.toppings),
        candy: pick(params.get('candy'), MENU.candies),
        sauce: pick(params.get('sauce'), MENU.sauces),
        qty: Number.isInteger(qty) && qty >= 1 && qty <= MAX_QTY ? qty : 1,
    };
}

// the recipe of an existing cart line, in the shape the form uses ('' instead of null)
export const recipeFromLine = (line) => ({
    shape: line.shape, topping: line.topping, candy: line.candy || '', sauce: line.sauce || '', qty: line.qty || 1,
});

// the recipe as an item for the cart and the pricing functions (null instead of '')
export const toItem = (recipe) => ({
    shape: recipe.shape, topping: recipe.topping, candy: recipe.candy || null, sauce: recipe.sauce || null, qty: recipe.qty,
});

// What the customer pays and why: per piece (topping + candy + sauce), times pieces in a pack, times packs.
// Returns null until a topping is chosen.
export function priceBreakdown(recipe) {
    if (!recipe.topping) return null;
    const item = toItem(recipe);
    const parts = [
        { key: 'topping', label: MENU.toppings[item.topping].label, price: MENU.toppings[item.topping].price },
        item.candy && { key: 'candy', label: MENU.candies[item.candy].label, price: MENU.candies[item.candy].price },
        item.sauce && { key: 'sauce', label: MENU.sauces[item.sauce].label, price: MENU.sauces[item.sauce].price },
    ].filter(Boolean);
    const perPiece = unitPrice(item);
    const piecesPerPack = MENU.shapes[item.shape].pieces;
    return { parts, perPiece, piecesPerPack, qty: item.qty, pieces: piecesOf(item), total: perPiece * piecesOf(item) };
}

// would adding this recipe go over the pieces limit of one order?
export function overLimit(cartItems, recipe, ignoreLineId = null) {
    const others = ignoreLineId ? cartItems.filter(i => i.id !== ignoreLineId) : cartItems;
    const total = cartPieces(others) + piecesOf(toItem(recipe));
    return total > MENU.maxPiecesPerOrder ? { total, max: MENU.maxPiecesPerOrder } : null;
}

// "Felii, 5 bucăți"
export const packLabel = (shape) => `${MENU.shapes[shape].short}, ${MENU.shapes[shape].pieceLabel}`;

export const plural = (n, one, many) => (n === 1 ? one : many);
