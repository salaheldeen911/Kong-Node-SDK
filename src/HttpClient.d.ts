export interface HttpResponse {
    status: number;
    headers: Record<string, string>;
    body: Buffer;
    json(): any;
}
export declare class HttpClient {
    private timeoutMs;
    constructor(timeoutSeconds?: number);
    request(method: 'GET' | 'POST' | 'DELETE', targetUrl: string, payload?: {
        body: Buffer;
        contentType: string;
    } | Record<string, any>, headers?: Record<string, string>, retryTimes?: number, retrySleepMs?: number, httpOptions?: Record<string, any>): Promise<HttpResponse>;
    private sendRequest;
}
