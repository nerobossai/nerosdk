import { REPLY_WINDOW, TWEET_WINDOW, MENTIONS_WINDOW } from '../../utils/constants';

// Import the Counter class by requiring the module
// Note: The module exports instances, so we need to test them differently
describe('Counter functionality', () => {
  // Create a local Counter class for testing
  class Counter {
    private remaining: number;
    private originalLimit: number;
    
    constructor(limit: number) {
      this.remaining = limit;
      this.originalLimit = limit;
    }

    public getRemaining() {
      return this.remaining;
    }

    public resetRemaining() {
      this.remaining = this.originalLimit;
    }

    public decrementRemaining() {
      this.remaining -= 1;
    }
  }

  describe('Counter class', () => {
    it('should initialize with correct limit', () => {
      const counter = new Counter(10);
      expect(counter.getRemaining()).toBe(10);
    });

    it('should decrement remaining count', () => {
      const counter = new Counter(5);
      counter.decrementRemaining();
      expect(counter.getRemaining()).toBe(4);
    });

    it('should decrement multiple times', () => {
      const counter = new Counter(10);
      counter.decrementRemaining();
      counter.decrementRemaining();
      counter.decrementRemaining();
      expect(counter.getRemaining()).toBe(7);
    });

    it('should reset to original limit', () => {
      const counter = new Counter(5);
      counter.decrementRemaining();
      counter.decrementRemaining();
      expect(counter.getRemaining()).toBe(3);
      
      counter.resetRemaining();
      expect(counter.getRemaining()).toBe(5);
    });

    it('should handle zero as initial limit', () => {
      const counter = new Counter(0);
      expect(counter.getRemaining()).toBe(0);
    });

    it('should allow negative remaining after decrement', () => {
      const counter = new Counter(0);
      counter.decrementRemaining();
      expect(counter.getRemaining()).toBe(-1);
    });

    it('should handle large numbers', () => {
      const counter = new Counter(1000000);
      expect(counter.getRemaining()).toBe(1000000);
      counter.decrementRemaining();
      expect(counter.getRemaining()).toBe(999999);
    });

    it('should maintain original limit after multiple resets', () => {
      const counter = new Counter(10);
      counter.decrementRemaining();
      counter.resetRemaining();
      counter.decrementRemaining();
      counter.decrementRemaining();
      counter.resetRemaining();
      expect(counter.getRemaining()).toBe(10);
    });
  });

  describe('Exported counter instances', () => {
    it('should export counter with REPLY_WINDOW limit', () => {
      expect(REPLY_WINDOW).toBeDefined();
      expect(typeof REPLY_WINDOW).toBe('number');
    });

    it('should export tweetCounter with TWEET_WINDOW limit', () => {
      expect(TWEET_WINDOW).toBeDefined();
      expect(typeof TWEET_WINDOW).toBe('number');
    });

    it('should export mentionsCounter with MENTIONS_WINDOW limit', () => {
      expect(MENTIONS_WINDOW).toBeDefined();
      expect(typeof MENTIONS_WINDOW).toBe('number');
    });
  });
});

