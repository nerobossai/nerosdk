/**
 * Tests for constants
 * 
 * These tests ensure configuration constants have expected values
 * and maintain consistency across the application.
 */

import {
  REPLY_WINDOW,
  TWEET_WINDOW,
  MENTIONS_WINDOW,
  ONE_HOUR_IN_MS,
  ONE_MIN_IN_MS,
  PRIORITY_RESET_LIMIT_TIME_IN_MS,
  RESET_LIMIT_TIME_IN_MS,
  MENTIONS_RESET_LIMIT_TIME_IN_MS,
  MENTIONS_TOKEN_CREATION_RESET_LIMIT_TIME_IN_MS,
  TWT_RESET_LIMIT_TIME_IN_MS,
  HOT_PROFILE_RESET_LIMIT_TIME_IN_MS,
  DEFAULT_X_HANDLE,
  LOGTYPES,
  ERROR_TYPES,
  NEROCITY_API,
} from '../src/utils/constants';

describe('Time Constants', () => {
  describe('base time units', () => {
    it('should define ONE_HOUR_IN_MS as 3600000', () => {
      expect(ONE_HOUR_IN_MS).toBe(3600000);
      expect(ONE_HOUR_IN_MS).toBe(60 * 60 * 1000);
    });

    it('should define ONE_MIN_IN_MS as 60000', () => {
      expect(ONE_MIN_IN_MS).toBe(60000);
      expect(ONE_MIN_IN_MS).toBe(60 * 1000);
    });
  });

  describe('reset limit times', () => {
    it('should define PRIORITY_RESET_LIMIT_TIME_IN_MS as 1 minute', () => {
      expect(PRIORITY_RESET_LIMIT_TIME_IN_MS).toBe(ONE_MIN_IN_MS);
    });

    it('should define RESET_LIMIT_TIME_IN_MS as 2 minutes', () => {
      expect(RESET_LIMIT_TIME_IN_MS).toBe(120000);
    });

    it('should define MENTIONS_RESET_LIMIT_TIME_IN_MS as 2 minutes', () => {
      expect(MENTIONS_RESET_LIMIT_TIME_IN_MS).toBe(120000);
    });

    it('should define MENTIONS_TOKEN_CREATION_RESET_LIMIT_TIME_IN_MS as 2 minutes', () => {
      expect(MENTIONS_TOKEN_CREATION_RESET_LIMIT_TIME_IN_MS).toBe(120000);
    });

    it('should define TWT_RESET_LIMIT_TIME_IN_MS as 15 minutes', () => {
      expect(TWT_RESET_LIMIT_TIME_IN_MS).toBe(900000);
    });

    it('should define HOT_PROFILE_RESET_LIMIT_TIME_IN_MS as 2.5 minutes', () => {
      expect(HOT_PROFILE_RESET_LIMIT_TIME_IN_MS).toBe(150000);
    });
  });
});

describe('Window Constants', () => {
  it('should define REPLY_WINDOW', () => {
    expect(REPLY_WINDOW).toBe(1);
    expect(typeof REPLY_WINDOW).toBe('number');
  });

  it('should define TWEET_WINDOW', () => {
    expect(TWEET_WINDOW).toBe(1);
    expect(typeof TWEET_WINDOW).toBe('number');
  });

  it('should define MENTIONS_WINDOW', () => {
    expect(MENTIONS_WINDOW).toBe(1);
    expect(typeof MENTIONS_WINDOW).toBe('number');
  });
});

describe('Default Values', () => {
  it('should define DEFAULT_X_HANDLE as nerobossai', () => {
    expect(DEFAULT_X_HANDLE).toBe('nerobossai');
  });

  it('should define NEROCITY_API URL', () => {
    expect(NEROCITY_API).toBe('https://api.neroboss.ai');
    expect(NEROCITY_API.startsWith('https://')).toBe(true);
  });
});

describe('LOGTYPES', () => {
  it('should have ERROR type', () => {
    expect(LOGTYPES.ERROR).toBe('ERROR');
  });

  it('should have UNCAUGHT_ERROR type', () => {
    expect(LOGTYPES.UNCAUGHT_ERROR).toBe('UNCAUGHT_ERROR');
  });

  it('should have INTERNAL type', () => {
    expect(LOGTYPES.INTERNAL).toBe('INTERNAL');
  });

  it('should have exactly 3 log types', () => {
    expect(Object.keys(LOGTYPES).length).toBe(3);
  });
});

describe('ERROR_TYPES', () => {
  it('should have INTERNAL type', () => {
    expect(ERROR_TYPES.INTERNAL).toBe('INTERNAL_ERROR');
  });

  it('should have SEND_QUEUE type', () => {
    expect(ERROR_TYPES.SEND_QUEUE).toBe('SEND_QUEUE_ERROR');
  });

  it('should have exactly 2 error types', () => {
    expect(Object.keys(ERROR_TYPES).length).toBe(2);
  });
});

describe('Constants consistency', () => {
  it('should have all time constants as positive numbers', () => {
    const timeConstants = [
      ONE_HOUR_IN_MS,
      ONE_MIN_IN_MS,
      PRIORITY_RESET_LIMIT_TIME_IN_MS,
      RESET_LIMIT_TIME_IN_MS,
      MENTIONS_RESET_LIMIT_TIME_IN_MS,
      MENTIONS_TOKEN_CREATION_RESET_LIMIT_TIME_IN_MS,
      TWT_RESET_LIMIT_TIME_IN_MS,
      HOT_PROFILE_RESET_LIMIT_TIME_IN_MS,
    ];

    timeConstants.forEach((constant) => {
      expect(constant).toBeGreaterThan(0);
      expect(typeof constant).toBe('number');
    });
  });

  it('should have all window constants as positive integers', () => {
    const windowConstants = [REPLY_WINDOW, TWEET_WINDOW, MENTIONS_WINDOW];

    windowConstants.forEach((constant) => {
      expect(constant).toBeGreaterThanOrEqual(0);
      expect(Number.isInteger(constant)).toBe(true);
    });
  });
});
