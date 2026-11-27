// Everything that comes from the environment, in one place.
export const config = {
    // empty = same site (Netlify functions live next to the pages)
    api: (process.env.REACT_APP_API_URL || '').replace(/\/$/, ''),
    contactEmail: 'frostybanana22@gmail.com',
};
