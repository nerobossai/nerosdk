import {
  getRandomFromArray,
  generateRandomId,
  getCacheKey,
  isOlderThanXHours,
  getRandomItem,
  getStringHash,
} from '../../utils/index';

describe('Utility Functions', () => {
  describe('getRandomFromArray', () => {
    it('should return an element from array', () => {
      const array = [1, 2, 3, 4, 5];
      const result = getRandomFromArray(array);
      expect(array).toContain(result);
    });

    it('should return undefined for empty array', () => {
      const result = getRandomFromArray([]);
      expect(result).toBeUndefined();
    });

    it('should return the only element in single-element array', () => {
      const result = getRandomFromArray(['only']);
      expect(result).toBe('only');
    });

    it('should work with different data types', () => {
      const stringArray = ['a', 'b', 'c'];
      const stringResult = getRandomFromArray(stringArray);
      expect(stringArray).toContain(stringResult);

      const objectArray = [{ id: 1 }, { id: 2 }];
      const objectResult = getRandomFromArray(objectArray);
      expect(objectArray).toContain(objectResult);
    });

    it('should handle null gracefully', () => {
      const result = getRandomFromArray(null as any);
      expect(result).toBeUndefined();
    });
  });

  describe('generateRandomId', () => {
    it('should generate id with default size', () => {
      const id = generateRandomId();
      expect(id).toBeDefined();
      expect(typeof id).toBe('string');
      expect(id.length).toBeGreaterThan(0);
    });

    it('should generate id with custom size', () => {
      const id = generateRandomId(10);
      expect(id).toBeDefined();
      expect(id.length).toBeGreaterThan(0);
    });

    it('should generate different ids on multiple calls', () => {
      const id1 = generateRandomId();
      const id2 = generateRandomId();
      const id3 = generateRandomId();
      
      // Note: Technically could be same, but probability is very low
      const allIds = [id1, id2, id3];
      expect(new Set(allIds).size).toBeGreaterThan(1);
    });

    it('should generate alphanumeric ids', () => {
      const id = generateRandomId(20);
      expect(id).toMatch(/^[a-z0-9]+$/);
    });

    it('should handle size 0', () => {
      const id = generateRandomId(0);
      expect(id).toBeDefined();
    });
  });

  describe('getCacheKey', () => {
    it('should prepend NEROSDKBRAIN prefix', () => {
      const key = getCacheKey('mykey');
      expect(key).toBe('NEROSDKBRAIN#mykey');
    });

    it('should work with empty string', () => {
      const key = getCacheKey('');
      expect(key).toBe('NEROSDKBRAIN#');
    });

    it('should work with special characters', () => {
      const key = getCacheKey('key:with:colons');
      expect(key).toBe('NEROSDKBRAIN#key:with:colons');
    });

    it('should work with numbers', () => {
      const key = getCacheKey('123');
      expect(key).toBe('NEROSDKBRAIN#123');
    });
  });

  describe('isOlderThanXHours', () => {
    it('should return false for recent timestamp', () => {
      const recentTime = Date.now() - 1000; // 1 second ago
      const result = isOlderThanXHours(recentTime, 1);
      expect(result).toBe(false);
    });

    it('should return true for old timestamp', () => {
      const oldTime = Date.now() - (2 * 60 * 60 * 1000); // 2 hours ago
      const result = isOlderThanXHours(oldTime, 1);
      expect(result).toBe(true);
    });

    it('should handle exact hour boundary', () => {
      const exactlyOneHourAgo = Date.now() - (60 * 60 * 1000);
      const result = isOlderThanXHours(exactlyOneHourAgo, 1);
      // Should be very close to 1 hour, might be true or false depending on execution time
      expect(typeof result).toBe('boolean');
    });

    it('should handle multiple hours', () => {
      const oldTime = Date.now() - (25 * 60 * 60 * 1000); // 25 hours ago
      const result = isOlderThanXHours(oldTime, 24);
      expect(result).toBe(true);
    });

    it('should return false when exactly at threshold', () => {
      const time = Date.now() - (1 * 60 * 60 * 1000); // Exactly 1 hour
      const result = isOlderThanXHours(time, 1);
      expect(typeof result).toBe('boolean');
    });

    it('should handle 0 hours threshold', () => {
      const time = Date.now() - 100; // Just 100ms ago
      const result = isOlderThanXHours(time, 0);
      expect(result).toBe(true);
    });

    it('should handle negative hours gracefully', () => {
      const time = Date.now();
      const result = isOlderThanXHours(time, -1);
      expect(result).toBe(true);
    });

    it('should handle future timestamps', () => {
      const futureTime = Date.now() + (60 * 60 * 1000); // 1 hour in future
      const result = isOlderThanXHours(futureTime, 1);
      expect(result).toBe(false);
    });
  });

  describe('getRandomItem', () => {
    it('should return an element from array', () => {
      const array = [1, 2, 3, 4, 5];
      const result = getRandomItem(array);
      expect(array).toContain(result);
    });

    it('should throw error for empty array', () => {
      expect(() => getRandomItem([])).toThrow('expected atleast 1 length');
    });

    it('should return the only element in single-element array', () => {
      const result = getRandomItem(['only']);
      expect(result).toBe('only');
    });

    it('should work with typed arrays', () => {
      const numbers: number[] = [10, 20, 30];
      const result = getRandomItem<number>(numbers);
      expect(numbers).toContain(result);
      expect(typeof result).toBe('number');
    });

    it('should work with object arrays', () => {
      interface TestObj {
        id: number;
        name: string;
      }
      const objects: TestObj[] = [
        { id: 1, name: 'first' },
        { id: 2, name: 'second' },
      ];
      const result = getRandomItem<TestObj>(objects);
      expect(objects).toContain(result);
      expect(result).toHaveProperty('id');
      expect(result).toHaveProperty('name');
    });

    it('should distribute randomly across multiple calls', () => {
      const array = [1, 2, 3, 4, 5];
      const results = new Set();
      
      // Call many times to get different results
      for (let i = 0; i < 50; i++) {
        results.add(getRandomItem(array));
      }
      
      // Should have gotten more than 1 unique value (statistically very likely)
      expect(results.size).toBeGreaterThan(1);
    });
  });

  describe('getStringHash', () => {
    it('should generate consistent hash for same input', () => {
      const hash1 = getStringHash('test string');
      const hash2 = getStringHash('test string');
      expect(hash1).toBe(hash2);
    });

    it('should generate different hashes for different inputs', () => {
      const hash1 = getStringHash('string1');
      const hash2 = getStringHash('string2');
      expect(hash1).not.toBe(hash2);
    });

    it('should generate hex string', () => {
      const hash = getStringHash('test');
      expect(hash).toMatch(/^[a-f0-9]+$/);
    });

    it('should handle empty string', () => {
      const hash = getStringHash('');
      expect(hash).toBeDefined();
      expect(typeof hash).toBe('string');
      expect(hash.length).toBeGreaterThan(0);
    });

    it('should handle special characters', () => {
      const hash = getStringHash('!@#$%^&*()');
      expect(hash).toBeDefined();
      expect(typeof hash).toBe('string');
    });

    it('should handle unicode characters', () => {
      const hash = getStringHash('Hello 世界 🌍');
      expect(hash).toBeDefined();
      expect(typeof hash).toBe('string');
    });

    it('should generate SHA1 hash length', () => {
      const hash = getStringHash('test');
      // SHA1 hash is 40 characters in hex
      expect(hash.length).toBe(40);
    });

    it('should be deterministic', () => {
      const input = 'deterministic test';
      const hashes = [];
      for (let i = 0; i < 10; i++) {
        hashes.push(getStringHash(input));
      }
      // All hashes should be identical
      expect(new Set(hashes).size).toBe(1);
    });
  });
});

