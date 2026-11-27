import React, { useEffect, useRef } from 'react';

// Native <dialog>: the browser handles focus, Esc and the page behind it.
// The role and aria-modal come with showModal(), so they are not added by hand.
export default function ConfirmDialog({ open, title, children, confirmLabel, cancelLabel = 'Renunț', onConfirm, onCancel }) {
    const ref = useRef(null);

    useEffect(() => {
        const dialog = ref.current;
        if (!dialog) return;
        if (open && !dialog.open) dialog.showModal();
        if (!open && dialog.open) dialog.close();
    }, [open]);

    // a click on the backdrop lands on the dialog element itself: that closes it (light dismiss)
    const onClick = (event) => { if (event.target === ref.current) onCancel(); };

    return (
        <dialog ref={ref} className="co-dialog" aria-labelledby="co-dialog-title" onCancel={(e) => { e.preventDefault(); onCancel(); }} onClick={onClick}>
            <div className="co-dialog-body">
                <h2 id="co-dialog-title">{title}</h2>
                <div className="co-dialog-text">{children}</div>
                <div className="co-dialog-actions">
                    <button type="button" className="btn btn--ghost" onClick={onCancel}>{cancelLabel}</button>
                    <button type="button" className="btn" onClick={onConfirm}>{confirmLabel}</button>
                </div>
            </div>
        </dialog>
    );
}
