export declare class PDFKongError extends Error {
    statusCode?: number;
    constructor(message: string, statusCode?: number);
}
export declare class PDFKongAuthenticationError extends PDFKongError {
}
export declare class PDFKongInsufficientCreditsError extends PDFKongError {
}
export declare class PDFKongValidationError extends PDFKongError {
}
export declare class PDFKongRateLimitError extends PDFKongError {
}
