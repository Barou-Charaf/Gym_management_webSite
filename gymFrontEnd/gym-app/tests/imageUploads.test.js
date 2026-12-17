import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX_IMAGE_BYTES, validateImage, selectProductImages } from '../src/utils/imageUploads.js';
const photo = (name = 'photo.jpg', size = MAX_IMAGE_BYTES, type = 'image/jpeg') => ({ name, size, type });

test('accepts a 5 MB image and rejects even one byte above the limit', () => {
    assert.equal(validateImage(photo()), '');
    assert.match(validateImage(photo('large.jpg', MAX_IMAGE_BYTES + 1)), /large.jpg.*limit is 5 MB/);
});
test('rejects empty files and unsupported formats with a useful next step', () => {
    assert.match(validateImage(photo('empty.jpg', 0)), /empty.*Choose another/);
    assert.match(validateImage(photo('phone.heic', 100, 'image/heic')), /phone.heic.*Choose a JPG/);
    assert.match(validateImage(photo('script.svg', 100, 'image/svg+xml')), /not a supported image/);
});
test('keeps valid files, reports each rejected file, and counts saved photos', () => {
    const files = [photo('large.jpg', MAX_IMAGE_BYTES + 1), photo('good.jpg'), photo('extra.jpg')];
    const result = selectProductImages(files, 3);
    assert.deepEqual(result.accepted.map(f => f.name), ['good.jpg']);
    assert.equal(result.errors.length, 2);
    assert.match(result.errors[1], /extra.jpg.*up to 4 images/);
    assert.equal(selectProductImages([photo()], 4).accepted.length, 0);
});
test('allows four maximum-size images across successive selections', () => {
    assert.equal(selectProductImages([photo(), photo()], 2).accepted.length, 2);
    assert.equal(selectProductImages([photo(), photo(), photo(), photo()]).errors.length, 0);
});
