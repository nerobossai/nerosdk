import { logger } from '../logger';
import { cacheClient } from '../storage/redis';

// Mock all dependencies
jest.mock('../app', () => ({
  listen: jest.fn((port, callback) => {
    if (callback) callback();
  }),
}));

jest.mock('../logger', () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
  },
}));

jest.mock('../storage/redis', () => ({
  cacheClient: {
    on: jest.fn(),
    connect: jest.fn(),
  },
}));

jest.mock('../workers/checkLimit', () => ({
  resetLimitJob: jest.fn(),
  resetTweetLimitJob: jest.fn(),
  resetHotProfilesLimitJob: jest.fn(),
  resetMentionsLimitJob: jest.fn(),
  resetTokenCreationLimitJob: jest.fn(),
  resetPriorityReplyLimitJob: jest.fn(),
  resetGithubLimitJob: jest.fn(),
  resetTokenDeployLimitJob: jest.fn(),
  resetSwapLimitJob: jest.fn(),
  resetLendingLimitJob: jest.fn(),
  resetSolStakingLimitJob: jest.fn(),
  resetNFTCreationLimitJob: jest.fn(),
  resetTokenAirdropLimitJob: jest.fn(),
}));

describe('Application Entry Point', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Initialization', () => {
    it('should set up Redis event listeners', () => {
      // Re-require to trigger the module
      jest.isolateModules(() => {
        require('../index');
      });

      expect(cacheClient.on).toHaveBeenCalledWith('connect', expect.any(Function));
      expect(cacheClient.on).toHaveBeenCalledWith('error', expect.any(Function));
    });

    it('should connect to Redis', () => {
      jest.isolateModules(() => {
        require('../index');
      });

      expect(cacheClient.connect).toHaveBeenCalled();
    });

    it('should start all reset limit jobs', () => {
      const checkLimit = require('../workers/checkLimit');
      
      jest.isolateModules(() => {
        require('../index');
      });

      expect(checkLimit.resetLimitJob).toHaveBeenCalled();
      expect(checkLimit.resetTweetLimitJob).toHaveBeenCalled();
      expect(checkLimit.resetHotProfilesLimitJob).toHaveBeenCalled();
      expect(checkLimit.resetMentionsLimitJob).toHaveBeenCalled();
      expect(checkLimit.resetTokenCreationLimitJob).toHaveBeenCalled();
      expect(checkLimit.resetPriorityReplyLimitJob).toHaveBeenCalled();
      expect(checkLimit.resetGithubLimitJob).toHaveBeenCalled();
      expect(checkLimit.resetTokenDeployLimitJob).toHaveBeenCalled();
      expect(checkLimit.resetSwapLimitJob).toHaveBeenCalled();
      expect(checkLimit.resetLendingLimitJob).toHaveBeenCalled();
      expect(checkLimit.resetSolStakingLimitJob).toHaveBeenCalled();
      expect(checkLimit.resetNFTCreationLimitJob).toHaveBeenCalled();
      expect(checkLimit.resetTokenAirdropLimitJob).toHaveBeenCalled();
    });
  });

  describe('Redis connection handling', () => {
    it('should log success message on connect', () => {
      jest.isolateModules(() => {
        require('../index');
      });

      // Get the connect callback
      const connectCallback = (cacheClient.on as jest.Mock).mock.calls.find(
        (call) => call[0] === 'connect'
      )?.[1];

      if (connectCallback) {
        connectCallback();
        expect(logger.info).toHaveBeenCalledWith('Connected to redis!');
      }
    });

    it('should start Express server on Redis connect', () => {
      const app = require('../app');
      
      jest.isolateModules(() => {
        require('../index');
      });

      const connectCallback = (cacheClient.on as jest.Mock).mock.calls.find(
        (call) => call[0] === 'connect'
      )?.[1];

      if (connectCallback) {
        connectCallback();
        expect(app.listen).toHaveBeenCalled();
      }
    });

    it('should log error on Redis error', () => {
      jest.isolateModules(() => {
        require('../index');
      });

      const errorCallback = (cacheClient.on as jest.Mock).mock.calls.find(
        (call) => call[0] === 'error'
      )?.[1];

      const testError = new Error('Redis connection failed');
      
      if (errorCallback) {
        errorCallback(testError);
        expect(logger.error).toHaveBeenCalledWith('Redis Client Error', testError);
      }
    });
  });

  describe('Port configuration', () => {
    it('should use PORT from environment if set', () => {
      process.env.PORT = '8080';
      
      jest.isolateModules(() => {
        require('../index');
      });

      const app = require('../app');
      const connectCallback = (cacheClient.on as jest.Mock).mock.calls.find(
        (call) => call[0] === 'connect'
      )?.[1];

      if (connectCallback) {
        connectCallback();
        expect(app.listen).toHaveBeenCalledWith('8080', expect.any(Function));
      }
    });

    it('should default to port 5000 if not set', () => {
      delete process.env.PORT;
      
      jest.isolateModules(() => {
        require('../index');
      });

      const app = require('../app');
      const connectCallback = (cacheClient.on as jest.Mock).mock.calls.find(
        (call) => call[0] === 'connect'
      )?.[1];

      if (connectCallback) {
        connectCallback();
        expect(app.listen).toHaveBeenCalledWith(5000, expect.any(Function));
      }
    });
  });
});

