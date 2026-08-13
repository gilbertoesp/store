import { describe, it, expect, beforeEach } from 'vitest';
import { createApp } from '../../src/app.js';
import {
  assertLocalTestDatabase,
  fixtures,
  json,
  listProducts,
  seedProducts,
} from './helpers.js';
import type { ProductBody } from './helpers.js';

const app = createApp();

describe('Products API E2E', () => {
  beforeEach(async () => {
    assertLocalTestDatabase();
    await seedProducts();
  });

  it('lists all products with the expected shape', async () => {
    const res = await app.request('/products');

    expect(res.status).toBe(200);
    const products = await json<ProductBody[]>(res);
    expect(Array.isArray(products)).toBe(true);
    expect(products).toHaveLength(fixtures.length);

    const first = products[0];
    expect(first).toMatchObject({
      id: expect.any(String),
      name: expect.any(String),
      description: expect.any(String),
      originCountry: expect.any(String),
      category: expect.any(String),
      price: expect.any(String),
      stock: expect.any(Number),
      imageUrl: expect.any(String),
      createdAt: expect.any(String),
    });
  });

  it('returns a single product by id', async () => {
    const product = (await listProducts())[0]!;

    const res = await app.request(`/products/${product.id}`);

    expect(res.status).toBe(200);
    const body = await json<ProductBody>(res);
    expect(body.id).toBe(product.id);
    expect(body.name).toBe(product.name);
    expect(body.stock).toBe(product.stock);
  });

  it('returns 404 for an unknown product id', async () => {
    const res = await app.request('/products/does-not-exist');

    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: 'Product not found' });
  });
});
