import test from 'node:test';
import assert from 'node:assert/strict';
import axios from 'axios';
import { installAuthInterceptors } from '../src/services/authInterceptors.js';

function setup(status = 401) {
    const values = new Map([['token', 'test-session'], ['user', '{}'], ['userRole', 'admin']]);
    const events = new EventTarget();
    let expirations = 0;
    let request;
    events.addEventListener('auth:expired', () => expirations++);
    const api = axios.create({ adapter: async (config) => {
        request = config;
        throw new axios.AxiosError('Request rejected', 'ERR_BAD_REQUEST', config, null, { status });
    } });
    installAuthInterceptors(api, {
        cookies: { get: key => values.get(key), remove: key => values.delete(key) },
        storage: { getItem: key => values.get(key), removeItem: key => values.delete(key) },
        events,
    });
    return { api, values, getRequest: () => request, expirations: () => expirations };
}

test('bad login stays a form error and never attaches an old token', async () => {
    const state = setup();
    await assert.rejects(state.api.post('/auth/login', { email: 'admin@example.test' }));
    assert.equal(state.getRequest().headers.Authorization, undefined);
    assert.equal(state.values.get('token'), 'test-session');
    assert.equal(state.expirations(), 0);
});

test('password reset failures do not expire the session', async () => {
    const state = setup();
    await assert.rejects(state.api.post('/auth/verify-reset'));
    assert.equal(state.expirations(), 0);
});

test('protected request rejection clears the session and notifies React once', async () => {
    const state = setup();
    await assert.rejects(state.api.get('/admins/metrics/summary'));
    assert.equal(state.getRequest().headers.Authorization, 'Bearer test-session');
    assert.equal(state.values.size, 0);
    assert.equal(state.expirations(), 1);
    await assert.rejects(state.api.get('/admins/metrics/summary'));
    assert.equal(state.expirations(), 1);
});

test('permission and server errors do not log out valid sessions', async () => {
    for (const status of [403, 500]) {
        const state = setup(status);
        await assert.rejects(state.api.get('/admins/metrics/summary'));
        assert.equal(state.values.get('token'), 'test-session');
        assert.equal(state.expirations(), 0);
    }
});

test('late rejection from an old request preserves a newer session', async () => {
    const state = setup();
    state.api.defaults.adapter = async config => {
        state.values.set('token', 'new-session');
        throw new axios.AxiosError('Expired', 'ERR_BAD_REQUEST', config, null, { status: 401 });
    };
    await assert.rejects(state.api.get('/admins/metrics/summary'));
    assert.equal(state.values.get('token'), 'new-session');
    assert.equal(state.expirations(), 0);
});
