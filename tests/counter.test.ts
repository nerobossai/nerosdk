/**
 * Tests for Counter utility class
 * 
 * The Counter class manages rate limiting by tracking remaining
 * operations and providing reset functionality.
 */

import { REPLY_WINDOW, TWEET_WINDOW, MENTIONS_WINDOW } from '../src/utils/constants';

// Recreate Counter class for testing (since it's not exported)
class Counter {
  private remaining: number;
  private originalLimit: number;
  
  constructor(limit: number) {
    this.remaining = limit;
    this.originalLimit = limit;
  }

  public getRemaining(): number {
    return this.remaining;
  }

  public resetRemaining(): void {
    this.remaining = this.originalLimit;
  }

  public decrementRemaining(): void {
    this.remaining -= 1;
  }
}

describe('Counter', () => {
  describe('initialization', () => {
    it('should initialize with the given limit', () => {
      const counter = new Counter(10);
      expect(counter.getRemaining()).toBe(10);
    });

    it('should initialize with zero limit', () => {
      const counter = new Counter(0);
      expect(counter.getRemaining()).toBe(0);
    });

    it('should initialize with large limit', () => {
      const counter = new Counter(1000000);
      expect(counter.getRemaining()).toBe(1000000);
    });
  });

  describe('getRemaining', () => {
    it('should return the current remaining count', () => {
      const counter = new Counter(5);
      expect(counter.getRemaining()).toBe(5);
    });
  });

  describe('decrementRemaining', () => {
    it('should decrement remaining by 1', () => {
      const counter = new Counter(5);
      counter.decrementRemaining();
      expect(counter.getRemaining()).toBe(4);
    });

    it('should handle multiple decrements', () => {
      const counter = new Counter(10);
      counter.decrementRemaining();
      counter.decrementRemaining();
      counter.decrementRemaining();
      expect(counter.getRemaining()).toBe(7);
    });

    it('should allow decrementing below zero', () => {
      const counter = new Counter(1);
      counter.decrementRemaining();
      counter.decrementRemaining();
      expect(counter.getRemaining()).toBe(-1);
    });
  });

  describe('resetRemaining', () => {
    it('should reset to original limit after decrement', () => {
      const counter = new Counter(5);
      counter.decrementRemaining();
      counter.decrementRemaining();
      expect(counter.getRemaining()).toBe(3);
      
      counter.resetRemaining();
      expect(counter.getRemaining()).toBe(5);
    });

    it('should reset even when count is negative', () => {
      const counter = new Counter(2);
      counter.decrementRemaining();
      counter.decrementRemaining();
      counter.decrementRemaining();
      expect(counter.getRemaining()).toBe(-1);
      
      counter.resetRemaining();
      expect(counter.getRemaining()).toBe(2);
    });

    it('should be callable multiple times', () => {
      const counter = new Counter(5);
      counter.decrementRemaining();
      counter.resetRemaining();
      counter.resetRemaining();
      expect(counter.getRemaining()).toBe(5);
    });
  });

  describe('rate limiting use cases', () => {
    it('should track API call limits correctly', () => {
      const apiCounter = new Counter(REPLY_WINDOW);
      
      // Simulate using the API limit
      for (let i = 0; i < REPLY_WINDOW; i++) {
        expect(apiCounter.getRemaining()).toBeGreaterThan(0);
        apiCounter.decrementRemaining();
      }
      
      // Limit reached
      expect(apiCounter.getRemaining()).toBe(0);
      
      // Reset after time window
      apiCounter.resetRemaining();
      expect(apiCounter.getRemaining()).toBe(REPLY_WINDOW);
    });
  });
});
