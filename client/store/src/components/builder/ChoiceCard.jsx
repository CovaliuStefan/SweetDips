import React from 'react';

// One option of a step: a real radio input, drawn as a card.
// The input stays in the page (visually hidden) so the keyboard and screen readers work natively.
export default function ChoiceCard({ name, value, checked, onChange, title, detail, price, media, variant = 'card', describedBy }) {
    return (
        <label className={`choice choice--${variant}`}>
            <input
                type="radio"
                className="choice__input"
                name={name}
                value={value}
                checked={checked}
                onChange={() => onChange(value)}
                aria-describedby={describedBy}
            />
            {media && <span className="choice__media" aria-hidden="true">{media}</span>}
            <span className="choice__text">
                <span className="choice__title">{title}</span>
                {detail && <span className="choice__detail">{detail}</span>}
            </span>
            {price !== undefined && <span className="choice__price">{price}</span>}
        </label>
    );
}
