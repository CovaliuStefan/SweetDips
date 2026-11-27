import React from 'react';
import { Link } from 'react-router-dom';
import { MENU } from '../../domain/menu';
import { img } from '../../assets';
import { IconArrow } from '../shell/icons';

const count = (obj) => Object.keys(obj).length;

export default function BuildBand() {
    const facts = [
        `${count(MENU.shapes)} forme`,
        `${count(MENU.toppings)} feluri de ciocolată`,
        `${count(MENU.candies)} bomboane și toppinguri`,
        `${count(MENU.sauces)} sosuri`,
    ];
    return (
        <section className="home-band" aria-labelledby="build-title">
            <div className="container">
                <div className="home-band__box">
                    <div className="home-band__text">
                        <p className="eyebrow">Compune-ți banana</p>
                        <h2 id="build-title">Pune în ea exact ce îți place.</h2>
                        <p>Alegi forma, ciocolata, bomboanele și sosul, iar prețul se schimbă pe loc cât timp compui.</p>
                        <ul className="home-band__facts">
                            {facts.map(f => <li key={f}>{f}</li>)}
                        </ul>
                        <Link to="/compune" className="btn btn--banana btn--lg">Începe să compui <IconArrow /></Link>
                    </div>
                    <div className="home-band__photo zoom-frame">
                        <img src={img('banana-in-hand')} alt="O banană în ciocolată cu nuci, ținută în mână" width="1600" height="1200" loading="lazy" />
                    </div>
                </div>
            </div>
        </section>
    );
}
