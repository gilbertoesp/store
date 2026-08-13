import { ApiClient } from '../../src/api';
import type { CreateOrderRequest, Product } from '../../src/api';

const TARGET = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';
const isLocalTarget = /localhost|127\.0\.0\.1/.test(TARGET);

const client = new ApiClient(TARGET);

const describeIf = isLocalTarget ? describe : describe.skip;

describeIf('API client integration (live API)', () => {
  it('fetches the product catalog from the live API', async () => {
    const products = await client.getProducts();

    expect(Array.isArray(products)).toBe(true);
    expect(products.length).toBeGreaterThan(0);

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
    });
  });

  it('fetches a single product by id from the live API', async () => {
    const [product] = await client.getProducts();

    const fetched = await client.getProduct(product!.id);

    expect(fetched.id).toBe(product!.id);
    expect(fetched.name).toBe(product!.name);
  });

  it('creates an order and fetches it back from the live API', async () => {
    const [product] = await client.getProducts();
    const payload: CreateOrderRequest = {
      customerName: 'Integration Test',
      customerPhone: '+0000000000',
      items: [{ productId: product!.id, quantity: 1 }],
    };

    const created = await client.createOrder(payload);

    expect(created.id).toEqual(expect.any(String));
    expect(created.status).toBe('pending');
    expect(created.customerName).toBe('Integration Test');
    expect(created.items).toHaveLength(1);

    const fetched = await client.getOrder(created.id);
    expect(fetched.id).toBe(created.id);
    expect(fetched.items[0]!.productId).toBe(product!.id);
  });

  it('propagates a 400 error for an empty items list', async () => {
    const payload: CreateOrderRequest = {
      customerName: 'Integration Test',
      customerPhone: '+0000000000',
      items: [],
    };

    await expect(client.createOrder(payload)).rejects.toThrow('API request failed: 400');
  });

  it('propagates a 404 error for an unknown product id', async () => {
    await expect(client.getProduct('does-not-exist')).rejects.toThrow('API request failed: 404');
  });

  it('returns product prices as strings from the live API', async () => {
    const products: Product[] = await client.getProducts();

    for (const product of products) {
      expect(typeof product.price).toBe('string');
      expect(Number.isNaN(Number(product.price))).toBe(false);
    }
  });
});
