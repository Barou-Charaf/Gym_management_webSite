import test from 'node:test';
import assert from 'node:assert/strict';
import { getErrorMessage, notificationMessage } from '../src/utils/errorMessages.js';

test('explains a 413 even if the proxy sends HTML', () => {
    assert.match(getErrorMessage({ response: { status: 413, data: '<html>413 Request Entity Too Large</html>' } }), /5 MB.*4 images/);
});
test('extracts useful API messages without stringifying objects', () => {
    assert.equal(getErrorMessage({ response: { status: 400, data: { message: 'Choose a JPG image.' } } }), 'Choose a JPG image.');
    assert.equal(getErrorMessage({ response: { status: 400, data: { error: 'Email already exists.' } } }), 'Email already exists.');
    for (const response of [{}, '<!DOCTYPE html><html>Bad Gateway</html>', '[object Object]', 'Internal Server Error']) {
        assert.match(getErrorMessage(response), /try again/i);
        assert.doesNotMatch(getErrorMessage(response), /<html>|\[object Object\]/);
    }
});
test('distinguishes connectivity, permission, session and server problems', () => {
    assert.match(getErrorMessage('Failed to update profile: Request failed with status code 413'), /5 MB/);
    assert.match(getErrorMessage({ isAxiosError: true }), /internet connection/);
    assert.match(getErrorMessage({ response: { status: 403 } }), /permission/);
    assert.match(getErrorMessage({ response: { status: 401 } }), /Sign in again/);
    assert.match(getErrorMessage({ response: { status: 401 }, config: { url: '/auth/login' } }), /email or password/);
    assert.match(getErrorMessage({ response: { status: 500, data: { message: 'java.lang.Exception: private details' } } }), /try again shortly/);
});
test('adds a next step to generic failures and keeps success messages intact', () => {
    assert.match(notificationMessage('Failed to save product', 'error'), /save product.*try again/i);
    assert.equal(notificationMessage('Product updated.', 'success'), 'Product updated.');
});
