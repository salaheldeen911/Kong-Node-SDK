import * as fs from 'fs';
import * as path from 'path';
import { PDFKongConfig, PDFKongClientInterface } from './types';
import { HttpClient } from './HttpClient';
import { camelToSnake, buildMultipartBody } from './utils';
import { PDFKongError } from './exceptions';
import { PDFKongFake } from './testing/PDFKongFake';

export class PDFKongClientBuilder implements PDFKongClientInterface {
  private config: PDFKongConfig;
  private payload: Record<string, any> = {};
  private filePath: string | null = null;
  private files: string[] = [];
  private rawFiles: Record<string, string | string[]> = {};
  private isRaw = false;
  private retryTimes = 0;
  private retrySleep = 0;
  private httpOptions: Record<string, any> = {};

  constructor(config: PDFKongConfig) {
    this.config = config;
  }

  public retry(times: number, sleepMilliseconds = 0): this {
    this.retryTimes = times;
    this.retrySleep = sleepMilliseconds;
    return this;
  }

  public withOptions(options: Record<string, any>): this {
    this.httpOptions = options;
    return this;
  }

  public url(url: string): this {
    this.payload.mode = 'url';
    this.payload.url = url;
    return this;
  }

  public html(html: string): this {
    this.payload.mode = 'html';
    this.payload.html = html;
    return this;
  }

  public office(filePath: string): this {
    this.payload.mode = 'office';
    this.filePath = filePath;
    return this;
  }

  public image(filePath: string): this {
    this.payload.mode = 'image';
    this.filePath = filePath;
    return this;
  }

  public merge(filePaths: string[]): this {
    this.payload.mode = 'merge';
    this.files = filePaths;
    return this;
  }

  public watermark(filePath: string): this {
    this.payload.mode = 'watermark';
    this.filePath = filePath;
    return this;
  }

  public protect(filePath: string): this {
    this.payload.mode = 'protect';
    this.filePath = filePath;
    return this;
  }

  public raw(payload: Record<string, any>, files: Record<string, string | string[]> = {}): this {
    this.isRaw = true;
    this.payload = { ...payload };
    this.rawFiles = { ...files };
    return this;
  }

  public async schema(): Promise<Record<string, any>> {
    const baseUrl = this.config.baseUrl || 'https://pdfkong.online/api/v1';
    const endpoint = `${baseUrl.replace(/\/$/, '')}/parameters`;
    const client = new HttpClient(this.config.timeout || 30);
    const headers = this.buildHeaders();

    const response = await client.request('GET', endpoint, undefined, headers, this.retryTimes, this.retrySleep, this.httpOptions);
    const json = response.json();
    return json.data || {};
  }

  public markdown(markdown: string): this {
    this.payload.mode = 'markdown';
    this.payload.markdown = markdown;
    return this;
  }

  public margins(top = '0px', right = '0px', bottom = '0px', left = '0px'): this {
    this.payload.margin_top = top;
    this.payload.margin_right = right;
    this.payload.margin_bottom = bottom;
    this.payload.margin_left = left;
    return this;
  }

  public customSize(width: string, height: string): this {
    this.payload.page_size = 'Custom';
    this.payload.page_width = width;
    this.payload.page_height = height;
    return this;
  }

  public httpAuth(username: string, password: string): this {
    this.payload.auth_user = username;
    this.payload.auth_password = password;
    return this;
  }

  public location(lat: number, lng: number, accuracy = 100): this {
    this.payload.location_lat = lat;
    this.payload.location_lng = lng;
    this.payload.location_accuracy = accuracy;
    return this;
  }

  public withTextWatermark(text: string, fontSize = 48, color = '#cccccc', opacity = 20): this {
    this.payload.watermark = true;
    this.payload.watermark_text = text;
    this.payload.watermark_font_size = fontSize;
    this.payload.watermark_font_color = color;
    this.payload.watermark_opacity = opacity;
    return this;
  }

  public withImageWatermark(url: string, width: string | null = null, height: string | null = null, opacity = 20): this {
    this.payload.watermark = true;
    this.payload.watermark_img = url;
    this.payload.watermark_opacity = opacity;
    if (width) this.payload.watermark_img_width = width;
    if (height) this.payload.watermark_img_height = height;
    return this;
  }

