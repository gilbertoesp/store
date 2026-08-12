import { Hono } from 'hono';
import prisma from '../db/prisma.js';

const productsRouter = new Hono();

productsRouter.get('/', async (c) => {
  const products = await prisma.product.findMany();
  return c.json(products);
});

productsRouter.get('/:id', async (c) => {
  const id = c.req.param('id');
  const product = await prisma.product.findUnique({
    where: { id },
  });

  if (!product) {
    return c.json({ error: 'Product not found' }, 404);
  }

  return c.json(product);
});

export default productsRouter;