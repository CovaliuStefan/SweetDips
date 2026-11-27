// Optimised images (WebP, max 1600px wide). Use by file name without extension:
//   import { img } from '../assets';  <img src={img('banana-in-hand')} />
const files = require.context('./', false, /\.webp$/);

export const img = (name) => {
    try { return files(`./${name}.webp`); }
    catch (e) { return ''; }
};

export const photos = {
    hero: 'bananas-on-table',
    inHand: 'banana-in-hand',
    plate: 'banana-plate',
    stack: 'banana-chips',
    creative: 'banana-creative',
    tray: 'create-custom-banana',
    jar: 'custom-bananas',
    row: 'horizontal-bananas',
    column: 'verticalbananas',
    story: 'bananas-story',
    truck: 'foodtruck',
    leaves: 'background-leaf',
};
