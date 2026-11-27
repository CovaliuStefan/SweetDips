import React from 'react';
import { Link } from 'react-router-dom';
import { MENU, unitPrice, formatPrice } from '../../domain/menu';
import { img } from '../../assets';

// four recipes from the real menu data, each priced as one whole banana
const PICKS = [
    { topping: 'darkChocolate', candy: 'oreo' },
    { topping: 'whiteChocolate', candy: 'twix' },
    { topping: 'darkChocolate', candy: 'nuci' },
    { topping: 'whiteChocolate', candy: 'multicolorChocolateCandy' },
];

export default function Signature() {
    return (
        <section className="home-section" aria-labelledby="sig-title">
            <div className="container">
                <div className="home-head">
                    <h2 id="sig-title" className="home-h2">Din meniu</h2>
                    <Link to="/meniu" className="home-link">Tot meniul</Link>
                </div>
                <ul className="home-sig">
                    {PICKS.map(({ topping, candy }) => {
                        const t = MENU.toppings[topping];
                        const c = MENU.candies[candy];
                        const price = unitPrice({ topping, candy }) * MENU.shapes.full.pieces;
                        return (
                            <li key={topping + candy}>
                                <Link to="/meniu" className="home-card lift">
                                    <span className="home-card__img zoom-frame">
                                        <img src={img(c.image)} alt="" width="800" height="560" loading="lazy" />
                                        <img className="home-card__chip" src={img(t.image)} alt="" width="64" height="64" loading="lazy" />
                                    </span>
                                    <span className="home-card__name">{t.label} cu {c.label.toLowerCase()}</span>
                                    <span className="home-card__price">de la {formatPrice(price)}</span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </section>
    );
}
