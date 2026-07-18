"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PDFKongRateLimitError = exports.PDFKongValidationError = exports.PDFKongInsufficientCreditsError = exports.PDFKongAuthenticationError = exports.PDFKongError = void 0;
class PDFKongError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.name = this.constructor.name;
        this.statusCode = statusCode;
        Object.setPrototypeOf(this, new.target.prototype);
    }
}
exports.PDFKongError = PDFKongError;
class PDFKongAuthenticationError extends PDFKongError {
}
exports.PDFKongAuthenticationError = PDFKongAuthenticationError;
class PDFKongInsufficientCreditsError extends PDFKongError {
}
exports.PDFKongInsufficientCreditsError = PDFKongInsufficientCreditsError;
class PDFKongValidationError extends PDFKongError {
}
exports.PDFKongValidationError = PDFKongValidationError;
class PDFKongRateLimitError extends PDFKongError {
}
exports.PDFKongRateLimitError = PDFKongRateLimitError;
