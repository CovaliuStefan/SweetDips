import React from 'react';
import { MENU } from '../../domain/menu';
import { img } from '../../assets';

const shapeIcons = { full: 'icon-full', half: 'icon-half', slice: 'icon-slice' };

export default function Steps() {
    return (
        <section className="home-section" aria-labelledby="steps-title">
            <div className="container">
                <h2 id="steps-title" className="home-h2">Cum comanzi</h2>
                <ol className="home-steps">
                    <li className="home-step">
                        <span className="home-step__n" aria-hidden="true">1</span>
                        <h3>Alegi forma</h3>
                        <p>O banană întreagă, jumătăți sau felii. Cu cât sunt mai multe bucăți, cu atât ai ce împărți.</p>
                        <ul className="home-step__shapes">
                            {Object.entries(MENU.shapes).map(([id, s]) => (
                                <li key={id}>
                                    <img src={img(shapeIcons[id])} alt="" width="44" height="44" loading="lazy" />
                                    <span>{s.short}<small>{s.pieceLabel}</small></span>
                                </li>
                            ))}
                        </ul>
                    </li>
                    <li className="home-step">
                        <span className="home-step__n" aria-hidden="true">2</span>
                        <h3>Alegi ciocolata și bomboanele</h3>
                        <p>Ciocolată neagră sau albă, apoi bomboane, nuci sau fulgi de ciocolată și, dacă vrei, un sos deasupra.</p>
                        <div className="home-step__photos">
                            {Object.values(MENU.toppings).map(t => (
                                <img key={t.image} src={img(t.image)} alt={t.label} width="72" height="72" loading="lazy" />
                            ))}
                            {Object.values(MENU.candies).slice(0, 3).map(c => (
                                <img key={c.image} src={img(c.image)} alt={c.label} width="72" height="72" loading="lazy" />
                            ))}
                        </div>
                    </li>
                    <li className="home-step">
                        <span className="home-step__n" aria-hidden="true">3</span>
                        <h3>O primești</h3>
                        <p>Treci pe la rulota din City Park Mall sau comanzi online și o primești la adresa ta.</p>
                    </li>
                </ol>
            </div>
        </section>
    );
}
