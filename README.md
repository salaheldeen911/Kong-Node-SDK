# PDFKong Node.js SDK

A simple, fluent, and powerful Node.js library for interacting with the **PDFKong API**. Convert URLs, HTML, Office documents, and Markdown into high-quality PDF files with ease. Written in TypeScript with dual CommonJS/ES Modules distribution, and **zero production dependencies**.

📚 **PDFKong Documentation:** [https://pdfkong.online/docs/intro](https://pdfkong.online/docs/intro)

---

## 🚀 Installation

Install the package via npm:

```bash
npm install pdfkong
```

---

## ⚙️ Configuration

Initialize the client with your PDFKong API credentials.

```javascript
const { PDFKong } = require('pdfkong');

const client = PDFKong({
  apiKey: 'your-api-key-here',
  secretKey: 'your-secret-key-here', // Optional payload signing
  baseUrl: 'https://pdfkong.online/api/v1', // Optional custom base URL
  timeout: 30, // Optional timeout in seconds (default: 30)
});
```

---

## 📖 Basic Usage

The SDK provides fluent chaining APIs exactly like the Laravel SDK.

### 1. Convert URL to PDF
```javascript
const { PDFKong } = require('pdfkong');
const client = PDFKong({ apiKey: 'your-api-key' });

await client.url('https://google.com')
  .save('output/google.pdf');
```

### 2. Convert HTML to PDF
```javascript
const { PDFKong } = require('pdfkong');
const client = PDFKong({ apiKey: 'your-api-key' });

const htmlContent = '<h1>Hello, PDFKong!</h1><p>Generated from raw HTML.</p>';

const pdfBuffer = await client.html(htmlContent)
  .margins('20px', '20px', '20px', '20px')
  .toBuffer(); // Returns a Buffer, perfect for streaming or HTTP responses. (You can also use .getAsBytes())
```

### 3. Convert Office Documents (Word, Excel, PPT) to PDF
```javascript
const { PDFKong } = require('pdfkong');
const client = PDFKong({ apiKey: 'your-api-key' });

await client.office('documents/invoice.docx')
  .save('public/invoice.pdf');
```

### 4. Convert Markdown to PDF
```javascript
const { PDFKong } = require('pdfkong');
const client = PDFKong({ apiKey: 'your-api-key' });

await client.markdown('# Title \n\n This is a **markdown** text.')
  .save('public/markdown.pdf');
```

### 5. Convert Image to PDF
```javascript
const { PDFKong } = require('pdfkong');
const client = PDFKong({ apiKey: 'your-api-key' });

await client.image('images/photo.jpg')
  .save('public/photo.pdf');
```

---

## 🎨 Formatting and Customization

You can use the fluent API to easily customize your PDF output.

### Margins and Page Size
```javascript
await client.url('https://example.com')
  .margins('10px', '10px', '10px', '10px')
  .customSize('8.5in', '11in') // Custom width and height
  .save('output.pdf');
```

### Authentication and Location Emulation
If you are converting a webpage that requires Basic HTTP Authentication or specific geolocation:
```javascript
await client.url('https://restricted-area.com')
  .httpAuth('username', 'password')
  .location(30.0444, 31.2357, 100) // Lat, Lng, Accuracy
  .save('output.pdf');
```

### Watermarks
Secure your documents by adding Text or Image watermarks:

**Text Watermark:**
```javascript
await client.url('https://example.com')
  .withTextWatermark('CONFIDENTIAL', 48, '#FF0000', 30) // Text, FontSize, Color, Opacity (0-100)
  .save('output.pdf');
```

**Image Watermark:**
```javascript
await client.url('https://example.com')
  .withImageWatermark('https://your-domain.com/logo.png', '200px', '200px', 20)
  .save('output.pdf');
```

---

## 🚀 Advanced Delivery (Asynchronous)

If you are processing large files, offload the delivery using **Webhooks**, **Amazon S3**, or **Google Cloud Storage** so your server doesn't have to wait.

*Note: Calling `deliverToWebhook()`, `deliverToS3()`, or `deliverToGoogleStorage()` automatically enables the `async` parameter in the background.*

### Deliver via Webhook
```javascript
await client.url('https://example.com')
  .deliverToWebhook('https://myapp.com/webhook')
  .send(); // Use send() instead of save() to avoid downloading bytes. Returns JSON immediately.
```

### Deliver via Amazon S3
```javascript
await client.url('https://example.com')
  .deliverToS3({
    bucketName: 'my-s3-bucket',
    accessKeyId: 'ACCESS_KEY',
    secretAccessKey: 'SECRET_KEY',
    region: 'us-west-2'
  })
  .send(); // Returns JSON with task_id immediately.
```

### Deliver via Google Cloud Storage
```javascript
await client.url('https://example.com')
  .deliverToGoogleStorage({
    projectId: 'my-project-id',
    bucketName: 'my-gcs-bucket'
  })
  .send();
```

### Deliver via Base64
The API supports returning the PDF as a Base64 string directly inside the JSON response.
```javascript
const response = await client.url('https://example.com')
  .returnAsBase64()
  .send();
    
console.log(response.base64_data); // Contains the raw base64 string
```

### Manual Async Mode
If you want to run the job asynchronously and poll manually using `batchStatus` or check the file later:
```javascript
const response = await client.url('https://example.com')
  .async()
  .with('store_file', true)
  .send();
```

---

## 🛠️ Management & Utility Methods

The SDK also supports management endpoints for checking account status, list previous PDFs, and managing files.

```javascript
// 1. Get Account Usage & Limits
const usage = await client.usage();

// 2. List previously generated PDFs (Pagination: page, perPage)
const list = await client.list(1, 15);

// 3. Remove a specific PDF from the server
const removed = await client.remove('task_uuid_here');

// 4. Check the status of an asynchronous batch job
const status = await client.batchStatus('batch_uuid_here');

// 5. Download a completed batch job (e.g. ZIP file)
await client.batchDownload('batch_uuid_here', 'output/batch_output.zip');
```

---

## 🔧 Magic Methods for Extra Parameters

If the API supports a new parameter (e.g., `prefer_css_page_size` or `print_background`), you can call it using camelCase. The SDK will automatically convert it to `snake_case` for the API.

```javascript
await client.url('https://example.com')
  .printBackground(true)      // Maps to 'print_background': true
  .landscape()                // Maps to 'landscape': true (defaults to true if no arg)
  .emulateMedia('screen')     // Maps to 'emulate_media': 'screen'
  .save('output.pdf');
```

---

## 🛡️ Enterprise Features

### 1. Testing (Faking)
When writing tests, use `PDFKong.fake()` to mock the SDK. It replaces all calls with a mock instance that records activity without sending network requests.

```javascript
const { PDFKong } = require('pdfkong');

// Enable Fake Mode
const fake = PDFKong.fake();

// Run your application code...
await PDFKong({ apiKey: 'key' })
  .url('https://example.com')
  .save('test.pdf');

// Assert that a conversion was requested
fake.assertConverted('url');

// Or assert conversion payload specifics
fake.assertConverted('url', (payload) => {
  return payload.url === 'https://example.com';
});
```

### 2. Auto-Retry Mechanism
Network instability happens. Tell the SDK to automatically retry failed requests:
```javascript
await client.url('https://example.com')
  .retry(3, 100) // Retry up to 3 times, with a 100ms delay between attempts
  .save('output.pdf');
```

### 3. Custom HTTP Options
Pass custom settings to the underlying HTTP client (e.g., rejecting unauthorized certificates or setting local agents):
```javascript
await client.url('https://example.com')
  .withOptions({ rejectUnauthorized: false })
  .save('output.pdf');
```

### 4. Custom Error Handling
The SDK throws specific exceptions based on the HTTP status code:
- `PDFKongAuthenticationError` (401/403)
- `PDFKongInsufficientCreditsError` (402)
- `PDFKongValidationError` (422)
- `PDFKongRateLimitError` (429)
- `PDFKongError` (General)

```javascript
const { PDFKongInsufficientCreditsError } = require('pdfkong');

try {
  await client.url('https://example.com').save('output.pdf');
} catch (error) {
  if (error instanceof PDFKongInsufficientCreditsError) {
    // Notify user to top up balance
  }
}
```

### 5. Type-Safe Enums (TypeScript)
Use the exported constants for full type safety:
```typescript
import { PDFKong, PageSize, DeliveryMode } from 'pdfkong';

const client = PDFKong({ apiKey: 'your-key' });

await client.url('https://example.com')
  .with('delivery_mode', DeliveryMode.S3)
  .with('page_size', PageSize.A4)
  .send();
```

---

## 📄 License
The MIT License (MIT).
