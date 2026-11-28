// Where orders are saved: Firestore through the Admin SDK (server only).
// Demo mode: with ORDERS_DRY_RUN=true, or when no FIREBASE_SERVICE_ACCOUNT is set, orders are
// validated and priced but not saved, so the shop works on free hosting with no keys at all.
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

// returns { saved } so the caller can tell the visitor when it was only a demo
async function saveOrder(order) {
    if (process.env.ORDERS_DRY_RUN === 'true' || !process.env.FIREBASE_SERVICE_ACCOUNT) return { saved: false };
    await getDb().collection('orders').doc(order.id).set(order);
    return { saved: true };
}

module.exports = { saveOrder };
