const test = require('node:test');
const assert = require('node:assert');
const { createOrder } = require('../lib/orders');
const { handler } = require('../create-order');

const customer = { name: 'Maria Ionescu', email: 'maria@example.com', phone: '0722 123 456', city: 'Iași', street: 'Strada Palat 5' };
const good = { customer, items: [{ shape: 'full', topping: 'darkChocolate', candy: 'oreo', qty: 2 }] };

test('prices the order on the server and ignores a price sent by the browser', async () => {
  let saved;
  const res = await createOrder({ ...good, total: 1, items: [{ ...good.items[0], price: 1 }] }, async (o) => { saved = o; });
  assert.strictEqual(res.status, 201);
  assert.strictEqual(res.body.total, (7 + 4) * 1 * 2);
  assert.strictEqual(saved.items[0].price, 22);
  assert.match(res.body.orderId, /^SD-[A-Z0-9]{6}$/);
  assert.strictEqual(saved.status, 'received');
});

test('reports which form fields are wrong', async () => {
  const res = await createOrder({ ...good, customer: { ...customer, email: 'nope', phone: '1' } }, async () => {});
  assert.strictEqual(res.status, 400);
  assert.ok(res.body.fields.email && res.body.fields.phone);
  assert.strictEqual(res.body.fields.name, undefined);
});

test('rejects an empty cart, unknown ingredients and too many pieces', async () => {
  assert.strictEqual((await createOrder({ customer, items: [] }, async () => {})).status, 400);
  assert.strictEqual((await createOrder({ customer, items: [{ shape: 'full', topping: 'mud' }] }, async () => {})).status, 400);
  assert.strictEqual((await createOrder({ customer, items: [{ shape: 'slice', topping: 'darkChocolate', qty: 30 }, { shape: 'slice', topping: 'whiteChocolate', qty: 30 }] }, async () => {})).status, 400);
});

test('a failing database gives a clean 502 and no details', async () => {
  const res = await createOrder(good, async () => { throw new Error('secret db detail'); });
  assert.strictEqual(res.status, 502);
  assert.ok(!JSON.stringify(res.body).includes('secret'));
});

test('the handler refuses other sites, other methods and huge bodies', async () => {
  process.env.URL = 'https://sweetdips.example';
  const base = { httpMethod: 'POST', headers: { origin: 'https://sweetdips.example' }, body: JSON.stringify(good) };
  process.env.ORDERS_DRY_RUN = 'true';
  assert.strictEqual((await handler(base)).statusCode, 201);
  assert.strictEqual((await handler({ ...base, headers: { origin: 'https://evil.example' } })).statusCode, 403);
  assert.strictEqual((await handler({ ...base, httpMethod: 'GET' })).statusCode, 405);
  assert.strictEqual((await handler({ ...base, body: 'x'.repeat(20000) })).statusCode, 413);
  assert.strictEqual((await handler({ ...base, body: '{bad' })).statusCode, 400);
});

test('the server pricing agrees with the data file for every recipe', () => {
  const pricing = require('../lib/pricing');
  const data = require('../../../src/domain/menu.data.json');
  for (const shape of Object.keys(data.shapes)) for (const topping of Object.keys(data.toppings))
    for (const candy of [null, ...Object.keys(data.candies)]) for (const sauce of [null, ...Object.keys(data.sauces)]) {
      const expected = (data.toppings[topping].price + (candy ? data.candies[candy].price : 0) + (sauce ? data.sauces[sauce].price : 0)) * data.shapes[shape].pieces;
      assert.strictEqual(pricing.linePrice({ shape, topping, candy, sauce, qty: 1 }), expected);
    }
});

test('without a database the order is checked and priced but reported as a demo', async () => {
  const demo = await createOrder(good, async () => ({ saved: false }));
  assert.strictEqual(demo.status, 201);
  assert.strictEqual(demo.body.demo, true);
  const real = await createOrder(good, async () => ({ saved: true }));
  assert.strictEqual(real.body.demo, false);
});

test('the default store works with no keys: nothing is saved, no error', async () => {
  delete process.env.FIREBASE_SERVICE_ACCOUNT;
  delete process.env.ORDERS_DRY_RUN;
  const { saveOrder } = require('../lib/store');
  assert.deepStrictEqual(await saveOrder({ id: 'SD-TEST01' }), { saved: false });
});
