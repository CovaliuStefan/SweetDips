import React from 'react';
import { MENU } from '../../domain/menu';
import { img } from '../../assets';

const SHAPE_ICON = { full: 'full-logo', half: 'half-logo', slice: 'slice-logo' };

// The composition of the chosen ingredients: the chocolate as the big round photo,
// the candy overlapping it, the sauce as a color dot. It grows as the customer picks.
export default function Preview({ recipe }) {
    const topping = recipe.topping && MENU.toppings[recipe.topping];
    const candy = recipe.candy && MENU.candies[recipe.candy];
    const sauce = recipe.sauce && MENU.sauces[recipe.sauce];

    return (
        <div className={`preview${topping ? '' : ' preview--empty'}`} role="img"
            aria-label={topping ? `Compoziție: ${topping.label}${candy ? `, ${candy.label}` : ''}${sauce ? `, ${sauce.label}` : ''}` : 'Încă nu ai ales ciocolata'}>
            <span className="preview__ring" />
            {topping ? (
                <img className="preview__main" src={img(topping.image)} alt="" width="320" height="320" />
            ) : (
                <span className="preview__placeholder">Alege ciocolata</span>
            )}
            {candy && <img key={recipe.candy} className="preview__candy" src={img(candy.image)} alt="" width="140" height="140" />}
            {sauce && <span key={recipe.sauce} className="preview__sauce" style={{ background: sauce.swatch }} />}
            <span className="preview__shape">
                <img className="shape-icon" src={img(SHAPE_ICON[recipe.shape])} alt="" width="28" height="28" />
                {MENU.shapes[recipe.shape].short}
            </span>
        </div>
    );
}
