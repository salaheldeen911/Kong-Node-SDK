"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.camelToSnake = camelToSnake;
exports.buildMultipartBody = buildMultipartBody;
function camelToSnake(str) {
    return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
}
function buildMultipartBody(fields, files) {
    const boundary = `----PDFKongNodeSDKBoundary${Math.random().toString(36).substring(2)}`;
    const chunks = [];
    // Append fields
    for (const [key, value] of Object.entries(fields)) {
        if (value === undefined || value === null)
            continue;
        // Support simple nested arrays/objects or just primitive values
        const stringVal = typeof value === 'object' ? JSON.stringify(value) : String(value);
        chunks.push(Buffer.from(`--${boundary}\r\n`));
        chunks.push(Buffer.from(`Content-Disposition: form-data; name="${key}"\r\n\r\n`));
        chunks.push(Buffer.from(`${stringVal}\r\n`));
    }
    // Append files
    for (const [fieldName, fileInfo] of Object.entries(files)) {
        chunks.push(Buffer.from(`--${boundary}\r\n`));
        chunks.push(Buffer.from(`Content-Disposition: form-data; name="${fieldName}"; filename="${fileInfo.filename}"\r\n`));
        chunks.push(Buffer.from(`Content-Type: application/octet-stream\r\n\r\n`));
        chunks.push(fileInfo.buffer);
        chunks.push(Buffer.from('\r\n'));
    }
    chunks.push(Buffer.from(`--${boundary}--\r\n`));
    return {
        body: Buffer.concat(chunks),
        contentType: `multipart/form-data; boundary=${boundary}`
    };
}
