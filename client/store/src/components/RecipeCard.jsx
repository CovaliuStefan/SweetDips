import React, { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { img } from '../assets';
import { MENU, SHAPES, describe, formatPrice } from '../domain/menu';
import { addItem } from '../store/cartSlice';
import { openCart } from './cartUi';
import { priceFor, builderLink } from './menu/recipes';
import './RecipeCard.css';

// One recipe of the menu: two ingredient photos, a pack size, a live price and two actions.
export default function RecipeCard({ recipe }) {
    const dispatch = useDispatch();
    const groupName = useId();
    const [shape, setShape] = useState(SHAPES[0]);
    const [added, setAdded] = useState(false);
    const timer = useRef(null);

    useEffect(() => () => clearTimeout(timer.current), []);

    const topping = MENU.toppings[recipe.topping];
    const candy = recipe.candy ? MENU.candies[recipe.candy] : null;
    const price = priceFor(recipe, shape);

    const add = () => {
        dispatch(addItem({ shape, topping: recipe.topping, candy: recipe.candy, qty: 1 }));
        openCart();
        setAdded(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setAdded(false), 1600);
    };

    return (
        <article className="recipe lift">
            <div className="recipe__media zoom-frame">
                <img className="recipe__topping" src={img(topping.image)} alt="" loading="lazy" width="800" height="600" />
                {candy && <img className="recipe__candy" src={img(candy.image)} alt="" loading="lazy" width="240" height="240" />}
            </div>

            <div className="recipe__body">
                <h3 className="recipe__title">{recipe.name}</h3>
                <p className="recipe__desc">{describe(recipe)}</p>

                <fieldset className="recipe__shapes">
                    <legend className="sr-only">Alege formatul pentru {recipe.name}</legend>
                    {SHAPES.map(key => (
                        <label key={key} className="shape-option">
                            <input type="radio" name={groupName} value={key} checked={shape === key} onChange={() => setShape(key)} />
                            <span className="shape-option__name">{MENU.shapes[key].short}</span>
                            <span className="shape-option__meta">{MENU.shapes[key].pieceLabel}</span>
                        </label>
                    ))}
                </fieldset>

                <div className="recipe__buy">
                    <p className="recipe__price">
                        <strong>{formatPrice(price)}</strong>
                        <span>{MENU.shapes[shape].pieceLabel}</span>
                    </p>
                    <button type="button" className={added ? 'btn btn--banana' : 'btn'} onClick={add}>
                        {added ? 'Adăugat' : 'Adaugă în coș'}
                    </button>
                </div>
                <span className="sr-only" role="status">{added ? `${recipe.name} a fost adăugată în coș.` : ''}</span>

                <Link className="recipe__custom" to={builderLink(recipe, shape)}>Personalizează</Link>
            </div>
        </article>
    );
}
