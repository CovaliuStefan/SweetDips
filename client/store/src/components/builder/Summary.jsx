import React from 'react';
import { MENU, describe, formatPrice } from '../../domain/menu';
import Preview from './Preview';
import QuantityStepper from './QuantityStepper';
import { priceBreakdown, packLabel, plural, toItem } from './helpers';

// The card next to the steps: preview, recipe, price breakdown, quantity and the buttons.
export default function Summary({ recipe, onQty, onAdd, onAddAnother, editing, status, error, errorId, hintId, innerRef }) {
    const breakdown = priceBreakdown(recipe);

    return (
        <section className="summary" aria-labelledby="summary-title" ref={innerRef}>
            <h2 className="summary__title" id="summary-title">{editing ? 'Modifici această banană' : 'Banana ta'}</h2>
            <Preview recipe={recipe} />

            <div className="summary__recipe">
                <p className="summary__pack">{packLabel(recipe.shape)}</p>
                <p className="summary__sentence">
                    {recipe.topping ? describe(toItem(recipe)) : 'Alege ciocolata, bomboanele și sosul. Rețeta apare aici.'}
                </p>
            </div>

            {breakdown && (
                <dl className="summary__lines">
                    {breakdown.parts.map(part => (
                        <div className="summary__line" key={part.key}>
                            <dt>{part.label}</dt>
                            <dd>{part.price} lei</dd>
                        </div>
                    ))}
                    <div className="summary__line summary__line--sum">
                        <dt>Preț pe bucată</dt>
                        <dd>{breakdown.perPiece} lei</dd>
                    </div>
                    <div className="summary__line">
                        <dt>{breakdown.piecesPerPack} {plural(breakdown.piecesPerPack, 'bucată', 'bucăți')} × {breakdown.qty} {plural(breakdown.qty, 'pachet', 'pachete')}</dt>
                        <dd>{breakdown.pieces} {plural(breakdown.pieces, 'bucată', 'bucăți')}</dd>
                    </div>
                </dl>
            )}

            <div className="summary__qty">
                <span className="summary__qty-label" id="qty-label">Pachete</span>
                <QuantityStepper value={recipe.qty} onChange={onQty} label="Numărul de pachete" />
            </div>

            <p className="summary__total" aria-live="polite" aria-atomic="true">
                <span>Total</span>
                <strong>{breakdown ? formatPrice(breakdown.total) : '—'}</strong>
            </p>

            {!breakdown && <p className="summary__hint" id={hintId}>Alege ciocolata ca să poți adăuga banana în coș.</p>}
            {error && <p className="summary__error" id={errorId} role="alert">{error}</p>}

            <div className="summary__actions">
                <button type="button" className="btn btn--banana btn--lg btn--block" onClick={onAdd} aria-describedby={error ? errorId : (!breakdown ? hintId : undefined)}>
                    {editing ? 'Salvează modificările' : 'Adaugă în coș'}
                </button>
                {!editing && (
                    <button type="button" className="btn btn--ghost btn--block" onClick={onAddAnother} aria-describedby={error ? errorId : (!breakdown ? hintId : undefined)}>
                        Adaugă și compune alta
                    </button>
                )}
            </div>
            <p className="summary__note">Prețurile sunt pe bucată. Ciocolata, bomboanele și sosul se adună. Comanda poate avea cel mult {MENU.maxPiecesPerOrder} de bucăți.</p>
            <p className="sr-only" role="status">{status}</p>
            {status && <p className="summary__status" aria-hidden="true">{status}</p>}
        </section>
    );
}
