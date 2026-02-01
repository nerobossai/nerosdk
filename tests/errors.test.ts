/**
 * Tests for custom error classes
 */

import { InvalidAddressError, BadRequestError } from '../src/utils/errors';

describe('InvalidAddressError', () => {
  it('should create an error with default message', () => {
    const error = new InvalidAddressError();
    expect(error.message).toBe('address is invalid');
    expect(error.type).toBe('INVALID_ADDRESS_ERROR');
    expect(error.statusCode).toBe(400);
  });

  it('should create an error with custom message (message is overridden)', () => {
    const error = new InvalidAddressError('custom message');
    // Note: The implementation overrides the message
    expect(error.message).toBe('address is invalid');
    expect(error.type).toBe('INVALID_ADDRESS_ERROR');
    expect(error.statusCode).toBe(400);
  });

  it('should be an instance of Error', () => {
    const error = new InvalidAddressError();
    expect(error).toBeInstanceOf(Error);
  });

  it('should have correct name property', () => {
    const error = new InvalidAddressError();
    expect(error.name).toBe('Error');
  });

  it('should have a stack trace', () => {
    const error = new InvalidAddressError();
    expect(error.stack).toBeDefined();
  });
});

describe('BadRequestError', () => {
  it('should create an error with default message', () => {
    const error = new BadRequestError();
    expect(error.message).toBe('bad request');
    expect(error.type).toBe('BAD_REQUEST_ERROR');
    expect(error.statusCode).toBe(400);
  });

  it('should create an error with custom message (message is overridden)', () => {
    const error = new BadRequestError('custom bad request');
    // Note: The implementation overrides the message
    expect(error.message).toBe('bad request');
    expect(error.type).toBe('BAD_REQUEST_ERROR');
    expect(error.statusCode).toBe(400);
  });

  it('should be an instance of Error', () => {
    const error = new BadRequestError();
    expect(error).toBeInstanceOf(Error);
  });

  it('should have correct name property', () => {
    const error = new BadRequestError();
    expect(error.name).toBe('Error');
  });

  it('should have a stack trace', () => {
    const error = new BadRequestError();
    expect(error.stack).toBeDefined();
  });
});

describe('Error throwing and catching', () => {
  it('should be catchable as InvalidAddressError', () => {
    expect(() => {
      throw new InvalidAddressError();
    }).toThrow(InvalidAddressError);
  });

  it('should be catchable as BadRequestError', () => {
    expect(() => {
      throw new BadRequestError();
    }).toThrow(BadRequestError);
  });

  it('should be catchable as generic Error', () => {
    expect(() => {
      throw new InvalidAddressError();
    }).toThrow(Error);

    expect(() => {
      throw new BadRequestError();
    }).toThrow(Error);
  });

  it('should work in try-catch blocks', () => {
    try {
      throw new InvalidAddressError();
    } catch (error) {
      if (error instanceof InvalidAddressError) {
        expect(error.statusCode).toBe(400);
        expect(error.type).toBe('INVALID_ADDRESS_ERROR');
      }
    }
  });
});
