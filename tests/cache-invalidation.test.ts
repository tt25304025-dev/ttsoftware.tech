import { expect, test } from 'vitest';
import { language } from '../src/services/sections';

const origin = process.env.CF01_TEST_ORIGIN!;

test('documents ignore stale asset validators and never cache language or publication state', async () => {
  const [en,ja] = await Promise.all(['en','ja'].map(lang => fetch(origin+'/?lang='+lang,{
    headers:{ Cookie:'tt_lang='+(lang==='ja'?'en':'ja'), 'If-None-Match':'*', 'If-Modified-Since':'Wed, 01 Jan 2031 00:00:00 GMT' },
  })));
  for (const [lang,res] of [['en',en],['ja',ja]] as const) {
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(res.headers.get('etag')).toBeNull();
    expect(res.headers.get('Content-Language')).toBe(lang);
    const html = await res.text();
    expect(html).toContain('data-tt-lang="'+lang+'"');
    expect(html).not.toContain('foundingDate');
    expect(html.match(/property="og:title"/g)).toHaveLength(1);
    expect(html).toContain('hreflang="ja" href="https://ttsoftware.tech/?lang=ja"');
    const nonce = res.headers.get('Content-Security-Policy')?.match(/script-src [^;]*'nonce-([^']+)'/)?.[1];
    expect(nonce).toBeTruthy();
    expect(html).toContain('nonce="'+nonce+'"');
  }
});

test('saved preference wins over browser language and defaults do not leak across requests', () => {
  expect(language(new Request(origin,{headers:{Cookie:'tt_lang=en','Accept-Language':'ja-JP, en'}}))).toBe('en');
  expect(language(new Request(origin,{headers:{'Accept-Language':'ja-JP, en'}}))).toBe('ja');
  expect(language(new Request(origin))).toBe('en');
});
