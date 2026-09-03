import { describe, it, expect, afterEach } from 'vitest';
import { getBaseUrl } from '../siteUrl';

const ORIGINAL = { app: process.env.NEXT_PUBLIC_APP_URL, vercel: process.env.VERCEL_URL };

function setEnv(app?: string, vercel?: string) {
  if (app === undefined) delete process.env.NEXT_PUBLIC_APP_URL;
  else process.env.NEXT_PUBLIC_APP_URL = app;
  if (vercel === undefined) delete process.env.VERCEL_URL;
  else process.env.VERCEL_URL = vercel;
}

afterEach(() => setEnv(ORIGINAL.app, ORIGINAL.vercel));

describe('getBaseUrl', () => {
  it('uses NEXT_PUBLIC_APP_URL when set', () => {
    setEnv('https://apna-loop.vercel.app');
    expect(getBaseUrl()).toBe('https://apna-loop.vercel.app');
  });

  // The live sitemap shipped `<loc>\thttps://...` because the dashboard value
  // had a tab pasted in front of it. Strict sitemap parsers reject that.
  it('strips whitespace pasted around the value', () => {
    setEnv('\thttps://apna-loop.vercel.app \n');
    expect(getBaseUrl()).toBe('https://apna-loop.vercel.app');
  });

  it('strips trailing slashes so `${base}/path` never doubles up', () => {
    setEnv('https://apna-loop.vercel.app///');
    expect(getBaseUrl()).toBe('https://apna-loop.vercel.app');
    expect(`${getBaseUrl()}/search`).toBe('https://apna-loop.vercel.app/search');
  });

  it('falls back to the Vercel deployment URL, never localhost, in production', () => {
    setEnv(undefined, 'apna-loop-abc123.vercel.app');
    expect(getBaseUrl()).toBe('https://apna-loop-abc123.vercel.app');
  });

  it('falls back to localhost only when neither var is set', () => {
    setEnv(undefined, undefined);
    expect(getBaseUrl()).toBe('http://localhost:3000');
  });
});
