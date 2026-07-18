import { PDFKong } from '../src/index';
import { PDFKongError } from '../src/exceptions';
import * as http from 'http';
import * as fs from 'fs';
import * as path from 'path';
import * as assert from 'assert';


describe('PDFKongClient Feature Tests', () => {
  let server: http.Server;
  let serverPort: number;
  let lastPayload: any = null;
  let lastHeaders: any = null;

  before((done) => {
    server = http.createServer((req, res) => {
      lastHeaders = req.headers;
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', () => {
        try {
          lastPayload = JSON.parse(body);
        } catch {
          lastPayload = body; // Might be multipart
        }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ task_id: 'node-test-task-123', status: 'success', base64_data: 'SGVsbG8=' }));
      });
    });

    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      if (address && typeof address !== 'string') {
        serverPort = address.port;
      }
      done();
    });
  });

  after((done) => {
    server.close(done);
  });

  beforeEach(() => {
    lastPayload = null;
    lastHeaders = null;
  });

  it('throws an error if the API key is missing', async () => {
    const client = PDFKong({ apiKey: '' });
    await assert.rejects(client.url('https://example.com').send(), /API key is missing/);
  });

  it('throws an error if the conversion mode is missing', async () => {
    const client = PDFKong({ apiKey: 'test-key' });
    await assert.rejects(client.send(), /You must specify a conversion source/);
  });


  it('sends a successful URL conversion request', async () => {
    const client = PDFKong({ apiKey: 'test-key', baseUrl: `http://127.0.0.1:${serverPort}` });
    const response = await client.url('https://google.com').send();

    assert.strictEqual(response.task_id, 'node-test-task-123');
    assert.deepStrictEqual(lastPayload, {
      mode: 'url',
      url: 'https://google.com'
    });
    assert.strictEqual(lastHeaders['authorization'], 'Bearer test-key');
  });


  it('automatically sets async to true on delivery configurations', async () => {
    const client = PDFKong({ apiKey: 'test-key', baseUrl: `http://127.0.0.1:${serverPort}` });
    await client.url('https://google.com')
      .deliverToWebhook('https://myapp.com/webhook')
      .send();

    assert.strictEqual(lastPayload.async, true);
    assert.strictEqual(lastPayload.delivery_mode, 'webhook');
    assert.strictEqual(lastPayload.webhook_endpoint, 'https://myapp.com/webhook');
  });


  it('handles proxy magic methods dynamically and transforms to snake_case', async () => {
    const client = PDFKong({ apiKey: 'test-key', baseUrl: `http://127.0.0.1:${serverPort}` });
    
    // Dynamic magic methods
    await (client as any).url('https://google.com')
      .preferCssPageSize()
      .printBackground(false)
      .emulateMedia('screen')
      .send();

    assert.strictEqual(lastPayload.prefer_css_page_size, true);
    assert.strictEqual(lastPayload.print_background, false);
    assert.strictEqual(lastPayload.emulate_media, 'screen');
  });

  it('sets base64 delivery mode through returnAsBase64 method', async () => {
    const client = PDFKong({ apiKey: 'test-key', baseUrl: `http://127.0.0.1:${serverPort}` });
    const response = await client.url('https://example.com').returnAsBase64().send();

    assert.strictEqual(response.base64_data, 'SGVsbG8=');
    assert.strictEqual(lastPayload.delivery_mode, 'base64');
  });
});
