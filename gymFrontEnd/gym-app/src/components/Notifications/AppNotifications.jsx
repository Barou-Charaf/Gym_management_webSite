import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './notifications.css';

export default function AppNotifications() {
    const [host] = useState(() => {
        const element = document.createElement('aside');
        element.className = 'sg-toast-host';
        element.setAttribute('aria-label', 'Notifications');
        return element;
    });
    useEffect(() => {
        // Native dialogs occupy the top layer. Move the same host into the
        // active dialog so notifications remain visible, clickable and persistent.
        const placeHost = () => {
            const dialogs = [...document.querySelectorAll('dialog[open]')];
            const parent = dialogs.at(-1) || document.fullscreenElement || document.body;
            if (host.parentElement !== parent) parent.appendChild(host);
        };
        placeHost();
        const observer = new MutationObserver(placeHost);
        observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['open'] });
        document.addEventListener('fullscreenchange', placeHost);
        return () => { observer.disconnect(); document.removeEventListener('fullscreenchange', placeHost); host.remove(); };
    }, [host]);
    return createPortal(<ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
    />, host);
}
