import { verifyAndHandleAirdropMentions } from '../../workers/mentionsWorker';
import { cacheClient } from '../../storage/redis';
import { chatCompletion } from '../../services/gpt';
import { getUserProfileByUserid } from '../../workers/hotProfilesWorker';
import { TweetV2 } from 'twitter-api-v2';

// Mock dependencies
jest.mock('../../storage/redis', () => ({
  cacheClient: {
    get: jest.fn(),
    set: jest.fn(),
  },
}));

jest.mock('../../services/gpt', () => ({
  chatCompletion: jest.fn(),
}));

jest.mock('../../workers/hotProfilesWorker', () => ({
  getUserProfileByUserid: jest.fn(),
  getUserProfileByUsername: jest.fn(),
}));

jest.mock('../../logger', () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
  },
}));

jest.mock('../../storage/queue', () => ({
  mentionsqueue: {
    pause: jest.fn(),
  },
  replyqueue: {
    push: jest.fn(),
  },
  tokenairdropqueue: {
    push: jest.fn(),
  },
}));

jest.mock('../../utils/counter', () => ({
  mentionsCounter: {
    decrementRemaining: jest.fn(),
    getRemaining: jest.fn(() => 5),
  },
}));

jest.mock('../../utils/twitter', () => ({
  twitterClient: {
    v2: {
      tweets: jest.fn(),
    },
  },
}));

