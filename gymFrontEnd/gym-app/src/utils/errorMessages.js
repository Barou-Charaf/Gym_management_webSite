const fallbackMessage = 'We couldn’t complete this request. Please try again. If it keeps happening, contact the gym administrator.';
const generic = /^(error|bad request|internal server error|forbidden|unauthorized|not found|network error|request failed with status code \d+|\[object Object\])$/i;

function readable(value) {
    if (typeof value !== 'string') return '';
    const text = value.trim();
    // Never show an HTML error page, serialized object or stack trace in a toast.
    if (!text || text.length > 1200 || /<\/?[a-z][^>]*>|^\s*[{[]|\bat [\w.$]+\(|\b(?:java|org\.springframework)\./i.test(text) || generic.test(text) || /Request failed with status code/i.test(text)) return '';
    return text;
}

export function getErrorMessage(error, fallback = fallbackMessage) {
    const status = error?.response?.status || Number(typeof error === 'string' && error.match(/Request failed with status code (\d+)/i)?.[1]);
    if (status === 413) return 'The upload is too large. Use images of 5 MB or less, with no more than 4 images per product.';
    if (status === 401) return /\/auth\/login/.test(error.config?.url || '')
        ? 'The email or password is incorrect. Check your credentials and try again.'
        : 'Your session has expired. Sign in again to continue.';
    if (status === 403) return 'You don’t have permission to do this. Sign in with the right account or contact the gym administrator.';
    if (status === 429) return 'Too many requests. Wait a moment, then try again.';
    if (error?.code === 'ECONNABORTED' || error?.code === 'ETIMEDOUT') return 'The server took too long to respond. Check whether your change was saved before trying again.';
    if (error?.isAxiosError && !error.response) return 'We couldn’t reach the server. Check your internet connection and try again.';
    if (status >= 500) return 'The server couldn’t complete this request. Please try again shortly. If it keeps happening, contact the gym administrator.';
    const data = error?.response?.data;
    const detail = readable(data?.message) || readable(data?.error) || readable(data)
        || readable(error?.message) || readable(error?.error) || readable(error);
    return detail || fallback;
}

export function notificationMessage(value, type) {
    if (type !== 'error') return typeof value === 'string' ? value : getErrorMessage(value);
    const message = getErrorMessage(value);
    if (/^Failed to /i.test(message) && !/try|please|check|contact|refresh/i.test(message)) {
        return `${message.replace(/[.!]$/, '')}. Please try again. If the problem continues, contact the gym administrator.`;
    }
    return message;
}
