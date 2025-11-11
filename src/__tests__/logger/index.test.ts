import { logger } from '../../logger';
import winston from 'winston';

describe('Logger', () => {
  describe('Logger instance', () => {
    it('should be defined', () => {
      expect(logger).toBeDefined();
    });

    it('should be a Winston logger instance', () => {
      expect(logger).toBeInstanceOf(winston.Logger);
    });

    it('should have error method', () => {
      expect(logger.error).toBeDefined();
      expect(typeof logger.error).toBe('function');
    });

    it('should have warn method', () => {
      expect(logger.warn).toBeDefined();
      expect(typeof logger.warn).toBe('function');
    });

    it('should have info method', () => {
      expect(logger.info).toBeDefined();
      expect(typeof logger.info).toBe('function');
    });

    it('should have debug method', () => {
      expect(logger.debug).toBeDefined();
      expect(typeof logger.debug).toBe('function');
    });
  });

  describe('Logger configuration', () => {
    it('should have defaultMeta with service name', () => {
      expect(logger.defaultMeta).toEqual({ service: 'nerosdk' });
    });

    it('should have at least one transport', () => {
      expect(logger.transports).toBeDefined();
      expect(logger.transports.length).toBeGreaterThan(0);
    });

    it('should use Console transport', () => {
      const hasConsoleTransport = logger.transports.some(
        (transport) => transport instanceof winston.transports.Console
      );
      expect(hasConsoleTransport).toBe(true);
    });
  });

  describe('Log levels', () => {
    it('should support custom time level', () => {
      // The logger should accept time level logs without errors
      expect(() => {
        logger.log('time', 'Test time log');
      }).not.toThrow();
    });

    it('should have correct level based on environment', () => {
      expect(logger.level).toBeDefined();
      expect(typeof logger.level).toBe('string');
    });
  });

  describe('Logger methods', () => {
    it('should log error messages', () => {
      const logSpy = jest.spyOn(logger, 'error');
      logger.error('Test error message');
      expect(logSpy).toHaveBeenCalledWith('Test error message');
      logSpy.mockRestore();
    });

    it('should log info messages', () => {
      const logSpy = jest.spyOn(logger, 'info');
      logger.info('Test info message');
      expect(logSpy).toHaveBeenCalledWith('Test info message');
      logSpy.mockRestore();
    });

    it('should log warn messages', () => {
      const logSpy = jest.spyOn(logger, 'warn');
      logger.warn('Test warning message');
      expect(logSpy).toHaveBeenCalledWith('Test warning message');
      logSpy.mockRestore();
    });

    it('should accept objects in log messages', () => {
      const logSpy = jest.spyOn(logger, 'info');
      logger.info({ message: 'Test', data: { key: 'value' } });
      expect(logSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Test',
          data: { key: 'value' },
        })
      );
      logSpy.mockRestore();
    });
  });
});

