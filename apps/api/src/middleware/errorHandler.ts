import type { Context } from 'hono';
import type { ContentfulStatusCode } from 'hono/utils/http-status';

type HttpError = Error & { status?: number };

export const errorHandler = (error: HttpError, c: Context) => {
  const status = typeof error.status === 'number' ? error.status : 500;
  return c.json({ error: error.message }, status as ContentfulStatusCode);
};
