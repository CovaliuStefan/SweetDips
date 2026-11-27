// Where orders are saved: Firestore through the Admin SDK (server only).
// With ORDERS_DRY_RUN=true nothing is saved, so the public demo works without a database.
let db = null;

function getDb() {
    if (db) return db;
    const admin = require('firebase-admin');
    if (!admin.apps.length) {
        const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
        if (!raw) throw new Error('FIREBASE_SERVICE_ACCOUNT is not set');
        const json = raw.trim().startsWith('{') ? raw : Buffer.from(raw, 'base64').toString('utf8');
        admin.initializeApp({ credential: admin.credential.cert(JSON.parse(json)) });
    }
    db = admin.firestore();
    return db;
}

async function saveOrder(order) {
    if (process.env.ORDERS_DRY_RUN === 'true') return;
    await getDb().collection('orders').doc(order.id).set(order);
}

module.exports = { saveOrder };
