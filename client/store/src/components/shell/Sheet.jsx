import React, { useEffect, useRef } from 'react';

// A side sheet built on the native <dialog>: showModal() gives the focus trap, Esc, the inert page
// behind it and the backdrop. A click on the backdrop (the dialog element itself) closes it too.
export default function Sheet({ open, onClose, side = 'right', label, className = '', children }) {
    const ref = useRef(null);

    useEffect(() => {
        const dialog = ref.current;
        if (!dialog) return;
        if (open && !dialog.open) dialog.showModal();
        if (!open && dialog.open) dialog.close();
    }, [open]);

    return (
        <dialog
            ref={ref}
            className={`sd-sheet sd-sheet--${side} ${className}`}
            aria-label={label}
            // light dismiss where the browser supports it, the click handler below covers the rest
            {...{ closedby: 'any' }}
            onClose={onClose}
            onClick={(e) => { if (e.target === ref.current) ref.current.close(); }}
        >
            {children}
        </dialog>
    );
}
