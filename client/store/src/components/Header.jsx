import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectCount } from '../store/cartSlice';
import { img } from '../assets';
import Sheet from './shell/Sheet';
import { IconBag, IconMenu, IconClose } from './shell/icons';
import './header.css';

export function scrollToContact() {
    const footer = document.getElementById('contact');
    if (footer) footer.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function Brand({ onClick }) {
    return (
        <Link to="/" className="sd-brand" onClick={onClick} aria-label="SweetDips, prima pagină">
            <img className="sd-brand__icon" src={img('icon-full')} alt="" width="34" height="34" />
            <span className="sd-brand__word">SweetDips</span>
        </Link>
    );
}

// The nav links are shared by the desktop bar and the phone menu.
function NavLinks({ onNavigate }) {
    return (
        <>
            <NavLink to="/meniu" onClick={onNavigate}>Meniu</NavLink>
            <NavLink to="/compune" onClick={onNavigate}>Compune-ți banana</NavLink>
            <button type="button" className="sd-nav__contact" onClick={() => { onNavigate && onNavigate(); setTimeout(scrollToContact, 50); }}>Contact</button>
        </>
    );
}

export default function Header({ stuck, navOpen, onNavOpen, onNavClose, onCartOpen }) {
    const count = useSelector(selectCount);

    return (
        <header className="sd-header" data-stuck={stuck ? 'true' : 'false'}>
            <div className="container sd-header__bar">
                <button type="button" className="sd-iconbtn sd-header__burger" aria-label="Deschide meniul" aria-expanded={navOpen} onClick={onNavOpen}>
                    <IconMenu />
                </button>

                <Brand />

                <nav className="sd-nav" aria-label="Principal">
                    <NavLinks />
                </nav>

                <button type="button" className="sd-cartbtn" onClick={onCartOpen} aria-label={count ? `Coșul, ${count} produse` : 'Coșul, gol'}>
                    <IconBag />
                    <span className="sd-cartbtn__label">Coș</span>
                    {count > 0 && <span className="sd-cartbtn__badge" aria-hidden="true">{count}</span>}
                </button>
            </div>

            <Sheet open={navOpen} onClose={onNavClose} side="left" label="Meniu de navigare" className="sd-navsheet">
                <div className="sd-navsheet__inner">
                    <div className="sd-navsheet__top">
                        <Brand onClick={onNavClose} />
                        <button type="button" className="sd-iconbtn" aria-label="Închide meniul" onClick={onNavClose}><IconClose /></button>
                    </div>
                    <nav className="sd-navsheet__links" aria-label="Principal">
                        <NavLinks onNavigate={onNavClose} />
                    </nav>
                    <Link to="/compune" className="btn btn--banana btn--block btn--lg" onClick={onNavClose}>Compune-ți banana</Link>
                </div>
            </Sheet>
        </header>
    );
}