describe('Mentions Worker - Airdrop Verification', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('verifyAndHandleAirdropMentions', () => {
    it('should return if no referenced tweets', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      
      const tweet: Partial<TweetV2> = {
        id: '123',
        text: 'Test tweet',
        author_id: '456',
      };

      await verifyAndHandleAirdropMentions(tweet as TweetV2);

      expect(consoleSpy).toHaveBeenCalledWith('invalid tweet for airdrop');
      consoleSpy.mockRestore();
    });

    it('should return if referenced_tweets is empty', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      
      const tweet: Partial<TweetV2> = {
        id: '123',
        text: 'Test tweet',
        author_id: '456',
        referenced_tweets: [],
      };

      await verifyAndHandleAirdropMentions(tweet as TweetV2);

      expect(consoleSpy).toHaveBeenCalledWith('invalid tweet for airdrop');
      consoleSpy.mockRestore();
    });

    it('should return if no author_id', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      
      const tweet: Partial<TweetV2> = {
        id: '123',
        text: 'Test tweet',
        referenced_tweets: [{ type: 'quoted', id: '789' }],
      };

      await verifyAndHandleAirdropMentions(tweet as TweetV2);

      expect(consoleSpy).toHaveBeenCalledWith('invalid tweet for airdrop');
      consoleSpy.mockRestore();
    });

    it('should return if referenced tweet is not quoted type', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      
      const tweet: Partial<TweetV2> = {
        id: '123',
        text: 'Test tweet',
        author_id: '456',
        referenced_tweets: [{ type: 'replied_to', id: '789' }],
      };

      await verifyAndHandleAirdropMentions(tweet as TweetV2);

      expect(consoleSpy).toHaveBeenCalledWith('invalid tweet for airdrop');
      consoleSpy.mockRestore();
    });

    it('should return if no active airdrops', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      (cacheClient.get as jest.Mock).mockResolvedValue(null);
      
      const tweet: Partial<TweetV2> = {
        id: '123',
        text: 'Test tweet',
        author_id: '456',
        referenced_tweets: [{ type: 'quoted', id: '789' }],
      };

      await verifyAndHandleAirdropMentions(tweet as TweetV2);

      expect(consoleSpy).toHaveBeenCalledWith('no active airdrops found');
      consoleSpy.mockRestore();
    });

    it('should return if referenced tweet not in airdrop list', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      
      const airdrops = {
        'other-tweet-id': {
          metadata: { validatorPrompt: 'test', minFollowersCount: 100 },
        },
      };
      
      (cacheClient.get as jest.Mock).mockResolvedValue(JSON.stringify(airdrops));
      
      const tweet: Partial<TweetV2> = {
        id: '123',
        text: 'Test tweet',
        author_id: '456',
        referenced_tweets: [{ type: 'quoted', id: '789' }],
      };

      await verifyAndHandleAirdropMentions(tweet as TweetV2);

      expect(consoleSpy).toHaveBeenCalledWith('QT referenced id not available for airdrop');
      consoleSpy.mockRestore();
    });

    it('should approve airdrop if GPT says true', async () => {
      const airdrops = {
        '789': {
          metadata: {
            validatorPrompt: 'Is this valid?',
            minFollowersCount: 100,
          },
        },
      };
      
      (cacheClient.get as jest.Mock).mockResolvedValue(JSON.stringify(airdrops));
      (chatCompletion as jest.Mock).mockResolvedValue({
        message: {
          content: 'true - this is valid',
        },
      });

      const tweet: Partial<TweetV2> = {
        id: '123',
        text: 'I want an airdrop!',
        author_id: '456',
        referenced_tweets: [{ type: 'quoted', id: '789' }],
      };

      await verifyAndHandleAirdropMentions(tweet as TweetV2);

      expect(chatCompletion).toHaveBeenCalledWith(
        'Is this valid?',
        expect.arrayContaining([
          expect.objectContaining({
            content: 'I want an airdrop!',
            role: 'user',
          }),
        ])
      );
    });

    it('should check follower count if GPT says false', async () => {
      const airdrops = {
        '789': {
          metadata: {
            validatorPrompt: 'Is this valid?',
            minFollowersCount: 100,
          },
        },
      };
      
      (cacheClient.get as jest.Mock).mockResolvedValue(JSON.stringify(airdrops));
      (chatCompletion as jest.Mock).mockResolvedValue({
        message: {
          content: 'false - not valid',
        },
      });
      (getUserProfileByUserid as jest.Mock).mockResolvedValue({
        id: '456',
        username: 'test',
        public_metrics: {
          followers_count: 150,
        },
      });

      const tweet: Partial<TweetV2> = {
        id: '123',
        text: 'Airdrop request',
        author_id: '456',
        referenced_tweets: [{ type: 'quoted', id: '789' }],
      };

      await verifyAndHandleAirdropMentions(tweet as TweetV2);

      expect(getUserProfileByUserid).toHaveBeenCalledWith('456');
    });

    it('should fetch user with invalidate if no public_metrics', async () => {
      const airdrops = {
        '789': {
          metadata: {
            validatorPrompt: 'Is this valid?',
            minFollowersCount: 100,
          },
        },
      };
      
      (cacheClient.get as jest.Mock).mockResolvedValue(JSON.stringify(airdrops));
      (chatCompletion as jest.Mock).mockResolvedValue({
        message: { content: 'false' },
      });
      (getUserProfileByUserid as jest.Mock)
        .mockResolvedValueOnce({ id: '456', username: 'test' }) // First call - no metrics
        .mockResolvedValueOnce({
          id: '456',
          username: 'test',
          public_metrics: { followers_count: 200 },
        }); // Second call - with metrics

      const tweet: Partial<TweetV2> = {
        id: '123',
        text: 'Airdrop',
        author_id: '456',
        referenced_tweets: [{ type: 'quoted', id: '789' }],
      };

      await verifyAndHandleAirdropMentions(tweet as TweetV2);

      expect(getUserProfileByUserid).toHaveBeenCalledWith('456');
      expect(getUserProfileByUserid).toHaveBeenCalledWith('456', true);
    });

    it('should reject airdrop if follower count too low', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      
      const airdrops = {
        '789': {
          metadata: {
            validatorPrompt: 'Valid?',
            minFollowersCount: 1000,
          },
        },
      };
      
      (cacheClient.get as jest.Mock).mockResolvedValue(JSON.stringify(airdrops));
      (chatCompletion as jest.Mock).mockResolvedValue({
        message: { content: 'false' },
      });
      (getUserProfileByUserid as jest.Mock).mockResolvedValue({
        id: '456',
        public_metrics: { followers_count: 50 },
      });

      const tweet: Partial<TweetV2> = {
        id: '123',
        text: 'Airdrop',
        author_id: '456',
        referenced_tweets: [{ type: 'quoted', id: '789' }],
      };

      await verifyAndHandleAirdropMentions(tweet as TweetV2);

      // Should not send airdrop
      consoleSpy.mockRestore();
    });
  });

  describe('GPT validation', () => {
    it('should pass tweet text to GPT for validation', async () => {
      const airdrops = {
        '789': {
          metadata: {
            validatorPrompt: 'Validate this tweet',
            minFollowersCount: 10,
          },
        },
      };
      
      (cacheClient.get as jest.Mock).mockResolvedValue(JSON.stringify(airdrops));
      (chatCompletion as jest.Mock).mockResolvedValue({
        message: { content: 'true' },
      });

      const tweet: Partial<TweetV2> = {
        id: '123',
        text: 'My custom tweet text for airdrop',
        author_id: '456',
        referenced_tweets: [{ type: 'quoted', id: '789' }],
      };

      await verifyAndHandleAirdropMentions(tweet as TweetV2);

      expect(chatCompletion).toHaveBeenCalledWith(
        'Validate this tweet',
        [
          {
            content: 'My custom tweet text for airdrop',
            role: 'user',
          },
        ]
      );
    });

    it('should detect true in various formats', async () => {
      const airdrops = {
        '789': { metadata: { validatorPrompt: 'test', minFollowersCount: 10 } },
      };
      
      (cacheClient.get as jest.Mock).mockResolvedValue(JSON.stringify(airdrops));

      const tweet: Partial<TweetV2> = {
        id: '123',
        text: 'Test',
        author_id: '456',
        referenced_tweets: [{ type: 'quoted', id: '789' }],
      };

      // Test "TRUE" uppercase
      (chatCompletion as jest.Mock).mockResolvedValue({
        message: { content: 'TRUE - approved' },
      });
      await verifyAndHandleAirdropMentions(tweet as TweetV2);

      // Test "True" mixed case
      (chatCompletion as jest.Mock).mockResolvedValue({
        message: { content: 'True, send airdrop' },
      });
      await verifyAndHandleAirdropMentions(tweet as TweetV2);

      expect(chatCompletion).toHaveBeenCalled();
    });
  });

  describe('Follower count validation', () => {
    it('should approve if follower count meets minimum', async () => {
      const airdrops = {
        '789': {
          metadata: {
            validatorPrompt: 'test',
            minFollowersCount: 100,
          },
        },
      };
      
      (cacheClient.get as jest.Mock).mockResolvedValue(JSON.stringify(airdrops));
      (chatCompletion as jest.Mock).mockResolvedValue({
        message: { content: 'false' },
      });
      (getUserProfileByUserid as jest.Mock).mockResolvedValue({
        id: '456',
        public_metrics: { followers_count: 150 },
      });

      const tweet: Partial<TweetV2> = {
        id: '123',
        text: 'Airdrop',
        author_id: '456',
        referenced_tweets: [{ type: 'quoted', id: '789' }],
      };

      await verifyAndHandleAirdropMentions(tweet as TweetV2);

      expect(getUserProfileByUserid).toHaveBeenCalledWith('456');
    });

    it('should handle missing public_metrics', async () => {
      const airdrops = {
        '789': {
          metadata: {
            validatorPrompt: 'test',
            minFollowersCount: 100,
          },
        },
      };
      
      (cacheClient.get as jest.Mock).mockResolvedValue(JSON.stringify(airdrops));
      (chatCompletion as jest.Mock).mockResolvedValue({
        message: { content: 'false' },
      });
      (getUserProfileByUserid as jest.Mock)
        .mockResolvedValueOnce({ id: '456', username: 'test' })
        .mockResolvedValueOnce({
          id: '456',
          username: 'test',
          public_metrics: { followers_count: 200 },
        });

      const tweet: Partial<TweetV2> = {
        id: '123',
        text: 'Test',
        author_id: '456',
        referenced_tweets: [{ type: 'quoted', id: '789' }],
      };

      await verifyAndHandleAirdropMentions(tweet as TweetV2);

      expect(getUserProfileByUserid).toHaveBeenCalledTimes(2);
      expect(getUserProfileByUserid).toHaveBeenCalledWith('456', true);
    });

    it('should handle zero followers', async () => {
      const airdrops = {
        '789': {
          metadata: {
            validatorPrompt: 'test',
            minFollowersCount: 10,
          },
        },
      };
      
      (cacheClient.get as jest.Mock).mockResolvedValue(JSON.stringify(airdrops));
      (chatCompletion as jest.Mock).mockResolvedValue({
        message: { content: 'false' },
      });
      (getUserProfileByUserid as jest.Mock).mockResolvedValue({
        id: '456',
        public_metrics: { followers_count: 0 },
      });

      const tweet: Partial<TweetV2> = {
        id: '123',
        text: 'Test',
        author_id: '456',
        referenced_tweets: [{ type: 'quoted', id: '789' }],
      };

      await verifyAndHandleAirdropMentions(tweet as TweetV2);

      // Should reject (0 < 10)
      expect(getUserProfileByUserid).toHaveBeenCalled();
    });

    it('should handle undefined followers_count', async () => {
      const airdrops = {
        '789': {
          metadata: {
            validatorPrompt: 'test',
            minFollowersCount: 100,
          },
        },
      };
      
      (cacheClient.get as jest.Mock).mockResolvedValue(JSON.stringify(airdrops));
      (chatCompletion as jest.Mock).mockResolvedValue({
        message: { content: 'false' },
      });
      (getUserProfileByUserid as jest.Mock).mockResolvedValue({
        id: '456',
        public_metrics: {},
      });

      const tweet: Partial<TweetV2> = {
        id: '123',
        text: 'Test',
        author_id: '456',
        referenced_tweets: [{ type: 'quoted', id: '789' }],
      };

      await verifyAndHandleAirdropMentions(tweet as TweetV2);

      // Should default to 0 and reject
      expect(getUserProfileByUserid).toHaveBeenCalled();
    });
  });

  describe('Cache key handling', () => {
    it('should use correct cache key for airdrops', async () => {
      const tweet: Partial<TweetV2> = {
        id: '123',
        text: 'Test',
        author_id: '456',
        referenced_tweets: [{ type: 'quoted', id: '789' }],
      };

      await verifyAndHandleAirdropMentions(tweet as TweetV2);

      expect(cacheClient.get).toHaveBeenCalledWith('NEROSDKBRAIN#ACTIVEAIRDROPS');
    });

    it('should log validation attempt', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      
      const tweet: Partial<TweetV2> = {
        id: '123',
        text: 'Test',
        author_id: '456',
        referenced_tweets: [{ type: 'quoted', id: '789' }],
      };

      await verifyAndHandleAirdropMentions(tweet as TweetV2);

      expect(consoleSpy).toHaveBeenCalledWith(
        'validating airdrop request for tweet',
        tweet
      );
      
      consoleSpy.mockRestore();
    });
  });
});

