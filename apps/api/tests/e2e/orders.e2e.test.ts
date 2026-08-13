import { describe, it, expect, beforeEach } from 'vitest';
import { createApp } from '../../src/app.js';
import {
  assertLocalTestDatabase,
  json,
  listProducts,
  seedProducts,
} from './helpers.js';
import type { OrderBody } from './helpers.js';

const app = createApp();

describe('Orders API E2E', () => {
  beforeEach(async () => {
    assertLocalTestDatabase();
    await seedProducts();
  });

  async function createOrder(body: unknown) {
    return app.request('/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  }

  it('creates an order with items, total and pending status', async () => {
    const products = await listProducts();
    const headphones = products.find((p) => p.name === 'Wireless Headphones')!;
    const wallet = products.find((p) => p.name === 'Leather Wallet')!;

    const res = await createOrder({
      customerName: 'John Doe',
      customerPhone: '+1234567890',
      items: [
        { productId: headphones.id, quantity: 2 },
        { productId: wallet.id, quantity: 1 },
      ],
    });

    expect(res.status).toBe(201);
    const order = await json<OrderBody>(res);
    expect(order.customerName).toBe('John Doe');
    expect(order.customerPhone).toBe('+1234567890');
    expect(order.status).toBe('pending');
    expect(order.total).toBe('389.97');
    expect(order.items).toHaveLength(2);
  });

  it('decrements stock when an order is created', async () => {
    const products = await listProducts();
    const headphones = products.find((p) => p.name === 'Wireless Headphones')!;
    const wallet = products.find((p) => p.name === 'Leather Wallet')!;

    const res = await createOrder({
      customerName: 'John Doe',
      customerPhone: '+1234567890',
      items: [
        { productId: headphones.id, quantity: 2 },
        { productId: wallet.id, quantity: 1 },
      ],
    });

    expect(res.status).toBe(201);

    const after = await listProducts();
    expect(after.find((p) => p.id === headphones.id)?.stock).toBe(48);
    expect(after.find((p) => p.id === wallet.id)?.stock).toBe(9);
  });

  it('rejects an order with empty items', async () => {
    const res = await createOrder({
      customerName: 'John Doe',
      customerPhone: '+1234567890',
      items: [],
    });

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: 'Order must contain at least one item' });
  });

  it('rejects an order missing customer fields', async () => {
    const products = await listProducts();
    const product = products[0]!;

    const res = await createOrder({
      items: [{ productId: product.id, quantity: 1 }],
    });

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: 'Invalid request body' });
  });

  it('rejects an item with invalid quantity', async () => {
    const products = await listProducts();
    const product = products[0]!;

    const res = await createOrder({
      customerName: 'John Doe',
      customerPhone: '+1234567890',
      items: [{ productId: product.id, quantity: 0 }],
    });

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: 'Invalid item data' });
  });

  it('returns 404 for an unknown product', async () => {
    const res = await createOrder({
      customerName: 'John Doe',
      customerPhone: '+1234567890',
      items: [{ productId: 'does-not-exist', quantity: 1 }],
    });

    expect(res.status).toBe(404);
  });

  it('rejects insufficient stock without decrementing', async () => {
    const products = await listProducts();
    const tea = products.find((p) => p.name === 'Organic Green Tea')!;
    expect(tea.stock).toBe(5);

    const res = await createOrder({
      customerName: 'John Doe',
      customerPhone: '+1234567890',
      items: [{ productId: tea.id, quantity: 6 }],
    });

    expect(res.status).toBe(400);

    const after = await listProducts();
    expect(after.find((p) => p.id === tea.id)?.stock).toBe(5);
  });

  it('returns a created order by id with its items', async () => {
    const product = (await listProducts())[0]!;

    const createdRes = await createOrder({
      customerName: 'Jane Doe',
      customerPhone: '+1',
      items: [{ productId: product.id, quantity: 1 }],
    });
    const created = await json<OrderBody>(createdRes);

    const res = await app.request(`/orders/${created.id}`);

    expect(res.status).toBe(200);
    const order = await json<OrderBody>(res);
    expect(order.id).toBe(created.id);
    expect(order.customerName).toBe('Jane Doe');
    expect(order.items).toHaveLength(1);
    expect(order.items[0]!.productId).toBe(product.id);
  });

  it('returns 404 for an unknown order id', async () => {
    const res = await app.request('/orders/does-not-exist');

    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: 'Order not found' });
  });
});
