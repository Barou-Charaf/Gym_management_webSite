import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import './shop.css';

export default function ShopDialog({ isOpen, onClose, title, eyebrow, children, className = '', busy = false, onKeyDown }) {
    const dialogRef = useRef(null);
    useEffect(() => {
        if (!isOpen) return;
        const dialog = dialogRef.current;
        const previousFocus = document.activeElement;
        const overflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        dialog.showModal();
        return () => {
            dialog.close();
            document.body.style.overflow = overflow;
            if (previousFocus?.isConnected) previousFocus.focus();
        };
    }, [isOpen]);

    if (!isOpen) return null;
    return createPortal(<dialog ref={dialogRef} aria-label={title} className={`sg-shop-dialog ${className}`}
        onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}
        onClick={event => {
            if (event.target !== event.currentTarget || busy) return;
            const rect = event.currentTarget.getBoundingClientRect();
            if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
        }} onKeyDown={onKeyDown}>
        <header className="sg-shop-dialog-header">
            <div><p className="sg-shop-eyebrow">{eyebrow}</p><h2>{title}</h2></div>
            <button type="button" className="sg-shop-close" aria-label={`Close ${title}`} onClick={onClose} disabled={busy}><X size={20} /></button>
        </header>
        {children}
    </dialog>, document.body);
}
