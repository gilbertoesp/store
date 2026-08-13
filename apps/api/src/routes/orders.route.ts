import { Hono } from 'hono';
import prisma from '../db/prisma.js';
import {
  createOrder,
  InsufficientStockError,
  OrderValidationError,
  ProductNotFoundError,
} from '../services/order.service.js';

const ordersRouter = new Hono();

type OrderBody = {
  customerName?: string;
  customerPhone?: string;
  items?: { productId: string; quantity: number }[];
};

ordersRouter.post('/', async (c) => {
  const body = (await c.req.json()) as OrderBody;
  const { customerName, customerPhone, items } = body;

  if (!customerName || !customerPhone || !items || !Array.isArray(items)) {
    return c.json({ error: 'Invalid request body' }, 400);
  }

  if (items.length === 0) {
    return c.json({ error: 'Order must contain at least one item' }, 400);
  }

  try {
    const result = await createOrder({
      customerName,
      customerPhone,
      items,
    });

    return c.json(result, 201);
  } catch (error) {
    if (error instanceof ProductNotFoundError) {
      return c.json({ error: error.message }, 404);
    }

    if (error instanceof InsufficientStockError || error instanceof OrderValidationError) {
      return c.json({ error: error.message }, 400);
    }

    console.error('Error creating order:', error);
    return c.json({ error: 'Failed to create order' }, 500);
  }
});

ordersRouter.get('/:id', async (c) => {
  const id = c.req.param('id');
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: {
        include: {
          product: true,
        },
      },
    },
  });

  if (!order) {
    return c.json({ error: 'Order not found' }, 404);
  }

  return c.json(order);
});

export default ordersRouter;
