"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.PDFKong = exports.PDFKongStatic = exports.PDFKongClientBuilder = void 0;
exports.createClient = createClient;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const HttpClient_1 = require("./HttpClient");
const utils_1 = require("./utils");
const exceptions_1 = require("./exceptions");
const PDFKongFake_1 = require("./testing/PDFKongFake");
class PDFKongClientBuilder {
    constructor(config) {
        this.payload = {};
        this.filePath = null;
        this.files = [];
        this.rawFiles = {};
        this.isRaw = false;
        this.retryTimes = 0;
        this.retrySleep = 0;
        this.httpOptions = {};
        this.config = config;
    }
    retry(times, sleepMilliseconds = 0) {
        this.retryTimes = times;
        this.retrySleep = sleepMilliseconds;
        return this;
    }
    withOptions(options) {
        this.httpOptions = options;
        return this;
    }
    url(url) {
        this.payload.mode = 'url';
        this.payload.url = url;
        return this;
    }
    html(html) {
        this.payload.mode = 'html';
        this.payload.html = html;
        return this;
    }
    office(filePath) {
        this.payload.mode = 'office';
        this.filePath = filePath;
        return this;
    }
    merge(filePaths) {
        this.payload.mode = 'merge';
        this.files = filePaths;
        return this;
    }
    watermark(filePath) {
        this.payload.mode = 'watermark';
        this.filePath = filePath;
        return this;
    }
    protect(filePath) {
        this.payload.mode = 'protect';
        this.filePath = filePath;
        return this;
    }
    raw(payload, files = {}) {
        this.isRaw = true;
        this.payload = { ...payload };
        this.rawFiles = { ...files };
        return this;
    }
    async schema() {
        const baseUrl = this.config.baseUrl || 'https://pdfkong.online/api/v1';
        const endpoint = `${baseUrl.replace(/\/$/, '')}/parameters`;
        const client = new HttpClient_1.HttpClient(this.config.timeout || 30);
        const headers = this.buildHeaders();
        const response = await client.request('GET', endpoint, undefined, headers, this.retryTimes, this.retrySleep, this.httpOptions);
        const json = response.json();
        return json.data || {};
    }
    markdown(markdown) {
        this.payload.mode = 'markdown';
        this.payload.markdown = markdown;
        return this;
    }
    margins(top = '0px', right = '0px', bottom = '0px', left = '0px') {
        this.payload.margin_top = top;
        this.payload.margin_right = right;
        this.payload.margin_bottom = bottom;
        this.payload.margin_left = left;
        return this;
    }
    customSize(width, height) {
        this.payload.page_size = 'Custom';
        this.payload.page_width = width;
        this.payload.page_height = height;
        return this;
    }
    httpAuth(username, password) {
        this.payload.auth_user = username;
        this.payload.auth_password = password;
        return this;
    }
    location(lat, lng, accuracy = 100) {
        this.payload.location_lat = lat;
        this.payload.location_lng = lng;
        this.payload.location_accuracy = accuracy;
        return this;
    }
    withTextWatermark(text, fontSize = 48, color = '#cccccc', opacity = 20) {
        this.payload.watermark = true;
        this.payload.watermark_text = text;
        this.payload.watermark_font_size = fontSize;
        this.payload.watermark_font_color = color;
        this.payload.watermark_opacity = opacity;
        return this;
    }
    withImageWatermark(url, width = null, height = null, opacity = 20) {
        this.payload.watermark = true;
        this.payload.watermark_img = url;
        this.payload.watermark_opacity = opacity;
        if (width)
            this.payload.watermark_img_width = width;
        if (height)
            this.payload.watermark_img_height = height;
        return this;
    }
    deliverToS3(config = {}) {
        this.payload.delivery_mode = 's3';
        this.payload.async = true;
        this.payload.s3_bucket_name = config.bucketName || this.config.s3?.bucketName;
        this.payload.s3_access_key_id = config.accessKeyId || this.config.s3?.accessKeyId;
        this.payload.s3_secret_access_key = config.secretAccessKey || this.config.s3?.secretAccessKey;
        this.payload.s3_region = config.region || this.config.s3?.region || 'us-east-1';
        let key = config.bucketKey;
        if (!key && this.config.s3?.pathPrefix) {
            key = `${this.config.s3.pathPrefix}pdf_${Date.now()}_${Math.random().toString(36).substring(7)}.pdf`;
        }
        if (key) {
            this.payload.s3_bucket_key = key;
        }
        return this;
    }
    deliverToGoogleStorage(config = {}) {
        this.payload.delivery_mode = 'google_storage';
        this.payload.async = true;
        this.payload.gcp_project_id = config.projectId || this.config.googleStorage?.projectId;
        this.payload.gcp_user_email = config.userEmail || this.config.googleStorage?.userEmail;
        this.payload.gcp_private_key = config.privateKey || this.config.googleStorage?.privateKey;
        this.payload.gcp_bucket_name = config.bucketName || this.config.googleStorage?.bucketName;
        return this;
    }
    returnAsBase64() {
        this.payload.delivery_mode = 'base64';
        return this;
    }
    deliverToWebhook(endpoint) {
        this.payload.delivery_mode = 'webhook';
        this.payload.async = true;
        this.payload.webhook_endpoint = endpoint || this.config.webhook?.defaultEndpoint;
        return this;
    }
    with(key, value) {
        this.payload[key] = value;
        return this;
    }
    async save(pathStr) {
        const buffer = await this.toBuffer();
        await fs.promises.writeFile(pathStr, buffer);
        return true;
    }
    async toBuffer() {
        const response = await this.executeConversionRequest();
        return response.body;
    }
    async send() {
        const response = await this.executeConversionRequest();
        return response.json();
    }
    async usage() {
        const baseUrl = this.config.baseUrl || 'https://pdfkong.online/api/v1';
        const endpoint = `${baseUrl.replace(/\/$/, '')}/usage`;
        const client = new HttpClient_1.HttpClient(this.config.timeout || 30);
        const response = await client.request('GET', endpoint, undefined, this.buildHeaders(), this.retryTimes, this.retrySleep, this.httpOptions);
        return response.json();
    }
    async list(page = 1, perPage = 15) {
        const baseUrl = this.config.baseUrl || 'https://pdfkong.online/api/v1';
        const endpoint = `${baseUrl.replace(/\/$/, '')}/list?page=${page}&per_page=${perPage}`;
        const client = new HttpClient_1.HttpClient(this.config.timeout || 30);
        const response = await client.request('GET', endpoint, undefined, this.buildHeaders(), this.retryTimes, this.retrySleep, this.httpOptions);
        return response.json();
    }
    async remove(taskId) {
        const baseUrl = this.config.baseUrl || 'https://pdfkong.online/api/v1';
        const endpoint = `${baseUrl.replace(/\/$/, '')}/remove/${taskId}`;
        const client = new HttpClient_1.HttpClient(this.config.timeout || 30);
        const response = await client.request('DELETE', endpoint, undefined, this.buildHeaders(), this.retryTimes, this.retrySleep, this.httpOptions);
        return response.json();
    }
    async batchStatus(batchId) {
        const baseUrl = this.config.baseUrl || 'https://pdfkong.online/api/v1';
        const endpoint = `${baseUrl.replace(/\/$/, '')}/batch/${batchId}/status`;
        const client = new HttpClient_1.HttpClient(this.config.timeout || 30);
        const response = await client.request('GET', endpoint, undefined, this.buildHeaders(), this.retryTimes, this.retrySleep, this.httpOptions);
        return response.json();
    }
    async batchDownload(batchId, savePath) {
        const baseUrl = this.config.baseUrl || 'https://pdfkong.online/api/v1';
        const endpoint = `${baseUrl.replace(/\/$/, '')}/batch/${batchId}/download`;
        const client = new HttpClient_1.HttpClient(this.config.timeout || 30);
        const response = await client.request('GET', endpoint, undefined, this.buildHeaders(), this.retryTimes, this.retrySleep, this.httpOptions);
        await fs.promises.writeFile(savePath, response.body);
        return true;
    }
    async(enable = true) {
        this.payload.async = enable;
        return this;
    }
    preValidate() {
        if (this.isRaw)
            return;
        if (!this.config.apiKey) {
            throw new exceptions_1.PDFKongError('PDFKong API key is missing. Please set your API key in the configuration.');
        }
        if (!this.payload.mode) {
            throw new exceptions_1.PDFKongError('You must specify a conversion source (e.g., url(), html(), office(), or markdown()) before sending the request.');
        }
        const fileModes = ['office', 'merge', 'watermark', 'protect'];
        if (fileModes.includes(this.payload.mode) && !this.filePath && this.files.length === 0) {
            throw new exceptions_1.PDFKongError('File path(s) required for this conversion mode.');
        }
        if (this.config.storeFile && this.payload.store_file === undefined) {
            this.payload.store_file = true;
        }
    }
    buildHeaders() {
        const headers = {
            'Accept': 'application/json',
            'Authorization': `Bearer ${this.config.apiKey}`
        };
        return headers;
    }
    async executeConversionRequest() {
        this.preValidate();
        const baseUrl = this.config.baseUrl || 'https://pdfkong.online/api/v1';
        const endpoint = `${baseUrl.replace(/\/$/, '')}/convert`;
        const client = new HttpClient_1.HttpClient(this.config.timeout || 30);
        if (this.config.secretKey) {
            this.payload.secret_key = this.config.secretKey;
        }
        const headers = this.buildHeaders();
        // Prepare files if present
        const filesToUpload = {};
        if (this.isRaw && Object.keys(this.rawFiles).length > 0) {
            for (const [key, val] of Object.entries(this.rawFiles)) {
                if (Array.isArray(val)) {
                    for (let i = 0; i < val.length; i++) {
                        const fPath = val[i];
                        const buffer = await fs.promises.readFile(fPath);
                        filesToUpload[`${key}[${i}]`] = { buffer, filename: path.basename(fPath) };
                    }
                }
                else {
                    const buffer = await fs.promises.readFile(val);
                    filesToUpload[key] = { buffer, filename: path.basename(val) };
                }
            }
        }
        else if (this.files.length > 0) {
            for (let i = 0; i < this.files.length; i++) {
                const fPath = this.files[i];
                const buffer = await fs.promises.readFile(fPath);
                filesToUpload[`files[${i}]`] = { buffer, filename: path.basename(fPath) };
            }
        }
        else if (this.filePath) {
            const buffer = await fs.promises.readFile(this.filePath);
            filesToUpload['file'] = { buffer, filename: path.basename(this.filePath) };
        }
        let requestPayload;
        if (Object.keys(filesToUpload).length > 0) {
            requestPayload = (0, utils_1.buildMultipartBody)(this.payload, filesToUpload);
        }
        else {
            requestPayload = this.payload;
        }
        return await client.request('POST', endpoint, requestPayload, headers, this.retryTimes, this.retrySleep, this.httpOptions);
    }
}
exports.PDFKongClientBuilder = PDFKongClientBuilder;
// Proxy wrapper to support Laravel-style magic methods (converting camelCase methods to snake_case payload params)
function createClient(config) {
    const client = new PDFKongClientBuilder(config);
    return new Proxy(client, {
        get(target, prop, receiver) {
            // If the property exists on the builder instance, return it
            if (prop in target) {
                const val = Reflect.get(target, prop, receiver);
                if (typeof val === 'function') {
                    return val.bind(target);
                }
                return val;
            }
            // If it is a string (e.g. dynamic method name), convert to snake_case and add to payload
            if (typeof prop === 'string' && prop !== 'then') {
                return (arg) => {
                    const snakeKey = (0, utils_1.camelToSnake)(prop);
                    // If no arguments, default to true (same as Laravel __call)
                    const value = arg === undefined ? true : arg;
                    target.with(snakeKey, value);
                    return receiver;
                };
            }
            return Reflect.get(target, prop, receiver);
        }
    });
}
// Static facade wrapper
class PDFKongStatic {
    static fake() {
        this.fakeInstance = new PDFKongFake_1.PDFKongFake();
        return this.fakeInstance;
    }
    static getClient(config) {
        if (this.fakeInstance) {
            return this.fakeInstance;
        }
        return createClient(config);
    }
}
exports.PDFKongStatic = PDFKongStatic;
PDFKongStatic.fakeInstance = null;
// Exportable factory function
const PDFKong = (config) => {
    return PDFKongStatic.getClient(config);
};
exports.PDFKong = PDFKong;
// Expose the static fake attachment directly on the factory
exports.PDFKong.fake = () => PDFKongStatic.fake();
