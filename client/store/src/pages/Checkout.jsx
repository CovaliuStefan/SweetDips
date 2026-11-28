import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { clearCart, selectItems, selectTotal } from '../store/cartSlice';
import { createOrder } from '../services/ordersApi';
import { formatPrice } from '../domain/menu';
import Field from '../components/checkout/Field';
import OrderSummary from '../components/checkout/OrderSummary';
import ConfirmDialog from '../components/checkout/ConfirmDialog';
import { validateCustomer, firstInvalid, pickFieldErrors, NOTE_MAX, FIELD_ORDER } from '../components/checkout/validators';
import { saveLastOrder } from '../components/checkout/orderStorage';
import './checkout.css';

const EMPTY = { name: '', email: '', phone: '', city: '', street: '', note: '', payment: 'cash', website: '' };

const LABELS = { name: 'Nume', email: 'Email', phone: 'Telefon', city: 'Oraș', street: 'Stradă și număr', consent: 'Acord de contact' };

export default function Checkout() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const items = useSelector(selectItems);
    const total = useSelector(selectTotal);

    const [values, setValues] = useState(EMPTY);
    const [consent, setConsent] = useState(false);
    const [touched, setTouched] = useState({});
    const [serverErrors, setServerErrors] = useState({});
    const [submitted, setSubmitted] = useState(false);
    const [sending, setSending] = useState(false);
    const [formError, setFormError] = useState('');
    const [confirmClear, setConfirmClear] = useState(false);
    const summaryRef = useRef(null);

    useEffect(() => { document.title = 'Finalizează comanda | SweetDips'; }, []);

    const check = useMemo(() => validateCustomer(values, { consent }), [values, consent]);
    // a client message shows after the field was left or after a send attempt, a server message until the field is edited
    const errorFor = (field) => serverErrors[field] || ((touched[field] || submitted) ? check.errors[field] : undefined);

    const set = (field) => (event) => {
        setValues((v) => ({ ...v, [field]: event.target.value }));
        if (serverErrors[field]) setServerErrors(({ [field]: _gone, ...rest }) => rest);
    };
    const blur = (field) => () => setTouched((t) => ({ ...t, [field]: true }));

    const visibleErrors = FIELD_ORDER.filter((f) => errorFor(f));

    // after a render, because the fields are disabled while an order is being sent
    const focusField = (field) => {
        requestAnimationFrame(() => {
            const el = document.getElementById(field);
            if (el) el.focus();
        });
    };

    async function onSubmit(event) {
        event.preventDefault();
        if (sending) return;
        setFormError('');
        setSubmitted(true);

        // a hidden field real visitors never see: if it is filled, a bot did it, so nothing is sent
        if (values.website) return;

        if (!check.ok) {
            const first = firstInvalid(check.errors);
            // the summary is announced first, then focus goes to the first wrong field
            if (first) focusField(first);
            return;
        }

        setSending(true);
        try {
            const result = await createOrder({
                customer: { ...check.value, payment: values.payment },
                items,
                note: values.note,
            });
            const order = { orderId: result.orderId, total: result.total, currency: result.currency, pieces: result.pieces, demo: Boolean(result.demo), city: check.value.city, payment: values.payment };
            saveLastOrder(order);
            navigate('/comanda/multumim', { replace: true, state: { order } });
            dispatch(clearCart());
        } catch (err) {
            // the cart stays: nothing is lost, the person can try again
            const fields = pickFieldErrors(err.details);
            setServerErrors(fields);
            setFormError(err.message || 'Nu am putut trimite comanda. Încearcă din nou.');
            setSending(false);
            const first = firstInvalid(fields);
            if (first) focusField(first); else requestAnimationFrame(() => summaryRef.current?.focus());
        }
    }

    if (items.length === 0) {
        return (
            <div className="container co-page">
                <div className="co-empty">
                    <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 8h12l-1 12H7L6 8Z" /><path d="M9 8a3 3 0 0 1 6 0" /></svg>
                    <h1>Coșul tău este gol</h1>
                    <p>Alege o banană din meniu sau compune-ți una cu ciocolata, bomboanele și sosul tău.</p>
                    <div className="co-actions">
                        <Link to="/meniu" className="btn">Vezi meniul</Link>
                        <Link to="/compune" className="btn btn--ghost">Compune o banană</Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="container co-page">
            <header className="co-header">
                <p className="eyebrow">Comanda ta</p>
                <h1>Finalizează comanda</h1>
                <p className="co-lead">Completează datele de livrare. Te sunăm să confirmăm comanda, iar plata se face la livrare.</p>
            </header>

            <form className="co-grid" onSubmit={onSubmit} noValidate aria-busy={sending}>
                <div className="co-form">
                    {(visibleErrors.length > 0 || formError) && (
                        <div className="co-alert" role="alert" tabIndex={-1} ref={summaryRef}>
                            {formError && <p className="co-alert-title">{formError}</p>}
                            {visibleErrors.length > 0 && (
                                <>
                                    {!formError && <p className="co-alert-title">Mai avem nevoie de câteva date:</p>}
                                    <ul>
                                        {visibleErrors.map((field) => (
                                            <li key={field}>
                                                <a href={`#${field}`} onClick={(e) => { e.preventDefault(); focusField(field); }}>
                                                    {LABELS[field]}: {errorFor(field)}
                                                </a>
                                            </li>
                                        ))}
                                    </ul>
                                </>
                            )}
                        </div>
                    )}

                    <fieldset className="co-fieldset" disabled={sending}>
                        <legend>Date de contact</legend>
                        <Field id="name" label="Nume și prenume" autoComplete="name" required maxLength={80}
                            value={values.name} onChange={set('name')} onBlur={blur('name')} error={errorFor('name')} />
                        <div className="co-row">
                            <Field id="email" label="Email" type="email" autoComplete="email" inputMode="email" required maxLength={120}
                                value={values.email} onChange={set('email')} onBlur={blur('email')} error={errorFor('email')}
                                hint="Aici primești confirmarea comenzii." />
                            <Field id="phone" label="Telefon" type="tel" autoComplete="tel" inputMode="tel" required maxLength={24}
                                value={values.phone} onChange={set('phone')} onBlur={blur('phone')} error={errorFor('phone')}
                                hint="Ex: 0722 123 456" />
                        </div>
                    </fieldset>

                    <fieldset className="co-fieldset" disabled={sending}>
                        <legend>Adresa de livrare</legend>
                        <div className="co-row co-row--city">
                            <Field id="city" label="Oraș" autoComplete="address-level2" required maxLength={60}
                                value={values.city} onChange={set('city')} onBlur={blur('city')} error={errorFor('city')} />
                            <Field id="street" label="Stradă și număr" autoComplete="street-address" required maxLength={120}
                                value={values.street} onChange={set('street')} onBlur={blur('street')} error={errorFor('street')}
                                hint="Adaugă bloc, scară sau apartament dacă este cazul." />
                        </div>
                        <Field id="note" label="Observații pentru curier" optional as="textarea" rows={3} maxLength={NOTE_MAX}
                            value={values.note} onChange={set('note')} hint={`${NOTE_MAX - values.note.length} de caractere rămase`} />
                    </fieldset>

                    <fieldset className="co-fieldset" disabled={sending}>
                        <legend>Plata</legend>
                        <p className="co-hint co-hint--block">Plătești când primești comanda. Spune-ne cum preferi, nu se cere nimic acum.</p>
                        <div className="co-radios">
                            {[
                                { value: 'cash', title: 'Numerar la livrare', text: 'Plătești curierului în lei.' },
                                { value: 'card', title: 'Card la curier', text: 'Curierul are terminal de card.' },
                            ].map((option) => (
                                <label key={option.value} className="co-radio">
                                    <input type="radio" name="payment" value={option.value} checked={values.payment === option.value}
                                        onChange={set('payment')} />
                                    <span className="co-radio-box">
                                        <span className="co-radio-title">{option.title}</span>
                                        <span className="co-radio-text">{option.text}</span>
                                    </span>
                                </label>
                            ))}
                        </div>
                    </fieldset>

                    {/* honeypot: hidden from people and screen readers, bots fill it */}
                    <div className="co-trap" aria-hidden="true">
                        <label htmlFor="website">Nu completa acest câmp</label>
                        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off"
                            value={values.website} onChange={set('website')} />
                    </div>

                    <div className={`co-consent ${errorFor('consent') ? 'has-error' : ''}`}>
                        <label className="co-check">
                            <input id="consent" type="checkbox" checked={consent}
                                onChange={(e) => setConsent(e.target.checked)} onBlur={blur('consent')}
                                aria-invalid={errorFor('consent') ? 'true' : undefined}
                                aria-describedby={errorFor('consent') ? 'consent-error' : undefined} />
                            <span>Sunt de acord să fiu contactat telefonic sau pe email pentru această comandă.</span>
                        </label>
                        {errorFor('consent') && <p id="consent-error" className="co-error">{errorFor('consent')}</p>}
                    </div>
                </div>

                <aside className="co-aside">
                    <OrderSummary onClear={() => setConfirmClear(true)} disabled={sending}>
                        <button type="submit" className="btn btn--banana btn--lg btn--block co-submit" disabled={sending} aria-busy={sending}>
                            {sending ? 'Se trimite comanda…' : `Trimite comanda · ${formatPrice(total)}`}
                        </button>
                        <p className="co-fineprint">Prețul este calculat din meniul nostru la trimitere. Nu ți se cere plata acum.</p>
                    </OrderSummary>
                </aside>
            </form>

            <ConfirmDialog open={confirmClear} title="Golești coșul?" confirmLabel="Da, golește"
                onCancel={() => setConfirmClear(false)}
                onConfirm={() => { setConfirmClear(false); dispatch(clearCart()); }}>
                <p>Toate bananele din comandă vor fi șterse. Poți începe oricând una nouă din meniu.</p>
            </ConfirmDialog>
        </div>
    );
}
