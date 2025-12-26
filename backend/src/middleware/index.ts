// middleware/index.ts
import { createAuthMiddleware } from './sessionMiddleware';

let authMiddleware: ReturnType<typeof createAuthMiddleware> | null = null;

export const initializeMiddleware = () => {
  if (!authMiddleware) {
    authMiddleware = createAuthMiddleware();
  }
};

export const getAuthMiddleware = () => {
  if (!authMiddleware) {
    // Автоматически инициализируем, если забыли вызвать initializeMiddleware
    console.warn('Middleware was not initialized. Auto-initializing...');
    initializeMiddleware();
  }
  
  if (!authMiddleware) {
    throw new Error('Failed to initialize middleware');
  }
  
  return authMiddleware;
};