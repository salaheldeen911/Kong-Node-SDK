"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeliveryMode = exports.Orientation = exports.PageSize = void 0;
exports.PageSize = {
    A3: 'A3',
    A4: 'A4',
    A5: 'A5',
    A6: 'A6',
    Letter: 'Letter',
    Legal: 'Legal',
    Tabloid: 'Tabloid',
    Custom: 'Custom'
};
exports.Orientation = {
    Portrait: 'Portrait',
    Landscape: 'Landscape'
};
exports.DeliveryMode = {
    Json: 'json',
    Base64: 'base64',
    Inline: 'inline',
    Attachment: 'attachment',
    Webhook: 'webhook',
    S3: 's3',
    GoogleStorage: 'google_storage'
};
