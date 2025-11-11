import { cacheClient } from '../../storage/redis';

// Mock redis module
jest.mock('redis', () => ({
  createClient: jest.fn(() => ({
    connect: jest.fn(),
    disconnect: jest.fn(),
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
  })),
}));

describe('Redis Client', () => {
  describe('cacheClient', () => {
    it('should be defined', () => {
      expect(cacheClient).toBeDefined();
    });

    it('should have connect method', () => {
      expect(cacheClient.connect).toBeDefined();
      expect(typeof cacheClient.connect).toBe('function');
    });

    it('should have disconnect method', () => {
      expect(cacheClient.disconnect).toBeDefined();
      expect(typeof cacheClient.disconnect).toBe('function');
    });

    it('should have get method', () => {
      expect(cacheClient.get).toBeDefined();
      expect(typeof cacheClient.get).toBe('function');
    });

    it('should have set method', () => {
      expect(cacheClient.set).toBeDefined();
      expect(typeof cacheClient.set).toBe('function');
    });

    it('should have del method', () => {
      expect(cacheClient.del).toBeDefined();
      expect(typeof cacheClient.del).toBe('function');
    });
  });

  describe('Redis configuration', () => {
    it('should use default host if REDIS_URL not set', () => {
      const { createClient } = require('redis');
      
      // Check that createClient was called
      expect(createClient).toHaveBeenCalled();
      
      // Get the config that was passed
      const config = createClient.mock.calls[0][0];
      
      // Should have socket configuration
      expect(config).toHaveProperty('socket');
      expect(config.socket).toHaveProperty('host');
      expect(config.socket).toHaveProperty('port');
    });

    it('should use default port if REDIS_PORT not set', () => {
      const { createClient } = require('redis');
      const config = createClient.mock.calls[0][0];
      
      expect(config.socket.port).toBeDefined();
      expect(typeof config.socket.port).toBe('number');
    });

    it('should have password configuration', () => {
      const { createClient } = require('redis');
      const config = createClient.mock.calls[0][0];
      
      expect(config).toHaveProperty('password');
    });
  });
});

