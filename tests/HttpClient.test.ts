import { HttpClient } from '../src/HttpClient';
import * as http from 'http';
import * as assert from 'assert';

describe('HttpClient', () => {
  let server: http.Server;
  let serverPort: number;
  let requestCount = 0;
  let failTimes = 0;
  let serverResponseCode = 200;
  let delayMs = 0;

  before((done) => {
    server = http.createServer((req, res) => {
      requestCount++;
      if (delayMs > 0) {
        setTimeout(() => {
          res.writeHead(serverResponseCode, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'delayed', count: requestCount }));
        }, delayMs);
        return;
      }

      if (failTimes > 0 && requestCount <= failTimes) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Temporary Server Error');
        return;
      }

      res.writeHead(serverResponseCode, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'ok', count: requestCount }));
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
    requestCount = 0;
    failTimes = 0;
    serverResponseCode = 200;
    delayMs = 0;
  });

  it('performs basic GET requests successfully', async () => {
    const client = new HttpClient();
    const res = await client.request('GET', `http://127.0.0.1:${serverPort}/test`);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.json().status, 'ok');
    assert.strictEqual(requestCount, 1);
  });

  it('performs POST requests with body', async () => {
    const client = new HttpClient();
    const res = await client.request('POST', `http://127.0.0.1:${serverPort}/post`, { name: 'PDFKong' });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(requestCount, 1);
  });


  it('supports retry logic on server failures', async () => {
    const client = new HttpClient();
    failTimes = 2; // Fail first 2 attempts, succeed on 3rd
    const res = await client.request(
      'GET',
      `http://127.0.0.1:${serverPort}/retry`,
      undefined,
      {},
      3, // Retry up to 3 times
      10 // Sleep 10ms between attempts
    );

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.json().status, 'ok');
    assert.strictEqual(requestCount, 3);
  });

  it('handles timeouts properly', async () => {
    const client = new HttpClient(0.05); // 50ms timeout
    delayMs = 150; // Delay response by 150ms

    await assert.rejects(
      client.request('GET', `http://127.0.0.1:${serverPort}/timeout`),
      /Request timeout/
    );
  });


  it('throws specific exceptions based on status codes', async () => {
    const client = new HttpClient();
    
    serverResponseCode = 401;
    await assert.rejects(
      client.request('GET', `http://127.0.0.1:${serverPort}/auth-fail`),
      /PDFKong API Error/
    );

    serverResponseCode = 402;
    await assert.rejects(
      client.request('GET', `http://127.0.0.1:${serverPort}/credits-fail`),
      /PDFKong API Error/
    );

    serverResponseCode = 422;
    await assert.rejects(
      client.request('GET', `http://127.0.0.1:${serverPort}/validation-fail`),
      /PDFKong API Error/
    );

    serverResponseCode = 429;
    await assert.rejects(
      client.request('GET', `http://127.0.0.1:${serverPort}/ratelimit-fail`),
      /PDFKong API Error/
    );
  });
});
