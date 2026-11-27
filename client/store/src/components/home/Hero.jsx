import React from 'react';
import { Link } from 'react-router-dom';
import { MENU } from '../../domain/menu';
import { img } from '../../assets';
import { IconArrow } from '../shell/icons';

// cheapest recipe on the menu: the plain whole banana
const fromPrice = Math.min(...Object.values(MENU.toppings).map(t => t.price)) * MENU.shapes.full.pieces;

export default function Hero() {
    return (
        <section className="home-hero" aria-labelledby="home-title">
            <div className="container home-hero__grid">
                <div className="home-hero__text">
                    <p className="eyebrow">Banane înghețate, pe băț</p>
                    <h1 id="home-title">Banane în ciocolată, făcute cum le vrei tu.</h1>
                    <p className="home-hero__lead">
                        Banane întregi, jumătăți sau felii, înghețate și scufundate în ciocolată neagră sau albă.
                        Alegi din meniu sau le compui cu bomboane, nuci și sosuri.
                    </p>
                    <div className="home-hero__cta">
                        <Link to="/meniu" className="btn btn--lg">Vezi meniul <IconArrow /></Link>
                        <Link to="/compune" className="btn btn--lg btn--ghost">Compune-ți banana</Link>
                    </div>
                    <p className="home-hero__fact">De la <strong>{fromPrice} lei</strong> bucata</p>
                </div>

                <div className="home-hero__photo">
                    <img
                        src={img('bananas-on-table')}
                        alt="Banane înghețate în ciocolată cu nuci și bomboane, pe masă"
                        width="1599" height="1066"
                        fetchpriority="high"
                    />
                </div>
            </div>
        </section>
    );
}
