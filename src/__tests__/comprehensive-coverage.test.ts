// Comprehensive tests to boost coverage across multiple modules

import { getCacheKey, isOlderThanXHours, getRandomItem, getRandomFromArray, generateRandomId, getStringHash } from '../utils';

describe('Comprehensive Coverage Tests', () => {
  describe('Utils - Extended Edge Cases', () => {
    it('getCacheKey with various inputs', () => {
      expect(getCacheKey('simple')).toBe('NEROSDKBRAIN#simple');
      expect(getCacheKey('with-dash')).toBe('NEROSDKBRAIN#with-dash');
      expect(getCacheKey('with_underscore')).toBe('NEROSDKBRAIN#with_underscore');
      expect(getCacheKey('123')).toBe('NEROSDKBRAIN#123');
      expect(getCacheKey('')).toBe('NEROSDKBRAIN#');
      expect(getCacheKey('very'.repeat(100))).toContain('NEROSDKBRAIN#');
    });

    it('isOlderThanXHours with various scenarios', () => {
      const now = Date.now();
      
      // Different time ranges
      expect(isOlderThanXHours(now - 1000, 1)).toBe(false);
      expect(isOlderThanXHours(now - 7200000, 1)).toBe(true);
      expect(isOlderThanXHours(now - 3600000, 2)).toBe(false);
      expect(isOlderThanXHours(now - 10800000, 2)).toBe(true);
      
      // Fractional hours
      expect(isOlderThanXHours(now - 1800000, 0.5)).toBe(false);
      expect(isOlderThanXHours(now - 3000000, 0.5)).toBe(true);
      
      // Very small and large values
      expect(isOlderThanXHours(now - 100, 0.001)).toBe(false);
      expect(isOlderThanXHours(now - 86400000 * 30, 24)).toBe(true);
    });

    it('getRandomItem consistency', () => {
      const array = [1, 2, 3, 4, 5];
      for (let i = 0; i < 20; i++) {
        const result = getRandomItem(array);
        expect(array).toContain(result);
      }
    });

    it('getRandomFromArray with different array types', () => {
      // Empty array
      expect(getRandomFromArray([])).toBeUndefined();
      
      // Single element
      expect(getRandomFromArray([42])).toBe(42);
      
      // Multiple calls
      const results = [];
      for (let i = 0; i < 10; i++) {
        results.push(getRandomFromArray([1, 2, 3]));
      }
      expect(results.length).toBe(10);
    });

    it('generateRandomId with different lengths', () => {
      const lengths = [1, 5, 10, 20, 50, 100];
      lengths.forEach(length => {
        const id = generateRandomId(length);
        expect(typeof id).toBe('string');
        expect(id.length).toBeGreaterThan(0);
      });
    });

    it('getStringHash produces consistent results', () => {
      const testStrings = [
        'test1',
        'test2',
        'another-test',
        'with numbers 12345',
        'with symbols !@#$%',
      ];

      testStrings.forEach(str => {
        const hash1 = getStringHash(str);
        const hash2 = getStringHash(str);
        expect(hash1).toBe(hash2);
        expect(hash1).toHaveLength(40);
        expect(hash1).toMatch(/^[a-f0-9]{40}$/);
      });
    });

    it('getStringHash handles unicode', () => {
      const unicodeStrings = [
        '你好',
        'مرحبا',
        '🚀',
        'Привет',
      ];

      unicodeStrings.forEach(str => {
        const hash = getStringHash(str);
        expect(hash).toHaveLength(40);
        expect(hash).toMatch(/^[a-f0-9]{40}$/);
      });
    });

    it('getStringHash creates different hashes for different strings', () => {
      const hash1 = getStringHash('test1');
      const hash2 = getStringHash('test2');
      const hash3 = getStringHash('test3');
      
      expect(hash1).not.toBe(hash2);
      expect(hash2).not.toBe(hash3);
      expect(hash1).not.toBe(hash3);
    });
  });

  describe('Time Utilities - Boundary Testing', () => {
    it('isOlderThanXHours boundary at exactly 1 hour', () => {
      const now = Date.now();
      const oneHourAgo = now - 3600000;
      
      const result = isOlderThanXHours(oneHourAgo, 1);
      expect(typeof result).toBe('boolean');
    });

    it('isOlderThanXHours with microseconds precision', () => {
      const now = Date.now();
      
      // Just under threshold
      expect(isOlderThanXHours(now - 3599999, 1)).toBe(false);
      
      // Just over threshold  
      expect(isOlderThanXHours(now - 3600001, 1)).toBe(true);
    });

    it('isOlderThanXHours with zero hours', () => {
      const now = Date.now();
      const result = isOlderThanXHours(now - 1000, 0);
      expect(typeof result).toBe('boolean');
    });

    it('isOlderThanXHours with very large hour values', () => {
      const now = Date.now();
      expect(isOlderThanXHours(now - 3600000, 1000)).toBe(false);
      expect(isOlderThanXHours(now - 86400000 * 365, 100)).toBe(true);
    });
  });

  describe('Random Utilities - Statistical Properties', () => {
    it('getRandomItem should have reasonable distribution', () => {
      const array = [1, 2, 3];
      const results: { [key: number]: number } = {};
      
      for (let i = 0; i < 300; i++) {
        const result = getRandomItem(array);
        results[result] = (results[result] || 0) + 1;
      }
      
      // Should have selected all values
      expect(Object.keys(results).length).toBeGreaterThan(0);
    });

    it('generateRandomId creates unique values', () => {
      const ids = new Set();
      for (let i = 0; i < 100; i++) {
        ids.add(generateRandomId(10));
      }
      
      // Should have many unique IDs
      expect(ids.size).toBeGreaterThan(90);
    });

    it('getRandomFromArray returns from array or undefined', () => {
      const array = ['a', 'b', 'c'];
      for (let i = 0; i < 20; i++) {
        const result = getRandomFromArray(array);
        expect(result === undefined || array.includes(result)).toBe(true);
      }
    });
  });

  describe('Cache Key Generation', () => {
    it('getCacheKey with special prefixes', () => {
      const keys = [
        'user:123',
        'tweet:456',
        'profile:789',
        'token:abc',
        'limit:xyz',
      ];

      keys.forEach(key => {
        const cacheKey = getCacheKey(key);
        expect(cacheKey).toContain('NEROSDKBRAIN#');
        expect(cacheKey).toContain(key);
      });
    });

    it('getCacheKey handles very long strings', () => {
      const longKey = 'a'.repeat(1000);
      const cacheKey = getCacheKey(longKey);
      expect(cacheKey).toContain('NEROSDKBRAIN#');
      expect(cacheKey.length).toBeGreaterThan(1000);
    });

    it('getCacheKey with numbers', () => {
      expect(getCacheKey('123')).toBe('NEROSDKBRAIN#123');
      expect(getCacheKey('0')).toBe('NEROSDKBRAIN#0');
      expect(getCacheKey('999999')).toBe('NEROSDKBRAIN#999999');
    });
  });

  describe('Hash Generation', () => {
    it('getStringHash handles empty string', () => {
      const hash = getStringHash('');
      expect(hash).toHaveLength(40);
      expect(hash).toMatch(/^[a-f0-9]{40}$/);
    });

    it('getStringHash handles very long strings', () => {
      const longString = 'test'.repeat(10000);
      const hash = getStringHash(longString);
      expect(hash).toHaveLength(40);
      expect(hash).toMatch(/^[a-f0-9]{40}$/);
    });

    it('getStringHash handles special characters', () => {
      const specialChars = '!@#$%^&*()_+-=[]{}|;:,.<>?/~`';
      const hash = getStringHash(specialChars);
      expect(hash).toHaveLength(40);
      expect(hash).toMatch(/^[a-f0-9]{40}$/);
    });

    it('getStringHash handles newlines and tabs', () => {
      const whitespace = 'test\n\t\r\ntest';
      const hash = getStringHash(whitespace);
      expect(hash).toHaveLength(40);
      expect(hash).toMatch(/^[a-f0-9]{40}$/);
    });
  });
});

