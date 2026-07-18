export const PageSize = {
  A3: 'A3',
  A4: 'A4',
  A5: 'A5',
  A6: 'A6',
  Letter: 'Letter',
  Legal: 'Legal',
  Tabloid: 'Tabloid',
  Custom: 'Custom'
} as const;

export type PageSize = typeof PageSize[keyof typeof PageSize];

export const Orientation = {
  Portrait: 'Portrait',
  Landscape: 'Landscape'
} as const;

export type Orientation = typeof Orientation[keyof typeof Orientation];

export const DeliveryMode = {
  Json: 'json',
  Base64: 'base64',
  Inline: 'inline',
  Attachment: 'attachment',
  Webhook: 'webhook',
  S3: 's3',
  GoogleStorage: 'google_storage'
} as const;

export type DeliveryMode = typeof DeliveryMode[keyof typeof DeliveryMode];
