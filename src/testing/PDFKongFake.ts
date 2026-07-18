import { PDFKongClientInterface } from '../types';

export class PDFKongFake implements PDFKongClientInterface {
  private recordedPayloads: Record<string, any>[] = [];
  private recordedModes: string[] = [];
  private currentPayload: Record<string, any> = {};

  public url(url: string): this {
    this.currentPayload.mode = 'url';
    this.currentPayload.url = url;
    return this;
  }

  public html(html: string): this {
    this.currentPayload.mode = 'html';
    this.currentPayload.html = html;
    return this;
  }

  public office(filePath: string): this {
    this.currentPayload.mode = 'office';
    this.currentPayload.file = filePath;
    return this;
  }

  public image(filePath: string): this {
    this.currentPayload.mode = 'image';
    this.currentPayload.file = filePath;
    return this;
  }

  public merge(filePaths: string[]): this {
    this.currentPayload.mode = 'merge';
    this.currentPayload.files = filePaths;
    return this;
  }

  public watermark(filePath: string): this {
    this.currentPayload.mode = 'watermark';
    this.currentPayload.file = filePath;
    return this;
  }

  public protect(filePath: string): this {
    this.currentPayload.mode = 'protect';
    this.currentPayload.file = filePath;
    return this;
  }

  public raw(payload: Record<string, any>, files: Record<string, string | string[]> = {}): this {
    this.currentPayload = { ...payload };
    if (Object.keys(files).length > 0) {
      this.currentPayload.files = files;
    }
    return this;
  }

  public markdown(markdown: string): this {
    this.currentPayload.mode = 'markdown';
    this.currentPayload.markdown = markdown;
    return this;
  }

  public margins(top = '0px', right = '0px', bottom = '0px', left = '0px'): this {
    this.currentPayload.margin_top = top;
    this.currentPayload.margin_right = right;
    this.currentPayload.margin_bottom = bottom;
    this.currentPayload.margin_left = left;
    return this;
  }

  public customSize(width: string, height: string): this {
    this.currentPayload.page_size = 'Custom';
    this.currentPayload.page_width = width;
    this.currentPayload.page_height = height;
    return this;
  }

  public httpAuth(username: string, password: string): this {
    this.currentPayload.auth_user = username;
    this.currentPayload.auth_password = password;
    return this;
  }

  public location(lat: number, lng: number, accuracy = 100): this {
    this.currentPayload.location_lat = lat;
    this.currentPayload.location_lng = lng;
    this.currentPayload.location_accuracy = accuracy;
    return this;
  }

  public withTextWatermark(text: string, fontSize = 48, color = '#cccccc', opacity = 20): this {
    this.currentPayload.watermark = true;
    this.currentPayload.watermark_text = text;
    this.currentPayload.watermark_font_size = fontSize;
    this.currentPayload.watermark_font_color = color;
    this.currentPayload.watermark_opacity = opacity;
    return this;
  }

  public withImageWatermark(url: string, width: string | null = null, height: string | null = null, opacity = 20): this {
    this.currentPayload.watermark = true;
    this.currentPayload.watermark_img = url;
    this.currentPayload.watermark_opacity = opacity;
    if (width) this.currentPayload.watermark_img_width = width;
    if (height) this.currentPayload.watermark_img_height = height;
    return this;
  }

  public deliverToS3(config: Record<string, any> = {}): this {
    this.currentPayload.delivery_mode = 's3';
    this.currentPayload.async = true;
    this.currentPayload.s3_bucket_name = config.bucketName || 'fake_bucket';
    return this;
  }

  public deliverToGoogleStorage(config: Record<string, any> = {}): this {
    this.currentPayload.delivery_mode = 'google_storage';
    this.currentPayload.async = true;
    this.currentPayload.gcp_project_id = config.projectId || 'fake_project';
    return this;
  }

  public returnAsBase64(): this {
    this.currentPayload.delivery_mode = 'base64';
    return this;
  }

  public deliverToWebhook(endpoint?: string): this {
    this.currentPayload.delivery_mode = 'webhook';
    this.currentPayload.async = true;
    this.currentPayload.webhook_endpoint = endpoint || 'fake_webhook';
    return this;
  }

  public async save(pathStr: string): Promise<boolean> {
    this.recordCurrentCall();
    return true;
  }

  public async toBuffer(): Promise<Buffer> {
    this.recordCurrentCall();
    return Buffer.from('Faked PDF bytes');
  }

  public async getAsBytes(): Promise<Buffer> {
    return this.toBuffer();
  }

  public async send(): Promise<Record<string, any>> {
    this.recordCurrentCall();
    return { status: 'success', message: 'Faked response' };
  }

  public async schema(): Promise<Record<string, any>> {
    return {};
  }

  public async usage(): Promise<Record<string, any>> {
    return {};
  }

  public async list(page = 1, perPage = 15): Promise<Record<string, any>> {
    return {};
  }

  public async remove(taskId: string): Promise<Record<string, any>> {
    return {};
  }

  public async batchStatus(batchId: string): Promise<Record<string, any>> {
    return {};
  }

  public async batchDownload(batchId: string, savePath: string): Promise<boolean> {
    return true;
  }

  public async(enable = true): this {
    this.currentPayload.async = enable;
    return this;
  }

  public retry(times: number, sleepMilliseconds = 0): this {
    this.currentPayload.retry_times = times;
    this.currentPayload.retry_sleep = sleepMilliseconds;
    return this;
  }

  public withOptions(options: Record<string, any>): this {
    this.currentPayload.http_options = options;
    return this;
  }

  public with(key: string, value: any): this {
    this.currentPayload[key] = value;
    return this;
  }

  // Support magic camelCase method mapping to snake_case payload parameters in fake testing
  private getProxy(): this {
    return new Proxy(this, {
      get(target, prop, receiver) {
        if (prop in target) {
          const val = Reflect.get(target, prop, receiver);
          if (typeof val === 'function') {
            return (...args: any[]) => {
              const result = val.apply(target, args);
              if (result === target) {
                return receiver;
              }
              return result;
            };
          }
          return val;
        }

        if (typeof prop === 'string' && prop !== 'then') {
          return (arg?: any) => {
            const snakeKey = prop.replace(/[A-Z]/g, l => `_${l.toLowerCase()}`);
            const value = arg === undefined ? true : arg;
            target.with(snakeKey, value);
            return receiver;
          };
        }

        return Reflect.get(target, prop, receiver);
      }
    }) as any;
  }

  constructor() {
    return this.getProxy();
  }

  private recordCurrentCall(): void {
    this.recordedPayloads.push({ ...this.currentPayload });
    if (this.currentPayload.mode) {
      this.recordedModes.push(this.currentPayload.mode);
    }
    this.currentPayload = {};
  }

  public assertConverted(mode: string, callback?: (payload: Record<string, any>) => boolean): void {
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

  public assertNothingConverted(): void {
    if (this.recordedPayloads.length > 0) {
      throw new Error('A conversion was requested unexpectedly.');
    }
  }
}
