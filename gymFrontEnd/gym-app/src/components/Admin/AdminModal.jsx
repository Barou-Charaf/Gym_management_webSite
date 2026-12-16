import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import './admin.css';

let openDialogs = 0;
let previousOverflow = '';

export default function AdminModal({ children, onClose, label = 'Administration dialog', size = 'medium', busy = false }) {
    const ref = useRef(null);
    const closeRef = useRef(onClose);
    closeRef.current = onClose;
    useEffect(() => {
        const dialog = ref.current;
        const previousFocus = document.activeElement;
        if (openDialogs === 0) previousOverflow = document.body.style.overflow;
        openDialogs++;
        document.body.style.overflow = 'hidden';
        dialog.showModal();
        return () => {
            dialog.close();
            openDialogs--;
            if (openDialogs === 0) document.body.style.overflow = previousOverflow;
            if (previousFocus?.isConnected) previousFocus.focus();
        };
    }, []);
    return createPortal(<dialog ref={ref} className={`sg-admin admin-modal admin-modal-${size}`} aria-label={label}
        onCancel={event => { event.preventDefault(); if (!busy) closeRef.current?.(); }}
        onClick={event => {
            if (event.target !== event.currentTarget || busy) return;
            const r = event.currentTarget.getBoundingClientRect();
            if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) closeRef.current?.();
        }}>{children}</dialog>, document.fullscreenElement || document.body);
}
