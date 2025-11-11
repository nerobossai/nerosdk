import MessageResponse from '../../interfaces/MessageResponse';
import ErrorResponse from '../../interfaces/ErrorResponse';

describe('Interface Types', () => {
  describe('MessageResponse', () => {
    it('should accept valid MessageResponse object', () => {
      const response: MessageResponse = {
        message: 'Test message',
      };
      
      expect(response.message).toBe('Test message');
    });

    it('should require message property', () => {
      const response: MessageResponse = {
        message: 'Required message',
      };
      
      expect(response).toHaveProperty('message');
    });

    it('should accept string message', () => {
      const response: MessageResponse = {
        message: 'Any string message',
      };
      
      expect(typeof response.message).toBe('string');
    });
  });

  describe('ErrorResponse', () => {
    it('should extend MessageResponse', () => {
      const error: ErrorResponse = {
        message: 'Error occurred',
      };
      
      expect(error.message).toBe('Error occurred');
    });

    it('should accept optional stack property', () => {
      const error: ErrorResponse = {
        message: 'Error occurred',
        stack: 'Stack trace here',
      };
      
      expect(error.stack).toBe('Stack trace here');
    });

    it('should accept optional code property', () => {
      const error: ErrorResponse = {
        message: 'Error occurred',
        code: 'ERROR_CODE_123',
      };
      
      expect(error.code).toBe('ERROR_CODE_123');
    });

    it('should accept both stack and code', () => {
      const error: ErrorResponse = {
        message: 'Error occurred',
        stack: 'Stack trace',
        code: 'ERROR_CODE',
      };
      
      expect(error).toHaveProperty('message');
      expect(error).toHaveProperty('stack');
      expect(error).toHaveProperty('code');
    });

    it('should work without optional properties', () => {
      const error: ErrorResponse = {
        message: 'Simple error',
      };
      
      expect(error.stack).toBeUndefined();
      expect(error.code).toBeUndefined();
    });

    it('should accept complex error messages', () => {
      const error: ErrorResponse = {
        message: 'Error: Failed to connect to database at localhost:5432',
        stack: 'Error: Connection failed\n  at Module.connect (file.ts:10:5)',
        code: 'DB_CONNECTION_ERROR',
      };
      
      expect(error.message).toContain('database');
      expect(error.stack).toContain('Connection failed');
      expect(error.code).toBe('DB_CONNECTION_ERROR');
    });
  });
});

