import prisma from '../../src/db/prisma.js';

const DATABASE_URL = process.env.DATABASE_URL || '';

export function assertLocalTestDatabase() {
  if (!/localhost|127\.0\.0\.1/.test(DATABASE_URL)) {
    throw new Error(
      'E2E tests must run against a LOCAL test database.\n' +
        'Start it: docker compose -f docker-compose.test.yml up -d\n' +
        'Then set: DATABASE_URL=postgresql://postgres:postgres@localhost:5433/store_test'
    );
  }
}

export const fixtures = [
  {
    name: 'Wireless Headphones',
    description: 'Noise cancelling headphones',
    originCountry: 'Japan',
    category: 'Electronics',
    price: 149.99,
    stock: 50,
    imageUrl: 'https://example.com/headphones.jpg',
  },
  {
    name: 'Leather Wallet',
    description: 'RFID protected wallet',
    originCountry: 'Italy',
    category: 'Accessories',
    price: 89.99,
    stock: 10,
    imageUrl: 'https://example.com/wallet.jpg',
  },
  {
    name: 'Organic Green Tea',
    description: 'Premium organic green tea',
    originCountry: 'Japan',
    category: 'Food & Beverages',
    price: 24.99,
    stock: 5,
    imageUrl: 'https://example.com/greentea.jpg',
  },
];

export async function resetDb() {
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
}

export async function seedProducts() {
  await resetDb();
  await prisma.product.createMany({ data: fixtures });
}

export async function listProducts() {
  return prisma.product.findMany({ orderBy: { name: 'asc' } });
}

export interface ProductBody {
  id: string;
  name: string;
  description: string;
  originCountry: string;
  category: string;
  price: string;
  stock: number;
  imageUrl: string;
  createdAt: string;
}

export interface OrderBody {
  id: string;
  customerName: string;
  customerPhone: string;
  status: string;
  total: string;
  createdAt: string;
  items: {
    id: string;
    productId: string;
    quantity: number;
    unitPrice: string;
  }[];
}

export async function json<T>(res: Response): Promise<T> {
  return res.json() as Promise<T>;
}
