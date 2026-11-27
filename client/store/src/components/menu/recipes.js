// The menu recipes are built from the domain data, never typed by hand:
// every topping plain, and every topping with each candy.
import { MENU, linePrice } from '../../domain/menu';

const SHORT = { darkChocolate: 'Neagră', whiteChocolate: 'Albă' };
// how each candy reads inside a name ("Neagră cu Oreo")
const WITH = {
    oreo: 'cu Oreo',
    twix: 'cu Twix',
    nuci: 'cu nuci',
    darkChocolateCandy: 'cu fulgi de ciocolată',
    multicolorChocolateCandy: 'cu bomboane colorate',
};
// URL value for the ?ciocolata= filter
export const FILTERS = [
    { value: 'toate', label: 'Toate', topping: null },
    { value: 'neagra', label: 'Ciocolată neagră', topping: 'darkChocolate' },
    { value: 'alba', label: 'Ciocolată albă', topping: 'whiteChocolate' },
];

export function recipeName(topping, candy) {
    const base = SHORT[topping] || MENU.toppings[topping].label;
    return candy ? `${base} ${WITH[candy] || `cu ${MENU.candies[candy].label.toLowerCase()}`}` : `${base} clasică`;
}

export function buildRecipes(menu = MENU) {
    const recipes = [];
    Object.keys(menu.toppings).forEach(topping => {
        [null, ...Object.keys(menu.candies)].forEach(candy => {
            recipes.push({ id: `${topping}-${candy || 'clasic'}`, name: recipeName(topping, candy), topping, candy });
        });
    });
    return recipes;
}

export function filterRecipes(recipes, value) {
    const filter = FILTERS.find(f => f.value === value);
    return filter && filter.topping ? recipes.filter(r => r.topping === filter.topping) : recipes;
}

export const priceFor = (recipe, shape) => linePrice({ shape, topping: recipe.topping, candy: recipe.candy, qty: 1 });

// the cheapest pack of a recipe (its first shape is the smallest)
export const minPrice = (recipe, menu = MENU) =>
    Math.min(...Object.keys(menu.shapes).map(shape => priceFor(recipe, shape)));

export function priceRange(recipes, menu = MENU) {
    const prices = recipes.map(r => minPrice(r, menu));
    return { min: Math.min(...prices), max: Math.max(...prices) };
}

// price of one piece, the number the intro quotes ("de la 7 lei bucata")
export const cheapestPiece = (recipes) => Math.min(...recipes.map(r => priceFor(r, 'full')));

// "/compune?topping=darkChocolate&candy=oreo&shape=half" for the builder
export function builderLink(recipe, shape) {
    const params = new URLSearchParams({ topping: recipe.topping });
    if (recipe.candy) params.set('candy', recipe.candy);
    if (shape) params.set('shape', shape);
    return `/compune?${params.toString()}`;
}
