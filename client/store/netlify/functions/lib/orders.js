// Creates an order: validates it, prices it again from the menu file, saves it.
const menu = require('./pricing');
const { validateCustomer, text } = require('./validate');

// A random id the customer can quote, and nobody can guess the next one.
function newOrderId() {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let id = '';
    for (let i = 0; i < 6; i++) id += alphabet[Math.floor(Math.random() * alphabet.length)];
    return `SD-${id}`;
}

// save(order) is injected, so the logic can be tested without a database
async function createOrder(body, save) {
    const { ok, errors, value: customer } = validateCustomer(body && body.customer);
    if (!ok) return { status: 400, body: { error: 'Verifică datele de livrare.', fields: errors } };

    const items = Array.isArray(body.items) ? body.items.map(i => ({
        shape: i && i.shape, topping: i && i.topping, candy: (i && i.candy) || null, sauce: (i && i.sauce) || null,
        qty: Number.isInteger(i && i.qty) ? i.qty : 1,
    })) : [];
    const problem = menu.validateCart(items);
    if (problem) return { status: 400, body: { error: problem } };

    // the price is decided here, whatever the browser said
    const order = {
        id: newOrderId(),
        customer,
        note: text(body.note, 300),
        items: items.map(i => ({ ...i, description: menu.describe(i), pieces: menu.piecesOf(i), price: menu.linePrice(i) })),
        pieces: menu.cartPieces(items),
        total: menu.cartTotal(items),
        currency: menu.MENU.currency,
        status: 'received',
        paid: false,
        createdAt: new Date().toISOString(),
    };

    let outcome;
    try {
        outcome = await save(order);
    } catch (error) {
        console.error('Could not save order', order.id, error.message);
        return { status: 502, body: { error: 'Nu am putut salva comanda. Încearcă din nou în câteva secunde.' } };
    }
    // demo = the order was checked and priced but not stored (no database connected)
    const demo = Boolean(outcome && outcome.saved === false);
    return { status: 201, body: { orderId: order.id, total: order.total, currency: order.currency, pieces: order.pieces, demo } };
}

module.exports = { createOrder, newOrderId };
