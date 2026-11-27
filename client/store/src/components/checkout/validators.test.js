import { validateCustomer, normalizeCustomer, firstInvalid, pickFieldErrors, clean } from './validators';

const good = { name: 'Maria Ionescu', email: 'Maria@Example.com', phone: '0722 123 456', city: 'Iași', street: 'Strada Palat 5' };

describe('order form validation (same rules as the server)', () => {
    test('a complete form is valid and gets normalised', () => {
        const { ok, value } = validateCustomer({ ...good, name: '  Maria   Ionescu ' });
        expect(ok).toBe(true);
        expect(value.name).toBe('Maria Ionescu');
        expect(value.email).toBe('maria@example.com');
        expect(value.payment).toBe('cash');
    });

    test('each field reports its own message', () => {
        const { ok, errors } = validateCustomer({ name: 'M', email: 'nope', phone: '12', city: '', street: 'ab' });
        expect(ok).toBe(false);
        expect(Object.keys(errors)).toEqual(['name', 'email', 'phone', 'city', 'street']);
    });

    test('phone accepts the usual Romanian formats and rejects letters', () => {
        ['0722123456', '+40 722 123 456', '021 123 4567', '0722.123.456'].forEach((phone) => {
            expect(validateCustomer({ ...good, phone }).errors.phone).toBeUndefined();
        });
        ['abc12345678', '123', '+', ''].forEach((phone) => {
            expect(validateCustomer({ ...good, phone }).errors.phone).toBeDefined();
        });
    });

    test('email needs a domain with a dot', () => {
        expect(validateCustomer({ ...good, email: 'a@b' }).errors.email).toBeDefined();
        expect(validateCustomer({ ...good, email: 'a@b.ro' }).errors.email).toBeUndefined();
    });

    test('consent is checked only when it is asked for', () => {
        expect(validateCustomer(good, { consent: false }).errors.consent).toMatch(/acordul/);
        expect(validateCustomer(good, { consent: true }).errors.consent).toBeUndefined();
    });

    test('the payment choice falls back to cash', () => {
        expect(normalizeCustomer({ payment: 'card' }).payment).toBe('card');
        expect(normalizeCustomer({ payment: 'bitcoin' }).payment).toBe('cash');
    });

    test('long text is cut like the server does', () => {
        expect(clean('x'.repeat(200), 80)).toHaveLength(80);
        expect(clean(42, 10)).toBe('');
    });

    test('firstInvalid follows the order of the form', () => {
        expect(firstInvalid({ street: 'x', email: 'y' })).toBe('email');
        expect(firstInvalid({})).toBeNull();
    });

    test('pickFieldErrors keeps only known fields with text', () => {
        expect(pickFieldErrors({ email: 'Greșit', hack: 'x', phone: 5 })).toEqual({ email: 'Greșit' });
        expect(pickFieldErrors(null)).toEqual({});
    });
});
