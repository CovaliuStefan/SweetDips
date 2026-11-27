// Server copy of the pricing rules (the app's version is src/domain/menu.js).
// Both read the same menu.data.json; netlify/functions/test/orders.test.js checks they agree.
const data = require('../../../src/domain/menu.data.json');

const MENU = data;

const unitPrice = ({ topping, candy = null, sauce = null }) =>
  data.toppings[topping].price + (candy ? data.candies[candy].price : 0) + (sauce ? data.sauces[sauce].price : 0);

const piecesOf = (item) => data.shapes[item.shape].pieces * (item.qty || 1);
const linePrice = (item) => unitPrice(item) * piecesOf(item);
const cartTotal = (items) => items.reduce((sum, item) => sum + linePrice(item), 0);
const cartPieces = (items) => items.reduce((sum, item) => sum + piecesOf(item), 0);

function configError(item) {
  if (!item || typeof item !== 'object') return 'Produs invalid.';
  if (!data.shapes[item.shape]) return 'Forma nu există.';
  if (!data.toppings[item.topping]) return 'Alege un topping de ciocolată.';
  if (item.candy && !data.candies[item.candy]) return 'Bomboanele alese nu există.';
  if (item.sauce && !data.sauces[item.sauce]) return 'Sosul ales nu există.';
  if (item.qty !== undefined && (!Number.isInteger(item.qty) || item.qty < 1 || item.qty > 30)) return 'Cantitate invalidă.';
  return null;
}

const describe = (item) => [
  data.toppings[item.topping].label,
  item.candy && data.candies[item.candy].label,
  item.sauce && data.sauces[item.sauce].label,
].filter(Boolean).join(', ');

function validateCart(items) {
  if (!Array.isArray(items) || items.length === 0) return 'Coșul este gol.';
  if (items.length > 30) return 'Prea multe produse diferite în comandă.';
  for (const item of items) {
    const err = configError({ ...item, qty: item.qty ?? 1 });
    if (err) return err;
  }
  if (cartPieces(items) > data.maxPiecesPerOrder) return `Comanda poate avea cel mult ${data.maxPiecesPerOrder} de bucăți.`;
  return null;
}

module.exports = { MENU, unitPrice, piecesOf, linePrice, cartTotal, cartPieces, configError, describe, validateCart };
