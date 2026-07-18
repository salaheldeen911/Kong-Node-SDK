import * as https from 'https';
import * as http from 'http';
import { URL } from 'url';
import {
  PDFKongError,
  PDFKongAuthenticationError,
  PDFKongInsufficientCreditsError,
  PDFKongValidationError,
  PDFKongRateLimitError
} from './exceptions';

export interface HttpResponse {
  status: number;
  headers: Record<string, string>;
  body: Buffer;
  json(): any;
}

export class HttpClient {
  private timeoutMs: number;

  constructor(timeoutSeconds = 30) {
    this.timeoutMs = timeoutSeconds * 1000;
  }

  public async request(
    method: 'GET' | 'POST' | 'DELETE',
    targetUrl: string,
    payload?: { body: Buffer; contentType: string } | Record<string, any>,
    headers: Record<string, string> = {},
    retryTimes = 0,
    retrySleepMs = 0,
    httpOptions: Record<string, any> = {}
  ): Promise<HttpResponse> {
    let attempts = 0;
    
    while (true) {
      try {
        attempts++;
        return await this.sendRequest(method, targetUrl, payload, headers, httpOptions);
      } catch (error) {
        const isNetworkOrTimeout = error instanceof Error && 
          (error.message.includes('timeout') || 
           error.message.includes('ENOTFOUND') || 
           error.message.includes('ECONNREFUSED') || 
           error.message.includes('status code') ||
           error.message.includes('PDFKong API Error'));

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

  private sendRequest(
    method: 'GET' | 'POST' | 'DELETE',
    targetUrl: string,
    payload?: { body: Buffer; contentType: string } | Record<string, any>,
    headers: Record<string, string> = {},
    httpOptions: Record<string, any> = {}
  ): Promise<HttpResponse> {
    return new Promise((resolve, reject) => {
      const parsedUrl = new URL(targetUrl);
      const isHttps = parsedUrl.protocol === 'https:';
      const transport = isHttps ? https : http;

      let requestBody: Buffer | undefined;
      const requestHeaders = { ...headers };

      if (payload) {
        if ('body' in payload && 'contentType' in payload) {
          // Multipart payload
          requestBody = payload.body;
          requestHeaders['Content-Type'] = payload.contentType;
          requestHeaders['Content-Length'] = String(payload.body.length);
        } else {
          // JSON payload
          const jsonString = JSON.stringify(payload);
          requestBody = Buffer.from(jsonString);
          requestHeaders['Content-Type'] = 'application/json';
          requestHeaders['Content-Length'] = String(requestBody.length);
        }
      }

      const options: https.RequestOptions = {
        method,
        hostname: parsedUrl.hostname,
        port: parsedUrl.port || (isHttps ? 443 : 80),
        path: parsedUrl.pathname + parsedUrl.search,
        headers: requestHeaders,
        timeout: this.timeoutMs,
        ...httpOptions
      };

      const req = transport.request(options, (res) => {
        const chunks: Buffer[] = [];
        
        res.on('data', (chunk) => chunks.push(chunk));
        
        res.on('end', () => {
          const bodyBuffer = Buffer.concat(chunks);
          const responseHeaders: Record<string, string> = {};
          
          for (const [key, value] of Object.entries(res.headers)) {
            if (value !== undefined) {
              responseHeaders[key.toLowerCase()] = Array.isArray(value) ? value.join(', ') : value;
            }
          }

          const response: HttpResponse = {
            status: res.statusCode || 500,
            headers: responseHeaders,
            body: bodyBuffer,
            json() {
              try {
                return JSON.parse(bodyBuffer.toString('utf8'));
              } catch {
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
                reject(new PDFKongAuthenticationError(errorMsg, status));
                break;
              case 402:
                reject(new PDFKongInsufficientCreditsError(errorMsg, status));
                break;
              case 422:
                reject(new PDFKongValidationError(errorMsg, status));
                break;
              case 429:
                reject(new PDFKongRateLimitError(errorMsg, status));
                break;
              default:
                reject(new PDFKongError(errorMsg, status));
            }
          } else {
            resolve(response);
          }
        });
      });

      req.on('timeout', () => {
        req.destroy();
        reject(new PDFKongError(`Request timeout after ${this.timeoutMs}ms`));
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
