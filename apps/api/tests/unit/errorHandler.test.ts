import { describe, it, expect } from 'vitest';
import { Hono } from 'hono';
import { errorHandler } from '../../src/middleware/errorHandler.js';

function buildApp() {
  const app = new Hono();

  app.onError(errorHandler);

  app.get('/boom', () => {
    throw new Error('kaboom');
  });

  app.get('/custom', () => {
    const err = new Error('custom failure') as Error & { status: number };
    err.status = 400;
    throw err;
  });

  return app;
}

describe('Error Handler Middleware', () => {
  it('returns 500 with the error message for unhandled errors', async () => {
    const app = buildApp();
    const res = await app.request('/boom');

    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: 'kaboom' });
  });

  it('uses the custom status when the error provides one', async () => {
    const app = buildApp();
    const res = await app.request('/custom');

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: 'custom failure' });
  });
});
