// A rejected sign-in is a form error, not an expired session. Notify React of
// actual session expiry so protected routes can navigate without a page reload.
const isPublicAuthRequest = (config) => /^\/auth\/(login|register|logout|reset-password|request-reset|verify-reset|ping)\/?$/.test(config?.url || '');

export function installAuthInterceptors(api, { cookies, storage, events }) {
    api.interceptors.request.use((config) => {
        if (!isPublicAuthRequest(config)) {
            const token = cookies.get('token') || storage.getItem('token');
            if (token) config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    });

    api.interceptors.response.use((response) => response, (error) => {
        const token = cookies.get('token') || storage.getItem('token');
        // A delayed response from an older session must not log out a new one.
        if (error.response?.status === 401 && !isPublicAuthRequest(error.config)
            && token && error.config?.headers?.Authorization === `Bearer ${token}`) {
            cookies.remove('token');
            cookies.remove('userRole');
            storage.removeItem('token');
            storage.removeItem('user');
            events.dispatchEvent(new Event('auth:expired'));
        }
        return Promise.reject(error);
    });
}