  public deliverToS3(config: Record<string, any> = {}): this {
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

  public deliverToGoogleStorage(config: Record<string, any> = {}): this {
    this.payload.delivery_mode = 'google_storage';
    this.payload.async = true;

    this.payload.gcp_project_id = config.projectId || this.config.googleStorage?.projectId;
    this.payload.gcp_user_email = config.userEmail || this.config.googleStorage?.userEmail;
    this.payload.gcp_private_key = config.privateKey || this.config.googleStorage?.privateKey;
    this.payload.gcp_bucket_name = config.bucketName || this.config.googleStorage?.bucketName;

    return this;
  }

  public returnAsBase64(): this {
    this.payload.delivery_mode = 'base64';
    return this;
  }

  public deliverToWebhook(endpoint?: string): this {
    this.payload.delivery_mode = 'webhook';
    this.payload.async = true;
    this.payload.webhook_endpoint = endpoint || this.config.webhook?.defaultEndpoint;
    return this;
  }

  public with(key: string, value: any): this {
    this.payload[key] = value;
    return this;
  }

  public async save(pathStr: string): Promise<boolean> {
    const buffer = await this.toBuffer();
    await fs.promises.writeFile(pathStr, buffer);
    return true;
  }

  public async toBuffer(): Promise<Buffer> {
    const response = await this.executeConversionRequest();
    return response.body;
  }

  public async getAsBytes(): Promise<Buffer> {
    return this.toBuffer();
  }

  public async send(): Promise<Record<string, any>> {
    const response = await this.executeConversionRequest();
    return response.json();
  }

  public async usage(): Promise<Record<string, any>> {
    const baseUrl = this.config.baseUrl || 'https://pdfkong.online/api/v1';
    const endpoint = `${baseUrl.replace(/\/$/, '')}/usage`;
    const client = new HttpClient(this.config.timeout || 30);
    
    const response = await client.request('GET', endpoint, undefined, this.buildHeaders(), this.retryTimes, this.retrySleep, this.httpOptions);
    return response.json();
  }

  public async list(page = 1, perPage = 15): Promise<Record<string, any>> {
    const baseUrl = this.config.baseUrl || 'https://pdfkong.online/api/v1';
    const endpoint = `${baseUrl.replace(/\/$/, '')}/list?page=${page}&per_page=${perPage}`;
    const client = new HttpClient(this.config.timeout || 30);

    const response = await client.request('GET', endpoint, undefined, this.buildHeaders(), this.retryTimes, this.retrySleep, this.httpOptions);
    return response.json();
  }

  public async remove(taskId: string): Promise<Record<string, any>> {
    const baseUrl = this.config.baseUrl || 'https://pdfkong.online/api/v1';
    const endpoint = `${baseUrl.replace(/\/$/, '')}/remove/${taskId}`;
    const client = new HttpClient(this.config.timeout || 30);

    const response = await client.request('DELETE', endpoint, undefined, this.buildHeaders(), this.retryTimes, this.retrySleep, this.httpOptions);
    return response.json();
  }

  public async batchStatus(batchId: string): Promise<Record<string, any>> {
    const baseUrl = this.config.baseUrl || 'https://pdfkong.online/api/v1';
    const endpoint = `${baseUrl.replace(/\/$/, '')}/batch/${batchId}/status`;
    const client = new HttpClient(this.config.timeout || 30);

    const response = await client.request('GET', endpoint, undefined, this.buildHeaders(), this.retryTimes, this.retrySleep, this.httpOptions);
    return response.json();
  }

  public async batchDownload(batchId: string, savePath: string): Promise<boolean> {
    const baseUrl = this.config.baseUrl || 'https://pdfkong.online/api/v1';
    const endpoint = `${baseUrl.replace(/\/$/, '')}/batch/${batchId}/download`;
    const client = new HttpClient(this.config.timeout || 30);

    const response = await client.request('GET', endpoint, undefined, this.buildHeaders(), this.retryTimes, this.retrySleep, this.httpOptions);
    await fs.promises.writeFile(savePath, response.body);
    return true;
  }

  public async(enable = true): this {
    this.payload.async = enable;
    return this;
  }

  private preValidate(): void {
    if (this.isRaw) return;

    if (!this.config.apiKey) {
      throw new PDFKongError('PDFKong API key is missing. Please set your API key in the configuration.');
    }

    if (!this.payload.mode) {
      throw new PDFKongError('You must specify a conversion source (e.g., url(), html(), office(), or markdown()) before sending the request.');
    }

    const fileModes = ['office', 'image', 'merge', 'watermark', 'protect'];
    if (fileModes.includes(this.payload.mode) && !this.filePath && (!this.files || this.files.length === 0)) {
      throw new PDFKongError('File path(s) required for this conversion mode.');
    }

    if (this.config.storeFile && this.payload.store_file === undefined) {
      this.payload.store_file = true;
    }
  }

  private buildHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Accept': 'application/json',
      'Authorization': `Bearer ${this.config.apiKey}`
    };

