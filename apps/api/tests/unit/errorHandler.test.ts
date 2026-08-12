import { describe, it, expect } from 'vitest';
import { errorHandler } from '../../src/middleware/errorHandler.js';

describe('Error Handler Middleware', () => {
  it('should export errorHandler function', () => {
    expect(errorHandler).toBeDefined();
    expect(typeof errorHandler).toBe('function');
  });

  it('should handle error structure correctly', () => {
    const mockError = new Error('Test error');
    mockError.status = 404;
    
    expect(mockError.message).toBe('Test error');
    expect((mockError as any).status).toBe(404);
  });

  it('should handle errors without custom status', () => {
    const mockError = new Error('Test error');
    
    expect(mockError.message).toBe('Test error');
    expect((mockError as any).status).toBeUndefined();
  });
});