export declare const PageSize: {
    readonly A3: "A3";
    readonly A4: "A4";
    readonly A5: "A5";
    readonly A6: "A6";
    readonly Letter: "Letter";
    readonly Legal: "Legal";
    readonly Tabloid: "Tabloid";
    readonly Custom: "Custom";
};
export type PageSize = typeof PageSize[keyof typeof PageSize];
export declare const Orientation: {
    readonly Portrait: "Portrait";
    readonly Landscape: "Landscape";
};
export type Orientation = typeof Orientation[keyof typeof Orientation];
export declare const DeliveryMode: {
    readonly Json: "json";
    readonly Base64: "base64";
    readonly Inline: "inline";
    readonly Attachment: "attachment";
    readonly Webhook: "webhook";
    readonly S3: "s3";
    readonly GoogleStorage: "google_storage";
};
export type DeliveryMode = typeof DeliveryMode[keyof typeof DeliveryMode];
