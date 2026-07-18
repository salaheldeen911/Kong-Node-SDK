"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PDFKongFake = void 0;
class PDFKongFake {
    url(url) {
        this.currentPayload.mode = 'url';
        this.currentPayload.url = url;
        return this;
    }
    html(html) {
        this.currentPayload.mode = 'html';
        this.currentPayload.html = html;
        return this;
    }
    office(filePath) {
        this.currentPayload.mode = 'office';
        this.currentPayload.file = filePath;
        return this;
    }
    merge(filePaths) {
        this.currentPayload.mode = 'merge';
        this.currentPayload.files = filePaths;
        return this;
    }
    watermark(filePath) {
        this.currentPayload.mode = 'watermark';
        this.currentPayload.file = filePath;
        return this;
    }
    protect(filePath) {
        this.currentPayload.mode = 'protect';
        this.currentPayload.file = filePath;
        return this;
    }
    raw(payload, files = {}) {
        this.currentPayload = { ...payload };
        if (Object.keys(files).length > 0) {
            this.currentPayload.files = files;
        }
        return this;
    }
    markdown(markdown) {
        this.currentPayload.mode = 'markdown';
        this.currentPayload.markdown = markdown;
        return this;
    }
    margins(top = '0px', right = '0px', bottom = '0px', left = '0px') {
        this.currentPayload.margin_top = top;
        this.currentPayload.margin_right = right;
        this.currentPayload.margin_bottom = bottom;
        this.currentPayload.margin_left = left;
        return this;
    }
    customSize(width, height) {
        this.currentPayload.page_size = 'Custom';
        this.currentPayload.page_width = width;
        this.currentPayload.page_height = height;
        return this;
    }
    httpAuth(username, password) {
        this.currentPayload.auth_user = username;
        this.currentPayload.auth_password = password;
        return this;
    }
    location(lat, lng, accuracy = 100) {
        this.currentPayload.location_lat = lat;
        this.currentPayload.location_lng = lng;
        this.currentPayload.location_accuracy = accuracy;
        return this;
    }
    withTextWatermark(text, fontSize = 48, color = '#cccccc', opacity = 20) {
        this.currentPayload.watermark = true;
        this.currentPayload.watermark_text = text;
        this.currentPayload.watermark_font_size = fontSize;
        this.currentPayload.watermark_font_color = color;
        this.currentPayload.watermark_opacity = opacity;
        return this;
    }
    withImageWatermark(url, width = null, height = null, opacity = 20) {
        this.currentPayload.watermark = true;
        this.currentPayload.watermark_img = url;
        this.currentPayload.watermark_opacity = opacity;
        if (width)
            this.currentPayload.watermark_img_width = width;
        if (height)
            this.currentPayload.watermark_img_height = height;
        return this;
    }
    deliverToS3(config = {}) {
        this.currentPayload.delivery_mode = 's3';
        this.currentPayload.async = true;
        this.currentPayload.s3_bucket_name = config.bucketName || 'fake_bucket';
        return this;
    }
    deliverToGoogleStorage(config = {}) {
        this.currentPayload.delivery_mode = 'google_storage';
        this.currentPayload.async = true;
        this.currentPayload.gcp_project_id = config.projectId || 'fake_project';
        return this;
    }
    returnAsBase64() {
        this.currentPayload.delivery_mode = 'base64';
        return this;
    }
    deliverToWebhook(endpoint) {
        this.currentPayload.delivery_mode = 'webhook';
        this.currentPayload.async = true;
        this.currentPayload.webhook_endpoint = endpoint || 'fake_webhook';
        return this;
    }
    async save(pathStr) {
        this.recordCurrentCall();
        return true;
    }
    async toBuffer() {
        this.recordCurrentCall();
        return Buffer.from('Faked PDF bytes');
    }
    async send() {
        this.recordCurrentCall();
        return { status: 'success', message: 'Faked response' };
    }
    async schema() {
        return {};
    }
    async usage() {
        return {};
    }
    async list(page = 1, perPage = 15) {
        return {};
    }
    async remove(taskId) {
        return {};
    }
    async batchStatus(batchId) {
        return {};
    }
    async batchDownload(batchId, savePath) {
        return true;
    }
    async(enable = true) {
        this.currentPayload.async = enable;
        return this;
    }
    retry(times, sleepMilliseconds = 0) {
        this.currentPayload.retry_times = times;
        this.currentPayload.retry_sleep = sleepMilliseconds;
        return this;
    }
    withOptions(options) {
        this.currentPayload.http_options = options;
        return this;
    }
    with(key, value) {
        this.currentPayload[key] = value;
        return this;
    }
    // Support magic camelCase method mapping to snake_case payload parameters in fake testing
    getProxy() {
        return new Proxy(this, {
            get(target, prop, receiver) {
                if (prop in target) {
                    const val = Reflect.get(target, prop, receiver);
                    if (typeof val === 'function') {
                        return val.bind(target);
                    }
                    return val;
                }
                if (typeof prop === 'string' && prop !== 'then') {
                    return (arg) => {
                        const snakeKey = prop.replace(/[A-Z]/g, l => `_${l.toLowerCase()}`);
                        const value = arg === undefined ? true : arg;
                        target.with(snakeKey, value);
                        return receiver;
                    };
                }
                return Reflect.get(target, prop, receiver);
            }
        });
    }
    constructor() {
        this.recordedPayloads = [];
        this.recordedModes = [];
        this.currentPayload = {};
        return this.getProxy();
    }
    recordCurrentCall() {
        this.recordedPayloads.push({ ...this.currentPayload });
        if (this.currentPayload.mode) {
            this.recordedModes.push(this.currentPayload.mode);
        }
        this.currentPayload = {};
    }
    assertConverted(mode, callback) {
        const hasMode = this.recordedModes.includes(mode);
        if (!hasMode) {
            throw new Error(`The expected [${mode}] conversion was not requested.`);
        }
        if (callback) {
            const matchingPayloads = this.recordedPayloads.filter(p => p.mode === mode);
            const passed = matchingPayloads.some(p => callback(p));
            if (!passed) {
                throw new Error(`The expected [${mode}] conversion with specific payload was not requested.`);
            }
        }
    }
    assertNothingConverted() {
        if (this.recordedPayloads.length > 0) {
            throw new Error('A conversion was requested unexpectedly.');
        }
    }
}
exports.PDFKongFake = PDFKongFake;
