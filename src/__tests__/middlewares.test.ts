import { Request, Response, NextFunction } from 'express';
import { validateApiKey, notFound, errorHandler } from '../middlewares';
import { logger } from '../logger';
import { ERROR_TYPES } from '../utils/constants';

// Mock logger
jest.mock('../logger', () => ({
  logger: {
    error: jest.fn(),
  },
}));

describe('Middleware Functions', () => {
  describe('validateApiKey', () => {
    let mockRequest: Partial<Request>;
    let mockResponse: Partial<Response>;
    let nextFunction: NextFunction;

    beforeEach(() => {
      mockRequest = {
        headers: {},
      };
      mockResponse = {
        sendStatus: jest.fn(),
      };
      nextFunction = jest.fn();
      jest.clearAllMocks();
    });

    it('should return 401 if API key is not provided', () => {
      validateApiKey(
        mockRequest as Request,
        mockResponse as Response,
        nextFunction
      );

      expect(mockResponse.sendStatus).toHaveBeenCalledWith(401);
      expect(logger.error).toHaveBeenCalledWith({
        message: 'api key not provided',
        type: 'API_KEY_NOT_PROVIDED',
      });
      expect(nextFunction).not.toHaveBeenCalled();
    });

    it('should return 401 if API key is invalid', () => {
      mockRequest.headers = { 'x-api-key': 'wrong-key' };
      process.env.API_KEY = 'correct-key';

      validateApiKey(
        mockRequest as Request,
        mockResponse as Response,
        nextFunction
      );

      expect(mockResponse.sendStatus).toHaveBeenCalledWith(401);
      expect(logger.error).toHaveBeenCalledWith({
        message: 'invalid api key',
        type: 'INVALID_API_KEY',
      });
      expect(nextFunction).not.toHaveBeenCalled();
    });

    it('should call next() if API key is valid', () => {
      const validKey = 'valid-api-key';
      mockRequest.headers = { 'x-api-key': validKey };
      process.env.API_KEY = validKey;

      validateApiKey(
        mockRequest as Request,
        mockResponse as Response,
        nextFunction
      );

      expect(mockResponse.sendStatus).not.toHaveBeenCalled();
      expect(logger.error).not.toHaveBeenCalled();
      expect(nextFunction).toHaveBeenCalled();
    });

    it('should handle missing x-api-key header', () => {
      mockRequest.headers = { 'other-header': 'value' };

      validateApiKey(
        mockRequest as Request,
        mockResponse as Response,
        nextFunction
      );

      expect(mockResponse.sendStatus).toHaveBeenCalledWith(401);
    });

    it('should be case-sensitive for header name', () => {
      mockRequest.headers = { 'X-API-KEY': 'some-key' };
      process.env.API_KEY = 'some-key';

      validateApiKey(
        mockRequest as Request,
        mockResponse as Response,
        nextFunction
      );

      // Should fail because Express lowercases headers, but our code expects lowercase
      expect(mockResponse.sendStatus).toHaveBeenCalledWith(401);
    });
  });

  describe('notFound', () => {
    let mockRequest: Partial<Request>;
    let mockResponse: Partial<Response>;
    let nextFunction: NextFunction;

    beforeEach(() => {
      mockRequest = {
        originalUrl: '/unknown/path',
      };
      mockResponse = {
        status: jest.fn().mockReturnThis(),
      };
      nextFunction = jest.fn();
    });

    it('should set status to 404', () => {
      notFound(
        mockRequest as Request,
        mockResponse as Response,
        nextFunction
      );

      expect(mockResponse.status).toHaveBeenCalledWith(404);
    });

    it('should call next with error', () => {
      notFound(
        mockRequest as Request,
        mockResponse as Response,
        nextFunction
      );

      expect(nextFunction).toHaveBeenCalledWith(expect.any(Error));
    });

    it('should include original URL in error message', () => {
      mockRequest.originalUrl = '/test/path';

      notFound(
        mockRequest as Request,
        mockResponse as Response,
        nextFunction
      );

      expect(nextFunction).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Not Found - /test/path',
        })
      );
    });

    it('should create Error instance', () => {
      notFound(
        mockRequest as Request,
        mockResponse as Response,
        nextFunction
      );

      const errorArg = (nextFunction as jest.Mock).mock.calls[0][0];
      expect(errorArg).toBeInstanceOf(Error);
    });
  });

  describe('errorHandler', () => {
    let mockRequest: Partial<Request>;
    let mockResponse: Partial<Response>;
    let nextFunction: NextFunction;

    beforeEach(() => {
      mockRequest = {};
      mockResponse = {
        statusCode: 200,
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };
      nextFunction = jest.fn();
    });

    it('should use error statusCode if response status is 200', () => {
      const error = {
        message: 'Test error',
        statusCode: 404,
      };

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        nextFunction
      );

      expect(mockResponse.status).toHaveBeenCalledWith(404);
    });

    it('should default to 500 if no statusCode is provided', () => {
      const error = {
        message: 'Test error',
      };

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        nextFunction
      );

      expect(mockResponse.status).toHaveBeenCalledWith(500);
    });

    it('should use response statusCode if not 200', () => {
      mockResponse.statusCode = 400;
      const error = {
        message: 'Test error',
      };

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        nextFunction
      );

      expect(mockResponse.status).toHaveBeenCalledWith(400);
    });

    it('should send error message in response', () => {
      const error = {
        message: 'Something went wrong',
      };

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        nextFunction
      );

      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Something went wrong',
        })
      );
    });

    it('should use error type if provided', () => {
      const error = {
        message: 'Test error',
        type: 'CUSTOM_ERROR_TYPE',
      };

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        nextFunction
      );

      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          code: 'CUSTOM_ERROR_TYPE',
        })
      );
    });

    it('should use INTERNAL error type if no type provided', () => {
      const error = {
        message: 'Test error',
      };

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        nextFunction
      );

      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          code: ERROR_TYPES.INTERNAL,
        })
      );
    });

    it('should handle errors with statusCode in error object', () => {
      mockResponse.statusCode = 200;
      const error = {
        message: 'Bad request',
        statusCode: 400,
        type: 'BAD_REQUEST',
      };

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        nextFunction
      );

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'Bad request',
        code: 'BAD_REQUEST',
      });
    });

    it('should prioritize response statusCode over error statusCode', () => {
      mockResponse.statusCode = 403;
      const error = {
        message: 'Test error',
        statusCode: 404,
      };

      errorHandler(
        error,
        mockRequest as Request,
        mockResponse as Response,
        nextFunction
      );

      expect(mockResponse.status).toHaveBeenCalledWith(403);
    });
  });
});

