import React, { useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { img, photos } from '../assets';
import { MENU, formatPrice } from '../domain/menu';
import RecipeCard from '../components/RecipeCard';
import { buildRecipes, filterRecipes, priceRange, cheapestPiece, FILTERS } from '../components/menu/recipes';
import './menu.css';

export default function Menu() {
    const [params, setParams] = useSearchParams();
    const recipes = useMemo(() => buildRecipes(), []);
    const active = FILTERS.some(f => f.value === params.get('ciocolata')) ? params.get('ciocolata') : 'toate';
    const visible = filterRecipes(recipes, active);
    const { max } = priceRange(recipes);
    const shapes = Object.values(MENU.shapes);

    useEffect(() => { document.title = 'Meniu | SweetDips'; }, []);

    const choose = (value) => {
        const next = new URLSearchParams(params);
        if (value === 'toate') next.delete('ciocolata'); else next.set('ciocolata', value);
        setParams(next, { replace: true });
    };

    return (
        <div className="menu-page">
            <header className="menu-head container">
                <p className="eyebrow">Meniu</p>
                <h1>Bananele noastre în ciocolată</h1>
                <p className="menu-head__intro">
                    {recipes.length} rețete din ciocolată neagră sau albă, cu Oreo, Twix, nuci, fulgi de ciocolată sau bomboane colorate.
                    O bucată costă de la {formatPrice(cheapestPiece(recipes))}, iar un pachet de {shapes[shapes.length - 1].pieces} bucăți ajunge până la {formatPrice(max)}.
                </p>
            </header>

            <div className="container">
                <div className="menu-filters" role="group" aria-label="Filtrează după ciocolată">
                    {FILTERS.map(f => {
                        const count = filterRecipes(recipes, f.value).length;
                        return (
                            <button key={f.value} type="button" className="chip" aria-pressed={active === f.value} onClick={() => choose(f.value)}>
                                {f.label} <span className="menu-filters__count">{count}</span>
                            </button>
                        );
                    })}
                </div>
                <p className="sr-only" role="status">{visible.length} rețete afișate</p>

                <ul className="recipes">
                    {visible.map(recipe => (
                        <li key={recipe.id} className="recipe-cell"><RecipeCard recipe={recipe} /></li>
                    ))}
                </ul>
            </div>

            <section className="menu-band container" aria-labelledby="menu-band-title">
                <div className="menu-band__inner">
                    <div className="menu-band__text">
                        <h2 id="menu-band-title">Nu găsești ce vrei?</h2>
                        <p>Compune-ți propria banană: alegi ciocolata, bomboanele și sosul, iar prețul se schimbă pe loc, înainte să adaugi în coș.</p>
                        <Link className="btn btn--lg" to="/compune">Compune-ți banana</Link>
                    </div>
                    <div className="menu-band__photo zoom-frame">
                        <img src={img(photos.inHand)} alt="O banană în ciocolată cu nuci, ținută în mână în parc" loading="lazy" width="1600" height="1200" />
                    </div>
                </div>
            </section>
        </div>
    );
}
