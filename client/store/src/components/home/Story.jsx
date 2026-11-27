import React from 'react';
import { img } from '../../assets';

export default function Story() {
    return (
        <section className="home-section" aria-labelledby="story-title">
            <div className="container home-split home-split--flip">
                <div className="home-split__text">
                    <p className="eyebrow">Povestea noastră</p>
                    <h2 id="story-title" className="home-h2">O rețetă simplă, păstrată simplă</h2>
                    <p>SweetDips înseamnă banane coapte, înghețate pe băț și scufundate în ciocolată. Am plecat de la o idee mică și am păstrat lista scurtă: banane, ciocolată neagră sau albă, bomboane, nuci și sosuri.</p>
                    <p>Restul e la alegerea ta. De la banana simplă până la una cu Oreo, nuci și sos de căpșuni, fiecare bucată se face după comanda ta.</p>
                </div>
                <div className="home-split__photo home-split__photo--tall zoom-frame">
                    <img src={img('bananas-story')} alt="Banane în ciocolată pe un platou, cu caramel și nuci" width="680" height="907" loading="lazy" />
                </div>
            </div>
        </section>
    );
}
