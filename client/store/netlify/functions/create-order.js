const { createOrder } = require('./lib/orders');
const { saveOrder } = require('./lib/store');

const MAX_BODY = 16 * 1024;
const hits = new Map();

// light limiter: a serverless instance is short lived, so this only slows down simple abuse
function limited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < 60000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 2000) hits.clear();
  return recent.length > 8;
}

// the shop itself (its Netlify URL), the origins in ALLOWED_ORIGINS and localhost
function originAllowed(origin) {
  if (!origin) return true; // same-site requests may not send Origin
  const allowed = [process.env.URL, ...(process.env.ALLOWED_ORIGINS || '').split(',')].map(s => (s || '').trim()).filter(Boolean);
  return allowed.includes(origin) || /^http:\/\/localhost:\d+$/.test(origin);
}

const reply = (statusCode, body, origin) => ({
  statusCode,
  headers: {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    Vary: 'Origin',
    ...(origin && originAllowed(origin) ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' } : {}),
  },
  body: JSON.stringify(body),
});

exports.handler = async (event) => {
  const origin = event.headers.origin;
  if (event.httpMethod === 'OPTIONS') return reply(204, '', origin);
  if (event.httpMethod !== 'POST') return reply(405, { error: 'Folosește POST.' }, origin);
  if (!originAllowed(origin)) return reply(403, { error: 'Origine nepermisă.' }, origin);
  if (limited(event.headers['x-nf-client-connection-ip'] || 'unknown')) return reply(429, { error: 'Prea multe încercări. Mai încearcă într-un minut.' }, origin);
  if ((event.body || '').length > MAX_BODY) return reply(413, { error: 'Cererea este prea mare.' }, origin);

  let body;
  try { body = JSON.parse(event.body || '{}'); } catch { return reply(400, { error: 'Cerere invalidă.' }, origin); }

  // hidden field real visitors never fill in: bots do
  if (body.website) return reply(201, { orderId: 'SD-OK', total: 0, currency: 'lei', pieces: 0 }, origin);

  const { status, body: out } = await createOrder(body, saveOrder);
  return reply(status, out, origin);
};
