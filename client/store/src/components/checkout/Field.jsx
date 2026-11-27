import React from 'react';

// One form field: a real label, the control, an optional hint and an error tied to the control.
// The error text is only passed in once the person has left the field or tried to send.
export default function Field({ id, label, error, hint, optional, as = 'input', className = '', ...control }) {
    const hintId = hint ? `${id}-hint` : undefined;
    const errorId = error ? `${id}-error` : undefined;
    const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;
    const Control = as;

    return (
        <div className={`field co-field ${error ? 'has-error' : ''} ${className}`}>
            <label htmlFor={id}>
                {label}
                {optional && <span className="co-optional"> (opțional)</span>}
            </label>
            <Control
                id={id}
                name={id}
                className={`input ${as === 'textarea' ? 'co-textarea' : ''}`}
                aria-invalid={error ? 'true' : undefined}
                aria-describedby={describedBy}
                {...control}
            />
            {hint && <p id={hintId} className="co-hint">{hint}</p>}
            {error && <p id={errorId} className="co-error">{error}</p>}
        </div>
    );
}
