import { describe, it, expect, beforeAll } from 'vitest';
import { createApp } from '../../src/app.js';
import { assertLocalTestDatabase } from './helpers.js';

const app = createApp();

describe('GET /health', () => {
  beforeAll(() => {
    assertLocalTestDatabase();
  });

  it('returns 200 with status ok', async () => {
    const res = await app.request('/health');

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: 'ok' });
  });
});
