import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import CartDrawer from './CartDrawer';
import { OPEN_CART } from './cartUi';
import './layout.css';

const TITLES = {
    '/': 'SweetDips | Banane în ciocolată, pe băț',
    '/meniu': 'Meniu | SweetDips',
    '/compune': 'Compune-ți banana | SweetDips',
    '/comanda': 'Comanda ta | SweetDips',
    '/comanda/multumim': 'Mulțumim pentru comandă | SweetDips',
};

// Frame of every page: skip link, sticky header, cart drawer, footer.
export default function Layout({ children }) {
    const { pathname } = useLocation();
    const [cartOpen, setCartOpen] = useState(false);
    const [navOpen, setNavOpen] = useState(false);
    const [stuck, setStuck] = useState(false);
    const sentinel = useRef(null);
    const main = useRef(null);
    const first = useRef(true);

    // pages call openCart() after adding something
    useEffect(() => {
        const open = () => setCartOpen(true);
        window.addEventListener(OPEN_CART, open);
        return () => window.removeEventListener(OPEN_CART, open);
    }, []);

    // the header gets a border and a shadow only once it is stuck to the top
    useEffect(() => {
        if (!sentinel.current || !('IntersectionObserver' in window)) return;
        const observer = new IntersectionObserver(([entry]) => setStuck(!entry.isIntersecting));
        observer.observe(sentinel.current);
        return () => observer.disconnect();
    }, []);

    // new page: close the overlays, go to the top, move focus to the content, set the title
    useEffect(() => {
        setNavOpen(false);
        setCartOpen(false);
        document.title = TITLES[pathname] || 'Pagina nu există | SweetDips';
        if (first.current) { first.current = false; return; }
        window.scrollTo(0, 0);
        if (main.current) main.current.focus({ preventScroll: true });
    }, [pathname]);

    return (
        <div className="sd-app">
            <a className="sd-skip" href="#main" onClick={(e) => { e.preventDefault(); main.current && main.current.focus(); main.current && main.current.scrollIntoView(); }}>
                Sari la conținut
            </a>
            <div ref={sentinel} className="sd-sentinel" aria-hidden="true" />
            <Header
                stuck={stuck}
                navOpen={navOpen}
                onNavOpen={() => setNavOpen(true)}
                onNavClose={() => setNavOpen(false)}
                onCartOpen={() => setCartOpen(true)}
            />
            <main id="main" ref={main} tabIndex={-1} className="sd-main">{children}</main>
            <Footer />
            <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
        </div>
    );
}
