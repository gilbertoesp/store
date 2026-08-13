import { createApp } from './app.js';

const app = createApp();

const port = parseInt(process.env.PORT || '3000');

console.log(`Server is running on port ${port}`);

Bun.serve({
  port,
  fetch: app.fetch,
});
