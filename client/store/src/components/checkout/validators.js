// Client side checks for the order form. The rules are the same as the server's
// (netlify/functions/lib/validate.js): the server always checks again, this only
// tells people what is wrong before they send.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[0-9][0-9\s().-]{7,17}$/;

export const FIELD_ORDER = ['name', 'email', 'phone', 'city', 'street', 'consent'];
export const NOTE_MAX = 300;

// trims, collapses spaces and cuts to the length the server keeps
export const clean = (value, max) => (typeof value === 'string' ? value.trim().replace(/\s+/g, ' ').slice(0, max) : '');

export function normalizeCustomer(input = {}) {
    return {
        name: clean(input.name, 80),
        email: clean(input.email, 120).toLowerCase(),
        phone: clean(input.phone, 24),
        city: clean(input.city, 60),
        street: clean(input.street, 120),
        payment: input.payment === 'card' ? 'card' : 'cash',
    };
}

// returns { ok, errors, value } with errors as { field: message }
export function validateCustomer(input = {}, { consent = true } = {}) {
    const value = normalizeCustomer(input);
    const errors = {};
    if (value.name.length < 2) errors.name = 'Scrie numele tău.';
    if (!EMAIL.test(value.email)) errors.email = 'Adresa de email nu este validă.';
    if (!PHONE.test(value.phone)) errors.phone = 'Numărul de telefon nu este valid.';
    if (value.city.length < 2) errors.city = 'Scrie orașul.';
    if (value.street.length < 4) errors.street = 'Scrie strada și numărul.';
    if (!consent) errors.consent = 'Bifează acordul ca să te putem suna pentru comandă.';
    return { ok: Object.keys(errors).length === 0, errors, value };
}

// the field that should get focus first, in the order they appear on the page
export const firstInvalid = (errors) => FIELD_ORDER.find((field) => errors[field]) || null;

// keeps only the server messages for fields that exist in the form
export function pickFieldErrors(fields) {
    const out = {};
    if (fields && typeof fields === 'object') {
        FIELD_ORDER.forEach((f) => { if (typeof fields[f] === 'string') out[f] = fields[f]; });
    }
    return out;
}
