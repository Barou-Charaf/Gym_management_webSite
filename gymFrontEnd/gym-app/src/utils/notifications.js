import { createElement, isValidElement } from 'react';
import { toast as baseToast } from 'react-toastify';
import { notificationMessage } from './errorMessages.js';

const titles = { success: 'Done', error: 'Unable to complete the action', warning: 'Please check', info: 'Update' };
function notify(type, content, options = {}) {
    const { title = titles[type], ...rest } = options;
    const message = isValidElement(content) ? content : notificationMessage(content, type);
    return baseToast[type](createElement('div', { className: 'sg-notification' },
        createElement('strong', { className: 'sg-notification-title' }, title),
        createElement('div', { className: 'sg-notification-message' }, message)), {
        autoClose: type === 'error' || type === 'warning' ? false : 5000,
        closeOnClick: false,
        role: type === 'error' ? 'alert' : 'status',
        ...rest,
    });
}

export const toast = Object.assign((content, options) => notify('info', content, options), baseToast, {
    success: (content, options) => notify('success', content, options),
    error: (content, options) => notify('error', content, options),
    warning: (content, options) => notify('warning', content, options),
    warn: (content, options) => notify('warning', content, options),
    info: (content, options) => notify('info', content, options),
});
