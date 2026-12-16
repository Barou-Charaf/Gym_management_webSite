export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_PRODUCT_IMAGES = 4;
export const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp,image/gif';
export const IMAGE_UPLOAD_HINT = 'JPG, PNG, WebP or GIF · up to 5 MB per image';
const types = new Set(IMAGE_ACCEPT.split(','));

export function validateImage(file) {
    if (!file) return 'Choose an image to upload.';
    if (!types.has(file.type)) return `“${file.name}” is not a supported image. Choose a JPG, PNG, WebP or GIF file.`;
    if (!file.size) return `“${file.name}” is empty. Choose another image.`;
    if (file.size > MAX_IMAGE_BYTES) return `“${file.name}” is ${(file.size / 1024 / 1024).toFixed(1)} MB. The limit is 5 MB per image. Resize or compress it, then select it again.`;
    return '';
}

// Accept valid files individually; never silently discard the rest of a selection.
export function selectProductImages(files, currentCount = 0) {
    const accepted = [];
    const errors = [];
    for (const file of files) {
        const error = validateImage(file);
        if (error) errors.push(error);
        else if (currentCount + accepted.length >= MAX_PRODUCT_IMAGES) {
            errors.push(`“${file.name}” was not added. A product can have up to 4 images. Remove a photo before adding another.`);
        } else accepted.push(file);
    }
    return { accepted, errors };
}
