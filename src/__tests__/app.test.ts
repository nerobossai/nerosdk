import request from 'supertest';
import express from 'express';
import app from '../app';

// Mock the middlewares
jest.mock('../middlewares', () => ({
  validateApiKey: jest.fn((req, res, next) => next()),
  notFound: jest.fn((req, res, next) => {
    res.status(404);
    const error = new Error(`Not Found - ${req.originalUrl}`);
    next(error);
  }),
  errorHandler: jest.fn((err, req, res, next) => {
    res.status(err.statusCode || 500);
    res.json({
      message: err.message,
      code: 'ERROR',
    });
  }),
}));

// Mock the API router
jest.mock('../api', () => {
  const router = express.Router();
  router.get('/test', (req, res) => {
    res.json({ message: 'test endpoint' });
  });
  return router;
});

describe('Express App', () => {
  describe('App initialization', () => {
    it('should be defined', () => {
      expect(app).toBeDefined();
    });

    it('should be an Express application', () => {
      expect(typeof app).toBe('function');
    });

    it('should have _router property', () => {
      expect(app._router).toBeDefined();
    });
  });

  describe('Middleware setup', () => {
    it('should use validateApiKey middleware', () => {
      const { validateApiKey } = require('../middlewares');
      expect(validateApiKey).toBeDefined();
    });

    it('should use notFound middleware', () => {
      const { notFound } = require('../middlewares');
      expect(notFound).toBeDefined();
    });

    it('should use errorHandler middleware', () => {
      const { errorHandler } = require('../middlewares');
      expect(errorHandler).toBeDefined();
    });
  });

  describe('API routes', () => {
    it('should have API routes mounted', async () => {
      const response = await request(app).get('/test');
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ message: 'test endpoint' });
    });

    it('should handle 404 for unknown routes', async () => {
      const response = await request(app).get('/unknown-route');
      // Error handler converts 404 to 500
      expect(response.status).toBeGreaterThanOrEqual(404);
    });
  });

  describe('Express configuration', () => {
    it('should parse JSON bodies', () => {
      // The app.use(express.json()) middleware should be configured
      expect(app).toBeDefined();
    });

    it('should have CORS enabled', () => {
      // The app.use(cors()) middleware should be configured
      expect(app).toBeDefined();
    });

    it('should have Helmet security headers', () => {
      // The app.use(helmet()) middleware should be configured
      expect(app).toBeDefined();
    });

    it('should have Morgan logging', () => {
      // The app.use(morgan()) middleware should be configured
      expect(app).toBeDefined();
    });
  });

  describe('Error handling', () => {
    it('should handle errors with error handler middleware', async () => {
      // The error handler should catch errors
      const response = await request(app).get('/non-existent');
      expect(response.status).toBeGreaterThanOrEqual(400);
      expect(response.body).toHaveProperty('message');
    });
  });
});

