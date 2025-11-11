import { Timer } from '../../logger/timer';
import { logger } from '../../logger';

// Mock the logger module
jest.mock('../../logger', () => ({
  logger: {
    info: jest.fn(),
  },
}));

// Mock the utils module
jest.mock('../../utils', () => ({
  generateRandomId: jest.fn(() => 'test-random-id-123'),
}));

describe('Timer', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
    // Reset the timer map
    Timer._timemap = {};
  });

  describe('start', () => {
    it('should create a timer entry with correct name', () => {
      const key = Timer.start('test-operation');
      expect(key).toBe('test-random-id-123');
      expect(Timer._timemap[key]).toBeDefined();
      expect(Timer._timemap[key].name).toBe('test-operation');
    });

    it('should record start time', () => {
      const beforeTime = Date.now();
      const key = Timer.start('test-operation');
      const afterTime = Date.now();
      
      expect(Timer._timemap[key].time).toBeGreaterThanOrEqual(beforeTime);
      expect(Timer._timemap[key].time).toBeLessThanOrEqual(afterTime);
    });

    it('should handle multiple timers', () => {
      // Mock to return different IDs
      const { generateRandomId } = require('../../utils');
      generateRandomId
        .mockReturnValueOnce('id-1')
        .mockReturnValueOnce('id-2')
        .mockReturnValueOnce('id-3');

      const key1 = Timer.start('operation-1');
      const key2 = Timer.start('operation-2');
      const key3 = Timer.start('operation-3');

      expect(Object.keys(Timer._timemap)).toHaveLength(3);
      expect(Timer._timemap[key1].name).toBe('operation-1');
      expect(Timer._timemap[key2].name).toBe('operation-2');
      expect(Timer._timemap[key3].name).toBe('operation-3');
    });
  });

  describe('stop', () => {
    it('should calculate time passed', () => {
      const key = Timer.start('test-operation');
      
      // Simulate some time passing
      Timer._timemap[key].time = Date.now() - 100; // 100ms ago
      
      const timePassed = Timer.stop(key);
      
      expect(timePassed).toBeGreaterThanOrEqual(95);
      expect(timePassed).toBeLessThanOrEqual(150); // More lenient for slow systems
    });

    it('should log timer information', () => {
      const key = Timer.start('test-operation');
      Timer._timemap[key].time = Date.now() - 100;
      
      Timer.stop(key);
      
      expect(logger.info).toHaveBeenCalledWith(
        expect.objectContaining({
          level: 'time',
          operationName: 'test-operation',
          type: 'TIMER',
        })
      );
    });

    it('should remove timer from map after stop', () => {
      const key = Timer.start('test-operation');
      expect(Timer._timemap[key]).toBeDefined();
      
      Timer.stop(key);
      
      expect(Timer._timemap[key]).toBeUndefined();
    });

    it('should handle invalid key gracefully', () => {
      const result = Timer.stop('non-existent-key');
      expect(result).toBeUndefined();
      expect(logger.info).not.toHaveBeenCalled();
    });

    it('should accept additional info object', () => {
      const key = Timer.start('test-operation');
      Timer._timemap[key].time = Date.now() - 100;
      
      const additionalInfo = {
        customField: 'custom value',
        userId: 123,
      };
      
      Timer.stop(key, additionalInfo);
      
      expect(logger.info).toHaveBeenCalledWith(
        expect.objectContaining({
          customField: 'custom value',
          userId: 123,
        })
      );
    });

    it('should override type in info object', () => {
      const key = Timer.start('test-operation');
      Timer._timemap[key].time = Date.now() - 100;
      
      Timer.stop(key, { type: 'CUSTOM_TYPE' });
      
      expect(logger.info).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'CUSTOM_TYPE',
        })
      );
    });

    it('should return exact time passed', () => {
      const key = Timer.start('test-operation');
      const startTime = Date.now() - 500; // 500ms ago
      Timer._timemap[key].time = startTime;
      
      const timePassed = Timer.stop(key);
      
      expect(timePassed).toBeGreaterThanOrEqual(490);
      expect(timePassed).toBeLessThanOrEqual(510);
    });

    it('should log message with correct format', () => {
      const key = Timer.start('database-query');
      Timer._timemap[key].time = Date.now() - 250;
      
      Timer.stop(key);
      
      expect(logger.info).toHaveBeenCalledWith(
        expect.objectContaining({
          message: expect.stringMatching(/time for running database-query.*ms/),
        })
      );
    });
  });

  describe('Timer lifecycle', () => {
    it('should handle complete start-stop cycle', () => {
      const key = Timer.start('complete-operation');
      
      expect(Timer._timemap[key]).toBeDefined();
      expect(Timer._timemap[key].name).toBe('complete-operation');
      
      Timer.stop(key);
      
      expect(Timer._timemap[key]).toBeUndefined();
      expect(logger.info).toHaveBeenCalled();
    });

    it('should handle concurrent timers', () => {
      const { generateRandomId } = require('../../utils');
      generateRandomId
        .mockReturnValueOnce('timer-1')
        .mockReturnValueOnce('timer-2');

      const key1 = Timer.start('operation-1');
      const key2 = Timer.start('operation-2');
      
      Timer.stop(key1);
      
      expect(Timer._timemap[key1]).toBeUndefined();
      expect(Timer._timemap[key2]).toBeDefined();
    });
  });
});

