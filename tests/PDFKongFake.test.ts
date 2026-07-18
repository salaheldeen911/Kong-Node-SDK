import { PDFKong } from '../src/index';
import * as assert from 'assert';


describe('PDFKong Testing Fake', () => {
  it('fakes conversion calls successfully without executing HTTP requests', async () => {
    const fake = PDFKong.fake();

    const result = await PDFKong({ apiKey: 'some-key' })
      .url('https://google.com')
      .send();

    assert.strictEqual(result.status, 'success');
    assert.strictEqual(result.message, 'Faked response');

    fake.assertConverted('url');
  });


  it('can assert specific payload settings matches faked client call', async () => {
    const fake = PDFKong.fake();

    await (PDFKong({ apiKey: 'some-key' }) as any)
      .html('<h1>Hello</h1>')
      .landscape()
      .deliverToWebhook('https://myhook.com')
      .send();

    fake.assertConverted('html', (payload: Record<string, any>) => {
      return payload.html === '<h1>Hello</h1>' &&
             payload.landscape === true &&
             payload.delivery_mode === 'webhook';
    });
  });

  it('asserts that no conversion calls happened when none did', () => {
    const fake = PDFKong.fake();
    fake.assertNothingConverted();
  });

  it('handles magic methods on mock fake successfully', async () => {
    const fake = PDFKong.fake();

    await (PDFKong({ apiKey: 'some-key' }) as any)
      .url('https://google.com')
      .preferCssPageSize()
      .send();

    fake.assertConverted('url', (payload: Record<string, any>) => {
      return payload.prefer_css_page_size === true;
    });
  });
});
