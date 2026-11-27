import { config } from '../config';
import { request } from './apiClient';

// Sends the order. The server prices it again from the same menu file,
// so the total shown in the browser is only a preview.
export function createOrder({ customer, items, note }) {
    return request(`${config.api}/.netlify/functions/create-order`, {
        method: 'POST',
        body: {
            customer,
            note,
            items: items.map(({ shape, topping, candy, sauce, qty }) => ({ shape, topping, candy, sauce, qty })),
        },
    });
}
