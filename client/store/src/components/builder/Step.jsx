import React from 'react';

// A step is a fieldset with a legend: screen readers announce "Ciocolata, grup" before the options.
export default function Step({ number, title, hint, error, errorId, children, innerRef }) {
    const hintId = `${errorId}-hint`;
    return (
        <fieldset
            className="step"
            ref={innerRef}
            tabIndex={-1}
            aria-describedby={[hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined}
            aria-invalid={error ? 'true' : undefined}
        >
            <legend className="step__legend">
                <span className="step__number" aria-hidden="true">{number}</span>
                <span className="step__title">{title}</span>
            </legend>
            {hint && <p className="step__hint" id={hintId}>{hint}</p>}
            {children}
            {error && <p className="step__error" id={errorId} role="alert">{error}</p>}
        </fieldset>
    );
}
