export declare function camelToSnake(str: string): string;
export declare function buildMultipartBody(fields: Record<string, any>, files: Record<string, {
    buffer: Buffer;
    filename: string;
}>): {
    body: Buffer;
    contentType: string;
};
