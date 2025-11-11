import { getUserProfileByUsername, getUserProfileByUserid } from '../../workers/hotProfilesWorker';
import { twitterClient } from '../../utils/twitter';
import { cacheClient } from '../../storage/redis';
import { getCacheKey } from '../../utils';

// Mock dependencies
jest.mock('../../utils/twitter', () => ({
  twitterClient: {
    v2: {
      userByUsername: jest.fn(),
      user: jest.fn(),
      userTimeline: jest.fn(),
    },
  },
}));

jest.mock('../../storage/redis', () => ({
  cacheClient: {
    get: jest.fn(),
    set: jest.fn(),
  },
}));

jest.mock('../../logger', () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
  },
}));

jest.mock('../../storage/queue', () => ({
  hotprofilesqueue: {
    pause: jest.fn(),
  },
  replyqueue: {
    push: jest.fn(),
  },
}));

jest.mock('../../utils/counter', () => ({
  hotProfilesCounter: {
    decrementRemaining: jest.fn(),
    getRemaining: jest.fn(() => 5),
  },
}));

jest.mock('../../services/gpt', () => ({
  chatCompletion: jest.fn().mockResolvedValue({
    message: {
      content: 'Mock AI response',
    },
  }),
}));

describe('Hot Profiles Worker', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getUserProfileByUsername', () => {
    it('should fetch user from cache if available', async () => {
      const mockUser = {
        id: '123',
        username: 'testuser',
        name: 'Test User',
      };

      (cacheClient.get as jest.Mock).mockResolvedValue(JSON.stringify(mockUser));

      const result = await getUserProfileByUsername('testuser');

      expect(result).toEqual(mockUser);
      expect(twitterClient.v2.userByUsername).not.toHaveBeenCalled();
    });

    it('should fetch from API if not in cache', async () => {
      (cacheClient.get as jest.Mock).mockResolvedValue(null);
      
      const mockUser = {
        id: '456',
        username: 'newuser',
        name: 'New User',
      };

      (twitterClient.v2.userByUsername as jest.Mock).mockResolvedValue({
        data: mockUser,
      });

      const result = await getUserProfileByUsername('newuser');

      expect(twitterClient.v2.userByUsername).toHaveBeenCalledWith(
        'newuser',
        { 'user.fields': ['public_metrics'] }
      );
      expect(result).toEqual(mockUser);
    });

    it('should cache fetched user data', async () => {
      (cacheClient.get as jest.Mock).mockResolvedValue(null);
      
      const mockUser = {
        id: '789',
        username: 'cacheuser',
        name: 'Cache User',
      };

      (twitterClient.v2.userByUsername as jest.Mock).mockResolvedValue({
        data: mockUser,
      });

      await getUserProfileByUsername('cacheuser');

      expect(cacheClient.set).toHaveBeenCalledWith(
        expect.stringContaining('cacheuser'),
        JSON.stringify(mockUser),
        { EX: 60 * 60 * 24 }
      );
    });

    it('should invalidate cache when requested', async () => {
      const mockCachedUser = { id: '111', username: 'olddata' };
      const mockNewUser = { id: '111', username: 'newdata' };

      (cacheClient.get as jest.Mock).mockResolvedValue(JSON.stringify(mockCachedUser));
      (twitterClient.v2.userByUsername as jest.Mock).mockResolvedValue({
        data: mockNewUser,
      });

      const result = await getUserProfileByUsername('testuser', true);

      expect(twitterClient.v2.userByUsername).toHaveBeenCalled();
      expect(result).toEqual(mockNewUser);
    });

    it('should use correct cache key format', async () => {
      (cacheClient.get as jest.Mock).mockResolvedValue(null);
      (twitterClient.v2.userByUsername as jest.Mock).mockResolvedValue({
        data: { id: '123', username: 'test' },
      });

      await getUserProfileByUsername('testuser');

      expect(cacheClient.get).toHaveBeenCalledWith(
        'NEROSDKBRAIN#twtusertestuser'
      );
    });

    it('should handle empty cache gracefully', async () => {
      (cacheClient.get as jest.Mock).mockResolvedValue('{}');
      
      const mockUser = { id: '999', username: 'test' };
      (twitterClient.v2.userByUsername as jest.Mock).mockResolvedValue({
        data: mockUser,
      });

      const result = await getUserProfileByUsername('test');

      expect(result).toEqual(mockUser);
      expect(twitterClient.v2.userByUsername).toHaveBeenCalled();
    });

    it('should log user profile information', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      
      (cacheClient.get as jest.Mock).mockResolvedValue(null);
      (twitterClient.v2.userByUsername as jest.Mock).mockResolvedValue({
        data: { id: '123', username: 'testuser' },
      });

      await getUserProfileByUsername('testuser');

      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('user profile of testuser')
      );
      
      consoleSpy.mockRestore();
    });
  });

  describe('getUserProfileByUserid', () => {
    it('should fetch user from cache if available', async () => {
      const mockUser = {
        id: '123',
        username: 'testuser',
        name: 'Test User',
      };

      (cacheClient.get as jest.Mock).mockResolvedValue(JSON.stringify(mockUser));

      const result = await getUserProfileByUserid('123');

      expect(result).toEqual(mockUser);
      expect(twitterClient.v2.user).not.toHaveBeenCalled();
    });

    it('should fetch from API if not in cache', async () => {
      (cacheClient.get as jest.Mock).mockResolvedValue(null);
      
      const mockUser = {
        id: '456',
        username: 'newuser',
        name: 'New User',
      };

      (twitterClient.v2.user as jest.Mock).mockResolvedValue({
        data: mockUser,
      });

      const result = await getUserProfileByUserid('456');

      expect(twitterClient.v2.user).toHaveBeenCalledWith(
        '456',
        { 'user.fields': ['public_metrics'] }
      );
      expect(result).toEqual(mockUser);
    });

    it('should cache fetched user data by ID', async () => {
      (cacheClient.get as jest.Mock).mockResolvedValue(null);
      
      const mockUser = {
        id: '789',
        username: 'user789',
        name: 'User',
      };

      (twitterClient.v2.user as jest.Mock).mockResolvedValue({
        data: mockUser,
      });

      await getUserProfileByUserid('789');

      expect(cacheClient.set).toHaveBeenCalledWith(
        expect.stringContaining('789'),
        JSON.stringify(mockUser),
        { EX: 60 * 60 * 24 }
      );
    });

    it('should use correct cache key format for user ID', async () => {
      (cacheClient.get as jest.Mock).mockResolvedValue(null);
      (twitterClient.v2.user as jest.Mock).mockResolvedValue({
        data: { id: '123', username: 'test' },
      });

      await getUserProfileByUserid('123');

      expect(cacheClient.get).toHaveBeenCalledWith(
        'NEROSDKBRAIN#twtuserid123'
      );
    });

    it('should invalidate cache when requested', async () => {
      const mockCachedUser = { id: '111', username: 'olddata' };
      const mockNewUser = { id: '111', username: 'newdata' };

      (cacheClient.get as jest.Mock).mockResolvedValue(JSON.stringify(mockCachedUser));
      (twitterClient.v2.user as jest.Mock).mockResolvedValue({
        data: mockNewUser,
      });

      const result = await getUserProfileByUserid('111', true);

      expect(twitterClient.v2.user).toHaveBeenCalled();
      expect(result).toEqual(mockNewUser);
    });

    it('should handle cache expiration', async () => {
      (cacheClient.get as jest.Mock).mockResolvedValue('{}');
      
      const mockUser = { id: '999', username: 'test' };
      (twitterClient.v2.user as jest.Mock).mockResolvedValue({
        data: mockUser,
      });

      const result = await getUserProfileByUserid('999');

      expect(result).toEqual(mockUser);
    });

    it('should set 24 hour cache expiration', async () => {
      (cacheClient.get as jest.Mock).mockResolvedValue(null);
      (twitterClient.v2.user as jest.Mock).mockResolvedValue({
        data: { id: '123', username: 'test' },
      });

      await getUserProfileByUserid('123');

      expect(cacheClient.set).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(String),
        { EX: 86400 } // 60 * 60 * 24 seconds
      );
    });
  });

  describe('Cache behavior', () => {
    it('should differentiate cache keys for username vs userid', async () => {
      (cacheClient.get as jest.Mock).mockResolvedValue(null);
      (twitterClient.v2.userByUsername as jest.Mock).mockResolvedValue({
        data: { id: '123', username: 'test' },
      });
      (twitterClient.v2.user as jest.Mock).mockResolvedValue({
        data: { id: '123', username: 'test' },
      });

      await getUserProfileByUsername('test');
      await getUserProfileByUserid('123');

      const calls = (cacheClient.get as jest.Mock).mock.calls;
      expect(calls[0][0]).toContain('twtuser');
      expect(calls[1][0]).toContain('twtuserid');
    });

    it('should parse JSON from cache correctly', async () => {
      const mockUser = {
        id: '123',
        username: 'jsontest',
        name: 'JSON Test',
        public_metrics: {
          followers_count: 1000,
        },
      };

      (cacheClient.get as jest.Mock).mockResolvedValue(JSON.stringify(mockUser));

      const result = await getUserProfileByUsername('jsontest');

      expect(result).toEqual(mockUser);
      expect(result.public_metrics?.followers_count).toBe(1000);
    });
  });
});

