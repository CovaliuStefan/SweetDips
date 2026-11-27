// Validation for the order form. Returns { ok, errors, value } where errors is { field: message }.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[0-9][0-9\s().-]{7,17}$/;

const text = (v, max) => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ').slice(0, max) : '');

function validateCustomer(input = {}) {
    const errors = {};
    const value = {
        name: text(input.name, 80),
        email: text(input.email, 120).toLowerCase(),
        phone: text(input.phone, 24),
        city: text(input.city, 60),
        street: text(input.street, 120),
        payment: input.payment === 'card' ? 'card' : 'cash',
    };
    if (value.name.length < 2) errors.name = 'Scrie numele tău.';
    if (!EMAIL.test(value.email)) errors.email = 'Adresa de email nu este validă.';
    if (!PHONE.test(value.phone)) errors.phone = 'Numărul de telefon nu este valid.';
    if (value.city.length < 2) errors.city = 'Scrie orașul.';
    if (value.street.length < 4) errors.street = 'Scrie strada și numărul.';
    return { ok: Object.keys(errors).length === 0, errors, value };
}

module.exports = { validateCustomer, text };
