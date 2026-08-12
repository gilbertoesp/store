import { describe, it, expect, beforeEach, vi } from 'vitest';
import { apiClient, Product, CreateOrderRequest } from '../src/api';

const mockFetch = vi.fn();
global.fetch = mockFetch;

describe('API Client', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getProducts', () => {
    it('should fetch products from the correct URL', async () => {
      const mockProducts: Product[] = [
        {
          id: '1',
          name: 'Test Product',
          description: 'Test description',
          originCountry: 'Test Country',
          category: 'Test Category',
          price: '10.00',
          stock: 10,
          imageUrl: 'http://example.com/image.jpg',
          createdAt: '2024-01-01T00:00:00Z',
        },
      ];

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockProducts,
      });

      const products = await apiClient.getProducts();

      expect(mockFetch).toHaveBeenCalledWith('http://localhost:3000/products', {
        headers: {
          'Content-Type': 'application/json',
        },
      });
      expect(products).toEqual(mockProducts);
    });

    it('should handle API errors', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      });

      await expect(apiClient.getProducts()).rejects.toThrow('API request failed: 500 Internal Server Error');
    });
  });

  describe('getProduct', () => {
    it('should fetch a single product by ID', async () => {
      const mockProduct: Product = {
        id: '1',
        name: 'Test Product',
        description: 'Test description',
        originCountry: 'Test Country',
        category: 'Test Category',
        price: '10.00',
        stock: 10,
        imageUrl: 'http://example.com/image.jpg',
        createdAt: '2024-01-01T00:00:00Z',
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockProduct,
      });

      const product = await apiClient.getProduct('1');

      expect(mockFetch).toHaveBeenCalledWith('http://localhost:3000/products/1', {
        headers: {
          'Content-Type': 'application/json',
        },
      });
      expect(product).toEqual(mockProduct);
    });
  });

  describe('createOrder', () => {
    it('should create an order with the correct payload', async () => {
      const mockOrderRequest: CreateOrderRequest = {
        customerName: 'John Doe',
        customerPhone: '+1234567890',
        items: [
          {
            productId: '1',
            quantity: 2,
          },
        ],
      };

      const mockOrder = {
        id: 'order-1',
        customerName: 'John Doe',
        customerPhone: '+1234567890',
        status: 'pending',
        total: '20.00',
        createdAt: '2024-01-01T00:00:00Z',
        items: [],
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockOrder,
      });

      const order = await apiClient.createOrder(mockOrderRequest);

      expect(mockFetch).toHaveBeenCalledWith('http://localhost:3000/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(mockOrderRequest),
      });
      expect(order).toEqual(mockOrder);
    });
  });
});