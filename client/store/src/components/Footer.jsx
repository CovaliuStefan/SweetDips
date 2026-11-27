import React from 'react';
import { Link } from 'react-router-dom';
import { Brand } from './Header';
import { config } from '../config';
import { IconPin, IconMail } from './shell/icons';
import './footer.css';

export default function Footer() {
    return (
        <footer className="sd-footer" id="contact" tabIndex={-1}>
            <div className="container sd-footer__grid">
                <div className="sd-footer__brand">
                    <Brand />
                    <p>Banane înghețate în ciocolată, pe băț. Din meniu sau compuse de tine.</p>
                </div>

                <nav aria-label="Comandă" className="sd-footer__col">
                    <h2>Comandă</h2>
                    <ul>
                        <li><Link to="/meniu">Meniu</Link></li>
                        <li><Link to="/compune">Compune-ți banana</Link></li>
                        <li><Link to="/comanda">Finalizează comanda</Link></li>
                    </ul>
                </nav>

                <div className="sd-footer__col">
                    <h2>Ne găsești</h2>
                    <ul>
                        <li><IconPin /> Rulota SweetDips, City Park Mall</li>
                        <li><IconMail /> <a href={`mailto:${config.contactEmail}`}>{config.contactEmail}</a></li>
                    </ul>
                </div>
            </div>

            <div className="container">
                <div className="sd-footer__bottom">
                    <p>&copy; {new Date().getFullYear()} SweetDips</p>
                    <p>Realizat de Covaliu Stefan-Rebis și Tudor Vlad-Andrei</p>
                </div>
            </div>
        </footer>
    );
}
