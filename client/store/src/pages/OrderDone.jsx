import React, { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { config } from '../config';
import { loadLastOrder } from '../components/checkout/orderStorage';
import { formatPrice } from '../domain/menu';
import './checkout.css';

const STEPS = [
    ['Te sunăm', 'Un coleg te sună la numărul din comandă ca să o confirme.'],
    ['Pregătim bananele', 'Le scufundăm în ciocolată și le punem bomboanele alese, proaspăt, după ce ai confirmat.'],
    ['Livrăm în zona orașului', 'Plătești curierului când primești comanda.'],
];

export default function OrderDone() {
    const location = useLocation();
    // the order comes with the navigation; after a refresh it is read from the session
    const order = location.state?.order || loadLastOrder();
    const heading = useRef(null);

    useEffect(() => {
        document.title = order ? 'Comanda a fost trimisă | SweetDips' : 'Nicio comandă | SweetDips';
        heading.current?.focus();
    }, [order]);

    if (!order) {
        return (
            <div className="container co-page">
                <div className="co-empty">
                    <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></svg>
                    <h1 ref={heading} tabIndex={-1}>Nu am găsit nicio comandă</h1>
                    <p>Pagina aceasta apare după ce trimiți o comandă. Dacă tocmai ai comandat și vezi acest mesaj, scrie-ne la <a href={`mailto:${config.contactEmail}`}>{config.contactEmail}</a>.</p>
                    <div className="co-actions">
                        <Link to="/meniu" className="btn">Vezi meniul</Link>
                        <Link to="/" className="btn btn--ghost">Prima pagină</Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="container co-page">
            <div className="co-done">
                <div className="co-done-icon" aria-hidden="true">
                    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
                </div>
                <p className="eyebrow">Comandă trimisă</p>
                <h1 ref={heading} tabIndex={-1}>Mulțumim, am primit comanda!</h1>
                <p className="co-lead">Păstrează numărul comenzii, ți-l cerem dacă ne suni.</p>
                {order.demo && (
                    <p className="co-demo" role="note">
                        Aceasta este o versiune demo: comanda a fost verificată și calculată, dar nu a fost salvată și nu va fi livrată.
                    </p>
                )}

                <dl className="co-receipt">
                    <div><dt>Număr comandă</dt><dd className="co-order-id">{order.orderId}</dd></div>
                    <div><dt>Produse</dt><dd>{order.pieces} {order.pieces === 1 ? 'bucată' : 'bucăți'}</dd></div>
                    <div><dt>Total de plată</dt><dd>{formatPrice(order.total)}</dd></div>
                    {order.city && <div><dt>Livrare în</dt><dd>{order.city}</dd></div>}
                </dl>

                <section className="co-next" aria-labelledby="next-title">
                    <h2 id="next-title">Ce urmează</h2>
                    <ol>
                        {STEPS.map(([title, text]) => (
                            <li key={title}><strong>{title}</strong><span>{text}</span></li>
                        ))}
                    </ol>
                </section>

                <p className="co-fineprint">Ai o întrebare? Scrie-ne la <a href={`mailto:${config.contactEmail}`}>{config.contactEmail}</a>.</p>
                <div className="co-actions">
                    <Link to="/meniu" className="btn">Înapoi la meniu</Link>
                    <Link to="/" className="btn btn--ghost">Prima pagină</Link>
                </div>
            </div>
        </div>
    );
}
