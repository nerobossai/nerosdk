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
} from '../../utils/constants';

describe('Constants', () => {
  describe('Window constants', () => {
    it('should define REPLY_WINDOW', () => {
      expect(REPLY_WINDOW).toBe(1);
    });

    it('should define TWEET_WINDOW', () => {
      expect(TWEET_WINDOW).toBe(1);
    });

    it('should define MENTIONS_WINDOW', () => {
      expect(MENTIONS_WINDOW).toBe(1);
    });
  });

  describe('Time constants', () => {
    it('should define ONE_HOUR_IN_MS correctly', () => {
      expect(ONE_HOUR_IN_MS).toBe(3600000);
      expect(ONE_HOUR_IN_MS).toBe(60 * 60 * 1000);
    });

    it('should define ONE_MIN_IN_MS correctly', () => {
      expect(ONE_MIN_IN_MS).toBe(60000);
      expect(ONE_MIN_IN_MS).toBe(60 * 1000);
    });

    it('should define PRIORITY_RESET_LIMIT_TIME_IN_MS', () => {
      expect(PRIORITY_RESET_LIMIT_TIME_IN_MS).toBe(ONE_MIN_IN_MS);
      expect(PRIORITY_RESET_LIMIT_TIME_IN_MS).toBe(60000);
    });

    it('should define RESET_LIMIT_TIME_IN_MS', () => {
      expect(RESET_LIMIT_TIME_IN_MS).toBe(120000);
    });

    it('should define MENTIONS_RESET_LIMIT_TIME_IN_MS', () => {
      expect(MENTIONS_RESET_LIMIT_TIME_IN_MS).toBe(120000);
    });

    it('should define MENTIONS_TOKEN_CREATION_RESET_LIMIT_TIME_IN_MS', () => {
      expect(MENTIONS_TOKEN_CREATION_RESET_LIMIT_TIME_IN_MS).toBe(120000);
    });

    it('should define TWT_RESET_LIMIT_TIME_IN_MS', () => {
      expect(TWT_RESET_LIMIT_TIME_IN_MS).toBe(900000);
    });

    it('should define HOT_PROFILE_RESET_LIMIT_TIME_IN_MS', () => {
      expect(HOT_PROFILE_RESET_LIMIT_TIME_IN_MS).toBe(150000);
    });
  });

  describe('Default values', () => {
    it('should define DEFAULT_X_HANDLE', () => {
      expect(DEFAULT_X_HANDLE).toBe('nerobossai');
    });

    it('should define NEROCITY_API', () => {
      expect(NEROCITY_API).toBe('https://api.neroboss.ai');
    });
  });

  describe('LOGTYPES', () => {
    it('should define ERROR', () => {
      expect(LOGTYPES.ERROR).toBe('ERROR');
    });

    it('should define UNCAUGHT_ERROR', () => {
      expect(LOGTYPES.UNCAUGHT_ERROR).toBe('UNCAUGHT_ERROR');
    });

    it('should define INTERNAL', () => {
      expect(LOGTYPES.INTERNAL).toBe('INTERNAL');
    });

    it('should have exactly 3 log types', () => {
      expect(Object.keys(LOGTYPES)).toHaveLength(3);
    });
  });

  describe('ERROR_TYPES', () => {
    it('should define INTERNAL', () => {
      expect(ERROR_TYPES.INTERNAL).toBe('INTERNAL_ERROR');
    });

    it('should define SEND_QUEUE', () => {
      expect(ERROR_TYPES.SEND_QUEUE).toBe('SEND_QUEUE_ERROR');
    });

    it('should have exactly 2 error types', () => {
      expect(Object.keys(ERROR_TYPES)).toHaveLength(2);
    });
  });

  describe('Time calculations', () => {
    it('should have consistent time units', () => {
      expect(ONE_HOUR_IN_MS / ONE_MIN_IN_MS).toBe(60);
    });

    it('should have reset times in reasonable ranges', () => {
      expect(RESET_LIMIT_TIME_IN_MS).toBeGreaterThan(0);
      expect(RESET_LIMIT_TIME_IN_MS).toBeLessThan(ONE_HOUR_IN_MS);
    });
  });
});

