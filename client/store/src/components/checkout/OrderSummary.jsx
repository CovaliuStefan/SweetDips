import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setQty, removeItem, selectItems, selectTotal, selectPieces } from '../../store/cartSlice';
import { MENU, describe, linePrice, piecesOf, formatPrice } from '../../domain/menu';

const Icon = ({ d }) => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

// The order lines with a quantity stepper, and the total. `children` renders under the total (the submit button).
export default function OrderSummary({ onClear, disabled = false, children }) {
    const dispatch = useDispatch();
    const items = useSelector(selectItems);
    const total = useSelector(selectTotal);
    const pieces = useSelector(selectPieces);

    return (
        <section className="co-summary" aria-labelledby="co-summary-title">
            <div className="co-summary-head">
                <h2 id="co-summary-title">Comanda ta</h2>
                {onClear && (
                    <button type="button" className="co-link" onClick={onClear} disabled={disabled}>Golește coșul</button>
                )}
            </div>

            <ul className="co-lines">
                {items.map((item) => {
                    const shape = MENU.shapes[item.shape];
                    const name = `${shape.label}, ${describe(item)}`;
                    return (
                        <li key={item.id} className="co-line">
                            <div className="co-line-text">
                                <p className="co-line-title">{shape.label}</p>
                                <p className="co-line-desc">{describe(item)}</p>
                                <p className="co-line-meta">{shape.pieceLabel} · {piecesOf(item)} {piecesOf(item) === 1 ? 'bucată' : 'bucăți'} în total</p>
                            </div>
                            <div className="co-line-side">
                                <p className="co-line-price">{formatPrice(linePrice(item))}</p>
                                <div className="co-stepper" role="group" aria-label={`Cantitate: ${name}`}>
                                    <button type="button" aria-label="Scade cantitatea" disabled={disabled}
                                        onClick={() => dispatch(setQty({ id: item.id, qty: item.qty - 1 }))}>
                                        <Icon d="M5 12h14" />
                                    </button>
                                    <output aria-live="polite">{item.qty}</output>
                                    <button type="button" aria-label="Crește cantitatea" disabled={disabled || item.qty >= 30}
                                        onClick={() => dispatch(setQty({ id: item.id, qty: item.qty + 1 }))}>
                                        <Icon d="M12 5v14M5 12h14" />
                                    </button>
                                </div>
                                <button type="button" className="co-link co-remove" disabled={disabled}
                                    onClick={() => dispatch(removeItem(item.id))} aria-label={`Șterge din comandă: ${name}`}>
                                    Șterge
                                </button>
                            </div>
                        </li>
                    );
                })}
            </ul>

            <dl className="co-totals">
                <div><dt>Produse</dt><dd>{pieces} {pieces === 1 ? 'bucată' : 'bucăți'}</dd></div>
                <div><dt>Livrare</dt><dd>Plătești la livrare</dd></div>
                <div className="co-total"><dt>Total</dt><dd>{formatPrice(total)}</dd></div>
            </dl>
            {children}
        </section>
    );
}
