import React from 'react';
import { MAX_QTY } from './helpers';

export default function QuantityStepper({ value, onChange, label }) {
    return (
        <div className="qty" role="group" aria-label={label}>
            <button type="button" className="qty__btn" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Scade cantitatea">
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            </button>
            <output className="qty__value" aria-live="polite">{value}</output>
            <button type="button" className="qty__btn" onClick={() => onChange(value + 1)} disabled={value >= MAX_QTY} aria-label="Crește cantitatea">
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M8 3v10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            </button>
        </div>
    );
}
