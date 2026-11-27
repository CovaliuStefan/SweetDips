import { buildRecipes, filterRecipes, recipeName, priceFor, minPrice, priceRange, cheapestPiece, builderLink } from './recipes';
import { linePrice, MENU } from '../../domain/menu';

describe('menu recipes', () => {
    const recipes = buildRecipes();

    test('every topping gets a plain recipe and one per candy', () => {
        const perTopping = 1 + Object.keys(MENU.candies).length;
        expect(recipes).toHaveLength(Object.keys(MENU.toppings).length * perTopping);
        expect(new Set(recipes.map(r => r.id)).size).toBe(recipes.length);
    });

    test('names read naturally in Romanian', () => {
        expect(recipeName('darkChocolate', null)).toBe('Neagră clasică');
        expect(recipeName('whiteChocolate', 'nuci')).toBe('Albă cu nuci');
        expect(recipeName('darkChocolate', 'multicolorChocolateCandy')).toBe('Neagră cu bomboane colorate');
    });

    test('the filter keeps one topping, unknown values keep everything', () => {
        const dark = filterRecipes(recipes, 'neagra');
        expect(dark.length).toBeGreaterThan(0);
        expect(dark.every(r => r.topping === 'darkChocolate')).toBe(true);
        expect(filterRecipes(recipes, 'alba').every(r => r.topping === 'whiteChocolate')).toBe(true);
        expect(filterRecipes(recipes, 'toate')).toHaveLength(recipes.length);
        expect(filterRecipes(recipes, 'nimic')).toHaveLength(recipes.length);
    });

    test('prices come from the domain pricing, not from numbers typed here', () => {
        const oreo = recipes.find(r => r.id === 'darkChocolate-oreo');
        expect(priceFor(oreo, 'slice')).toBe(linePrice({ shape: 'slice', topping: 'darkChocolate', candy: 'oreo', qty: 1 }));
        expect(minPrice(oreo)).toBe(priceFor(oreo, 'full'));
    });

    test('the range and the cheapest piece match the data', () => {
        const { min, max } = priceRange(recipes);
        expect(min).toBeLessThanOrEqual(max);
        expect(cheapestPiece(recipes)).toBe(min);
        expect(min).toBe(Math.min(...Object.values(MENU.toppings).map(t => t.price)));
    });

    test('the builder link carries the recipe', () => {
        expect(builderLink({ topping: 'darkChocolate', candy: 'oreo' }, 'half')).toBe('/compune?topping=darkChocolate&candy=oreo&shape=half');
        expect(builderLink({ topping: 'whiteChocolate', candy: null })).toBe('/compune?topping=whiteChocolate');
    });
});
