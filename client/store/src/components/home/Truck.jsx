import React from 'react';
import { Link } from 'react-router-dom';
import { img } from '../../assets';
import { config } from '../../config';
import { IconPin } from '../shell/icons';

export default function Truck() {
    return (
        <section className="home-section" aria-labelledby="truck-title">
            <div className="container home-split">
                <div className="home-split__photo zoom-frame">
                    <img src={img('foodtruck')} alt="Rulota SweetDips, cu lumini și un meniu la geam" width="614" height="294" loading="lazy" />
                </div>
                <div className="home-split__text">
                    <p className="eyebrow">Unde ne găsești</p>
                    <h2 id="truck-title" className="home-h2">Rulota din City Park Mall</h2>
                    <p>Treci pe la noi, alege din meniu și primești banana proaspăt scufundată în ciocolată. Dacă nu ești în zonă, o comanzi online și ți-o aducem la adresă.</p>
                    <p className="home-split__where"><IconPin /> City Park Mall</p>
                    <div className="home-split__cta">
                        <Link to="/meniu" className="btn">Comandă online</Link>
                        <a className="btn btn--ghost" href={`mailto:${config.contactEmail}`}>Scrie-ne</a>
                    </div>
                </div>
            </div>
        </section>
    );
}
