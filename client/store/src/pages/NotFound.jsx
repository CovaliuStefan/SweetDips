import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import './checkout.css';

export default function NotFound() {
    useEffect(() => { document.title = 'Pagina nu există | SweetDips'; }, []);

    return (
        <div className="container co-page">
            <div className="co-empty co-404">
                <p className="co-404-code" aria-hidden="true">404</p>
                <h1>Pagina asta nu există</h1>
                <p>Poate adresa are o greșeală, sau pagina s-a mutat. Încearcă una dintre acestea:</p>
                <div className="co-actions">
                    <Link to="/meniu" className="btn">Vezi meniul</Link>
                    <Link to="/compune" className="btn btn--ghost">Compune o banană</Link>
                    <Link to="/" className="btn btn--ghost">Prima pagină</Link>
                </div>
            </div>
        </div>
    );
}
