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
exports.HttpClient = void 0;
const https = __importStar(require("https"));
const http = __importStar(require("http"));
const url_1 = require("url");
const exceptions_1 = require("./exceptions");
class HttpClient {
    constructor(timeoutSeconds = 30) {
        this.timeoutMs = timeoutSeconds * 1000;
    }
    async request(method, targetUrl, payload, headers = {}, retryTimes = 0, retrySleepMs = 0, httpOptions = {}) {
        let attempts = 0;
        while (true) {
            try {
                attempts++;
                return await this.sendRequest(method, targetUrl, payload, headers, httpOptions);
            }
            catch (error) {
                const isNetworkOrTimeout = error instanceof Error &&
                    (error.message.includes('timeout') || error.message.includes('ENOTFOUND') || error.message.includes('ECONNREFUSED') || error.message.includes('status code'));
                if (attempts <= retryTimes && isNetworkOrTimeout) {
                    if (retrySleepMs > 0) {
                        await new Promise(resolve => setTimeout(resolve, retrySleepMs));
                    }
                    continue;
                }
                throw error;
            }
        }
    }
    sendRequest(method, targetUrl, payload, headers = {}, httpOptions = {}) {
        return new Promise((resolve, reject) => {
            const parsedUrl = new url_1.URL(targetUrl);
            const isHttps = parsedUrl.protocol === 'https:';
            const transport = isHttps ? https : http;
            let requestBody;
            const requestHeaders = { ...headers };
            if (payload) {
                if ('body' in payload && 'contentType' in payload) {
                    // Multipart payload
                    requestBody = payload.body;
                    requestHeaders['Content-Type'] = payload.contentType;
                    requestHeaders['Content-Length'] = String(payload.body.length);
                }
                else {
                    // JSON payload
                    const jsonString = JSON.stringify(payload);
                    requestBody = Buffer.from(jsonString);
                    requestHeaders['Content-Type'] = 'application/json';
                    requestHeaders['Content-Length'] = String(requestBody.length);
                }
            }
            const options = {
                method,
                hostname: parsedUrl.hostname,
                port: parsedUrl.port || (isHttps ? 443 : 80),
                path: parsedUrl.pathname + parsedUrl.search,
                headers: requestHeaders,
                timeout: this.timeoutMs,
                ...httpOptions
            };
            const req = transport.request(options, (res) => {
                const chunks = [];
                res.on('data', (chunk) => chunks.push(chunk));
                res.on('end', () => {
                    const bodyBuffer = Buffer.concat(chunks);
                    const responseHeaders = {};
                    for (const [key, value] of Object.entries(res.headers)) {
                        if (value !== undefined) {
                            responseHeaders[key.toLowerCase()] = Array.isArray(value) ? value.join(', ') : value;
                        }
                    }
                    const response = {
                        status: res.statusCode || 500,
                        headers: responseHeaders,
                        body: bodyBuffer,
                        json() {
                            try {
                                return JSON.parse(bodyBuffer.toString('utf8'));
                            }
                            catch {
                                return {};
                            }
                        }
                    };
                    if (response.status >= 400) {
                        const errorMsg = `PDFKong API Error: ${bodyBuffer.toString('utf8') || res.statusMessage || response.status}`;
                        const status = response.status;
                        switch (status) {
                            case 401:
                            case 403:
                                reject(new exceptions_1.PDFKongAuthenticationError(errorMsg, status));
                                break;
                            case 402:
                                reject(new exceptions_1.PDFKongInsufficientCreditsError(errorMsg, status));
                                break;
                            case 422:
                                reject(new exceptions_1.PDFKongValidationError(errorMsg, status));
                                break;
                            case 429:
                                reject(new exceptions_1.PDFKongRateLimitError(errorMsg, status));
                                break;
                            default:
                                reject(new exceptions_1.PDFKongError(errorMsg, status));
                        }
                    }
                    else {
                        resolve(response);
                    }
                });
            });
            req.on('timeout', () => {
                req.destroy();
                reject(new exceptions_1.PDFKongError(`Request timeout after ${this.timeoutMs}ms`));
            });
            req.on('error', (err) => {
                reject(err);
            });
            if (requestBody) {
                req.write(requestBody);
            }
            req.end();
        });
    }
}
exports.HttpClient = HttpClient;
