// Pages call openCart() after adding something; the Layout listens and opens the cart drawer.
export const OPEN_CART = 'sweetdips:open-cart';
export const openCart = () => window.dispatchEvent(new CustomEvent(OPEN_CART));
