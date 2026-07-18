export class PDFKongError extends Error {
  public statusCode?: number;

  constructor(message: string, statusCode?: number) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class PDFKongAuthenticationError extends PDFKongError {
  // Thrown for 401 or 403 HTTP status codes
}

export class PDFKongInsufficientCreditsError extends PDFKongError {
  // Thrown for 402 HTTP status code
}

export class PDFKongValidationError extends PDFKongError {
  // Thrown for 422 HTTP status code
}

export class PDFKongRateLimitError extends PDFKongError {
  // Thrown for 429 HTTP status code
}
