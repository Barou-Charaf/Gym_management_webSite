import { isValidElement } from 'react';
import { toast as baseToast } from 'react-toastify';
import { notificationMessage } from './errorMessages.js';

// Keep React-Toastify's original presentation and timing; improve text only.
function notify(type, content, options = {}) {
    const { title, ...rest } = options;
    const message = isValidElement(content) ? content : notificationMessage(content, type);
    const text = type === 'error' && title && typeof message === 'string'
        ? `${title}. ${message}` : message;
    return baseToast[type](text, rest);
}

export const toast = Object.assign((content, options) => notify('info', content, options), baseToast, {
    success: (content, options) => notify('success', content, options),
    error: (content, options) => notify('error', content, options),
    warning: (content, options) => notify('warning', content, options),
    warn: (content, options) => notify('warning', content, options),
    info: (content, options) => notify('info', content, options),
});