    return headers;
  }

  private async executeConversionRequest() {
    this.preValidate();

    const baseUrl = this.config.baseUrl || 'https://pdfkong.online/api/v1';
    const endpoint = `${baseUrl.replace(/\/$/, '')}/convert`;
    const client = new HttpClient(this.config.timeout || 30);

    if (this.config.secretKey) {
      this.payload.secret_key = this.config.secretKey;
    }

    const headers = this.buildHeaders();

    // Prepare files if present
    const filesToUpload: Record<string, { buffer: Buffer; filename: string }> = {};

    if (this.isRaw && Object.keys(this.rawFiles).length > 0) {
      for (const [key, val] of Object.entries(this.rawFiles)) {
        if (Array.isArray(val)) {
          for (let i = 0; i < val.length; i++) {
            const fPath = val[i];
            const buffer = await fs.promises.readFile(fPath);
            filesToUpload[`${key}[${i}]`] = { buffer, filename: path.basename(fPath) };
          }
        } else {
          const buffer = await fs.promises.readFile(val);
          filesToUpload[key] = { buffer, filename: path.basename(val) };
        }
      }
    } else if (this.files.length > 0) {
      for (let i = 0; i < this.files.length; i++) {
        const fPath = this.files[i];
        const buffer = await fs.promises.readFile(fPath);
        filesToUpload[`files[${i}]`] = { buffer, filename: path.basename(fPath) };
      }
    } else if (this.filePath) {
      const buffer = await fs.promises.readFile(this.filePath);
      filesToUpload['file'] = { buffer, filename: path.basename(this.filePath) };
    }

    let requestPayload: any;
    if (Object.keys(filesToUpload).length > 0) {
      requestPayload = buildMultipartBody(this.payload, filesToUpload);
    } else {
      requestPayload = this.payload;
    }

    return await client.request('POST', endpoint, requestPayload, headers, this.retryTimes, this.retrySleep, this.httpOptions);
  }
}

// Proxy wrapper to support Laravel-style magic methods (converting camelCase methods to snake_case payload params)
export function createClient(config: PDFKongConfig): PDFKongClientInterface {
  const client = new PDFKongClientBuilder(config);

  return new Proxy(client, {
    get(target, prop, receiver) {
      // If the property exists on the builder instance, return it
      if (prop in target) {
        const val = Reflect.get(target, prop, receiver);
        if (typeof val === 'function') {
          return (...args: any[]) => {
            const result = val.apply(target, args);
            // If the method returns the builder instance, return the proxy instead
            if (result === target) {
              return receiver;
            }
            return result;
          };
        }
        return val;
      }

      // If it is a string (e.g. dynamic method name), convert to snake_case and add to payload
      if (typeof prop === 'string' && prop !== 'then') {
        return (arg?: any) => {
          const snakeKey = camelToSnake(prop);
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
export class PDFKongStatic {
  private static fakeInstance: PDFKongFake | null = null;

  public static fake(): PDFKongFake {
    this.fakeInstance = new PDFKongFake();
    return this.fakeInstance;
  }

  public static getClient(config: PDFKongConfig): PDFKongClientInterface {
    if (this.fakeInstance) {
      return this.fakeInstance;
    }
    return createClient(config);
  }
}

// Exportable factory function type including the fake() static method
export interface PDFKongFactory {
  (config: PDFKongConfig): PDFKongClientInterface;
  fake(): PDFKongFake;
}

export const PDFKong = ((config: PDFKongConfig): PDFKongClientInterface => {
  return PDFKongStatic.getClient(config);
}) as PDFKongFactory;

PDFKong.fake = () => PDFKongStatic.fake();

