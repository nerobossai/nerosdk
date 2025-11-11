import { InvalidAddressError, BadRequestError } from '../../utils/errors';

describe('InvalidAddressError', () => {
  it('should create error with correct message', () => {
    const error = new InvalidAddressError();
    expect(error.message).toBe('address is invalid');
  });

  it('should have correct type', () => {
    const error = new InvalidAddressError();
    expect(error.type).toBe('INVALID_ADDRESS_ERROR');
  });

  it('should have correct status code', () => {
    const error = new InvalidAddressError();
    expect(error.statusCode).toBe(400);
  });

  it('should extend Error class', () => {
    const error = new InvalidAddressError();
    expect(error).toBeInstanceOf(Error);
  });

  it('should accept custom message in constructor', () => {
    const error = new InvalidAddressError('custom message');
    expect(error.message).toBe('address is invalid'); // Still overrides with default
  });
});

describe('BadRequestError', () => {
  it('should create error with correct message', () => {
    const error = new BadRequestError();
    expect(error.message).toBe('bad request');
  });

  it('should have correct type', () => {
    const error = new BadRequestError();
    expect(error.type).toBe('BAD_REQUEST_ERROR');
  });

  it('should have correct status code', () => {
    const error = new BadRequestError();
    expect(error.statusCode).toBe(400);
  });

  it('should extend Error class', () => {
    const error = new BadRequestError();
    expect(error).toBeInstanceOf(Error);
  });

  it('should be throwable', () => {
    expect(() => {
      throw new BadRequestError();
    }).toThrow(BadRequestError);
  });

  it('should be catchable with error message', () => {
    try {
      throw new BadRequestError();
    } catch (error) {
      expect(error).toBeInstanceOf(BadRequestError);
      if (error instanceof BadRequestError) {
        expect(error.message).toBe('bad request');
        expect(error.statusCode).toBe(400);
      }
    }
  });
});

