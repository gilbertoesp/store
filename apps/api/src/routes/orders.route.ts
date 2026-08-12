import { Hono } from 'hono';
import prisma from '../db/prisma.js';

const ordersRouter = new Hono();

ordersRouter.post('/', async (c) => {
  const body = await c.req.json();
  const { customerName, customerPhone, items } = body;

  if (!customerName || !customerPhone || !items || !Array.isArray(items)) {
    return c.json({ error: 'Invalid request body' }, 400);
  }

  if (items.length === 0) {
    return c.json({ error: 'Order must contain at least one item' }, 400);
  }

  try {
    // Calculate total and validate stock in a transaction
    const result = await prisma.$transaction(async (tx) => {
      let total = 0;
      const orderItems: any[] = [];

      for (const item of items) {
        const { productId, quantity } = item;

        if (!productId || !quantity || quantity <= 0) {
          throw new Error('Invalid item data');
        }

        const product = await tx.product.findUnique({
          where: { id: productId },
        });

        if (!product) {
          throw new Error(`Product ${productId} not found`);
        }

        if (product.stock < quantity) {
          throw new Error(`Insufficient stock for product ${product.name}. Available: ${product.stock}, requested: ${quantity}`);
        }

        const itemTotal = Number(product.price) * quantity;
        total += itemTotal;

        orderItems.push({
          productId,
          quantity,
          unitPrice: product.price,
        });

        // Decrement stock
        await tx.product.update({
          where: { id: productId },
          data: {
            stock: {
              decrement: quantity,
            },
          },
        });
      }

      // Create order with items
      const order = await tx.order.create({
        data: {
          customerName,
          customerPhone,
          total,
          items: {
            create: orderItems,
          },
        },
        include: {
          items: true,
        },
      });

      return order;
    });

    return c.json(result, 201);
  } catch (error: any) {
    console.error('Error creating order:', error);
    
    if (error.message.includes('not found')) {
      return c.json({ error: error.message }, 404);
    }
    
    if (error.message.includes('Insufficient stock') || error.message.includes('Invalid item data')) {
      return c.json({ error: error.message }, 400);
    }
    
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