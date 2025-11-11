import { priorityReplyWorker } from '../../workers/priorityReplyWorker';
import { logger } from '../../logger';
import { priorityreplyqueue } from '../../storage/queue';
import { priorityCounter } from '../../utils/counter';
import { twitterClient } from '../../utils/twitter';
import { getImageFromUrl } from '../../utils';
import { IReplyBody } from '../../utils/interfaces';

// Mock all dependencies
jest.mock('../../logger', () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
  },
}));

jest.mock('../../storage/queue', () => ({
  priorityreplyqueue: {
    pause: jest.fn(),
    push: jest.fn(),
  },
}));

jest.mock('../../utils/counter', () => ({
  priorityCounter: {
    decrementRemaining: jest.fn(),
    getRemaining: jest.fn(() => 5),
  },
}));

jest.mock('../../utils/twitter', () => ({
  twitterClient: {
    v1: {
      uploadMedia: jest.fn().mockResolvedValue('mock-media-id'),
    },
    v2: {
      reply: jest.fn().mockResolvedValue({ data: { id: 'mock-tweet-id' } }),
    },
  },
}));

jest.mock('../../utils', () => ({
  getImageFromUrl: jest.fn(),
  getRandomFromArray: jest.fn((arr) => arr[0]),
}));

describe('priorityReplyWorker', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Basic functionality', () => {
    it('should process priority reply', async () => {
      const data: IReplyBody = {
        tweetId: 'priority-tweet-123',
        text: 'Priority reply',
        sendImage: false,
        randomImage: false,
        imageLinks: [],
        imageLink: '',
      };

      await priorityReplyWorker(data);

      expect(twitterClient.v2.reply).toHaveBeenCalledWith('Priority reply', 'priority-tweet-123');
    });

    it('should log priority reply success', async () => {
      const data: IReplyBody = {
        tweetId: 'tweet-123',
        text: 'Test',
        sendImage: false,
        randomImage: false,
        imageLinks: [],
        imageLink: '',
      };

      await priorityReplyWorker(data);

      expect(logger.info).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'PRIORITY_REPLY_SUCCESS',
        })
      );
    });

    it('should decrement priority counter', async () => {
      const data: IReplyBody = {
        tweetId: 'tweet-123',
        text: 'Test',
        sendImage: false,
        randomImage: false,
        imageLinks: [],
        imageLink: '',
      };

      await priorityReplyWorker(data);

      expect(priorityCounter.decrementRemaining).toHaveBeenCalled();
    });

    it('should log remaining limit', async () => {
      (priorityCounter.getRemaining as jest.Mock).mockReturnValue(3);

      const data: IReplyBody = {
        tweetId: 'tweet-123',
        text: 'Test',
        sendImage: false,
        randomImage: false,
        imageLinks: [],
        imageLink: '',
      };

      await priorityReplyWorker(data);

      expect(logger.info).toHaveBeenCalledWith({
        message: 'Remaining Reply Rate Limit',
        remainingLimit: 3,
      });
    });
  });

  describe('Rate limiting', () => {
    it('should pause queue when limit reached', async () => {
      (priorityCounter.getRemaining as jest.Mock).mockReturnValue(0);

      const data: IReplyBody = {
        tweetId: 'tweet-123',
        text: 'Test',
        sendImage: false,
        randomImage: false,
        imageLinks: [],
        imageLink: '',
      };

      await priorityReplyWorker(data);

      expect(priorityreplyqueue.pause).toHaveBeenCalled();
    });

    it('should log pause message', async () => {
      (priorityCounter.getRemaining as jest.Mock).mockReturnValue(0);

      const data: IReplyBody = {
        tweetId: 'tweet-123',
        text: 'Test',
        sendImage: false,
        randomImage: false,
        imageLinks: [],
        imageLink: '',
      };

      await priorityReplyWorker(data);

      expect(logger.info).toHaveBeenCalledWith({
        message: 'Paused priority reply worker from processing more data because rate limit is reached',
      });
    });

    it('should not pause when limit above zero', async () => {
      (priorityCounter.getRemaining as jest.Mock).mockReturnValue(5);

      const data: IReplyBody = {
        tweetId: 'tweet-123',
        text: 'Test',
        sendImage: false,
        randomImage: false,
        imageLinks: [],
        imageLink: '',
      };

      await priorityReplyWorker(data);

      expect(priorityreplyqueue.pause).not.toHaveBeenCalled();
    });
  });

  describe('Error handling', () => {
    it('should handle Twitter API errors', async () => {
      (twitterClient.v2.reply as jest.Mock).mockRejectedValue(new Error('API Error'));
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      const data: IReplyBody = {
        tweetId: 'tweet-123',
        text: 'Test',
        sendImage: false,
        randomImage: false,
        imageLinks: [],
        imageLink: '',
      };

      await priorityReplyWorker(data);

      expect(priorityreplyqueue.pause).toHaveBeenCalled();
      expect(priorityreplyqueue.push).toHaveBeenCalledWith(data);
      
      consoleSpy.mockRestore();
    });
  });
});

