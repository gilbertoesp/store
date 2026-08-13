import { Hono } from 'hono';
import { errorHandler } from './middleware/errorHandler.js';
import productsRouter from './routes/products.route.js';
import ordersRouter from './routes/orders.route.js';

export function createApp() {
  const app = new Hono();

  app.onError(errorHandler);

  app.get('/health', (c) => {
    return c.json({ status: 'ok' });
  });

  app.route('/products', productsRouter);
  app.route('/orders', ordersRouter);

  return app;
}

export default createApp;
