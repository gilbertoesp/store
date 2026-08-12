import type { Context, Next } from 'hono';

export const errorHandler = async (c: Context, next: Next) => {
  try {
    await next();
  } catch (error) {
    const status = error instanceof Error && 'status' in error 
      ? (error as any).status 
      : 500;
    
    const message = error instanceof Error 
      ? error.message 
      : 'Internal server error';
    
    return c.json(
      { error: message },
      status
    );
  }
};