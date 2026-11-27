// The last placed order, kept for the thank-you page so a refresh doesn't lose it.
// sessionStorage can be blocked or full: every call is wrapped and the page still works without it.
const KEY = 'sweetdips:last-order';

export function saveLastOrder(order) {
    try { window.sessionStorage.setItem(KEY, JSON.stringify(order)); } catch (e) { /* ignore */ }
}

export function loadLastOrder() {
    try {
        const raw = window.sessionStorage.getItem(KEY);
        const order = raw ? JSON.parse(raw) : null;
        return order && typeof order.orderId === 'string' ? order : null;
    } catch (e) {
        return null;
    }
}

export function clearLastOrder() {
    try { window.sessionStorage.removeItem(KEY); } catch (e) { /* ignore */ }
}
