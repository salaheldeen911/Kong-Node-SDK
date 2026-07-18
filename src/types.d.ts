export interface PDFKongConfig {
    apiKey: string;
    secretKey?: string;
    baseUrl?: string;
    timeout?: number;
    storeFile?: boolean;
    webhook?: {
        defaultEndpoint?: string;
    };
    s3?: {
        bucketName?: string;
        accessKeyId?: string;
        secretAccessKey?: string;
        region?: string;
        pathPrefix?: string;
    };
    googleStorage?: {
        projectId?: string;
        userEmail?: string;
        privateKey?: string;
        bucketName?: string;
    };
}
export interface PDFKongClientInterface {
    url(url: string): this;
    html(html: string): this;
    office(filePath: string): this;
    markdown(markdown: string): this;
    merge(filePaths: string[]): this;
    watermark(filePath: string): this;
    protect(filePath: string): this;
    raw(payload: Record<string, any>, files?: Record<string, string | string[]>): this;
    schema(): Promise<Record<string, any>>;
    usage(): Promise<Record<string, any>>;
    list(page?: number, perPage?: number): Promise<Record<string, any>>;
    remove(taskId: string): Promise<Record<string, any>>;
    batchStatus(batchId: string): Promise<Record<string, any>>;
    batchDownload(batchId: string, savePath: string): Promise<boolean>;
    margins(top?: string, right?: string, bottom?: string, left?: string): this;
    customSize(width: string, height: string): this;
    httpAuth(username: string, password: string): this;
    location(lat: number, lng: number, accuracy?: number): this;
    withTextWatermark(text: string, fontSize?: number, color?: string, opacity?: number): this;
    withImageWatermark(url: string, width?: string | null, height?: string | null, opacity?: number): this;
    deliverToS3(config?: {
        bucketName?: string;
        accessKeyId?: string;
        secretAccessKey?: string;
        region?: string;
        bucketKey?: string;
    }): this;
    deliverToGoogleStorage(config?: {
        projectId?: string;
        userEmail?: string;
        privateKey?: string;
        bucketName?: string;
    }): this;
    deliverToWebhook(endpoint?: string): this;
    returnAsBase64(): this;
    async(enable?: boolean): this;
    retry(times: number, sleepMilliseconds?: number): this;
    withOptions(options: Record<string, any>): this;
    with(key: string, value: any): this;
    save(path: string): Promise<boolean>;
    toBuffer(): Promise<Buffer>;
    send(): Promise<Record<string, any>>;
}
