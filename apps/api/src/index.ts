import { Hono } from 'hono';
import { errorHandler } from './middleware/errorHandler.js';
import productsRouter from './routes/products.route.js';
import ordersRouter from './routes/orders.route.js';

const app = new Hono();

app.use('*', errorHandler);

app.get('/health', (c) => {
  return c.json({ status: 'ok' });
});

app.route('/products', productsRouter);
app.route('/orders', ordersRouter);

const port = parseInt(process.env.PORT || '3000');

console.log(`Server is running on port ${port}`);

Bun.serve({
  port,
  fetch: app.fetch,
});