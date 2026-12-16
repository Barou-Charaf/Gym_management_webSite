import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import './portal.css';

let openDialogs = 0;
let originalOverflow = '';

export default function PortalDialog({ children, label, onClose, busy = false, className = '' }) {
    const ref = useRef(null);
    const closeRef = useRef(onClose);
    closeRef.current = onClose;

    useEffect(() => {
        const dialog = ref.current;
        const previousFocus = document.activeElement;
        if (!openDialogs) originalOverflow = document.body.style.overflow;
        openDialogs++;
        document.body.style.overflow = 'hidden';
        dialog.showModal();
        return () => {
            dialog.close();
            openDialogs--;
            if (!openDialogs) document.body.style.overflow = originalOverflow;
            if (previousFocus?.isConnected) previousFocus.focus();
        };
    }, []);

    return createPortal(
        <dialog ref={ref} aria-label={label} className={`sg-portal portal-dialog ${className}`}
            onCancel={event => { event.preventDefault(); if (!busy) closeRef.current?.(); }}
            onClick={event => {
                if (event.target !== event.currentTarget || busy) return;
                const bounds = event.currentTarget.getBoundingClientRect();
                if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeRef.current?.();
            }}>
            {children}
        </dialog>, document.body
    );
}
