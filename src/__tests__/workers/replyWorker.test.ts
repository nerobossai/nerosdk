import { replyWorker } from '../../workers/replyWorker';
import { logger } from '../../logger';
import { replyqueue } from '../../storage/queue';
import { counter } from '../../utils/counter';
import { twitterClient } from '../../utils/twitter';
import { getImageFromUrl, getRandomFromArray } from '../../utils';
import { IReplyBody } from '../../utils/interfaces';

// Mock all dependencies
jest.mock('../../logger', () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
  },
}));

jest.mock('../../storage/queue', () => ({
  replyqueue: {
    pause: jest.fn(),
    push: jest.fn(),
  },
}));

jest.mock('../../utils/counter', () => ({
  counter: {
    decrementRemaining: jest.fn(),
    getRemaining: jest.fn(() => 5),
  },
}));

jest.mock('../../utils/twitter', () => ({
  twitterClient: {
    v1: {
      uploadMedia: jest.fn().mockResolvedValue('mock-media-id-123'),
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

describe('replyWorker', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Basic reply functionality', () => {
    it('should process reply without image', async () => {
      const data: IReplyBody = {
        tweetId: 'tweet-123',
        text: 'Test reply',
        sendImage: false,
        randomImage: false,
        imageLinks: [],
        imageLink: '',
      };

      await replyWorker(data);

      expect(twitterClient.v2.reply).toHaveBeenCalledWith('Test reply', 'tweet-123');
      expect(logger.info).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'REPLY_SUCCESS',
        })
      );
    });

    it('should decrement counter', async () => {
      const data: IReplyBody = {
        tweetId: 'tweet-123',
        text: 'Test reply',
        sendImage: false,
        randomImage: false,
        imageLinks: [],
        imageLink: '',
      };

      await replyWorker(data);

      expect(counter.decrementRemaining).toHaveBeenCalled();
      expect(counter.getRemaining).toHaveBeenCalled();
    });

    it('should log data received', async () => {
      const data: IReplyBody = {
        tweetId: 'tweet-123',
        text: 'Test reply',
        sendImage: false,
        randomImage: false,
        imageLinks: [],
        imageLink: '',
      };

      await replyWorker(data);

      expect(logger.info).toHaveBeenCalledWith({
        message: 'data in queue worker',
        data,
      });
    });

    it('should log remaining limit', async () => {
      (counter.getRemaining as jest.Mock).mockReturnValue(3);

      const data: IReplyBody = {
        tweetId: 'tweet-123',
        text: 'Test reply',
        sendImage: false,
        randomImage: false,
        imageLinks: [],
        imageLink: '',
      };

      await replyWorker(data);

      expect(logger.info).toHaveBeenCalledWith({
        message: 'Remaining Reply Rate Limit',
        remainingLimit: 3,
      });
    });
  });

  describe('Rate limiting', () => {
    it('should pause queue when limit reached', async () => {
      (counter.getRemaining as jest.Mock).mockReturnValue(0);

      const data: IReplyBody = {
        tweetId: 'tweet-123',
        text: 'Test reply',
        sendImage: false,
        randomImage: false,
        imageLinks: [],
        imageLink: '',
      };

      await replyWorker(data);

      expect(replyqueue.pause).toHaveBeenCalled();
      expect(logger.info).toHaveBeenCalledWith({
        message: 'Paused reply worker from processing more data because rate limit is reached',
      });
    });

    it('should not pause queue when limit not reached', async () => {
      (counter.getRemaining as jest.Mock).mockReturnValue(5);

      const data: IReplyBody = {
        tweetId: 'tweet-123',
        text: 'Test reply',
        sendImage: false,
        randomImage: false,
        imageLinks: [],
        imageLink: '',
      };

      await replyWorker(data);

      expect(replyqueue.pause).not.toHaveBeenCalled();
    });

    it('should pause queue when limit is negative', async () => {
      (counter.getRemaining as jest.Mock).mockReturnValue(-1);

      const data: IReplyBody = {
        tweetId: 'tweet-123',
        text: 'Test reply',
        sendImage: false,
        randomImage: false,
        imageLinks: [],
        imageLink: '',
      };

      await replyWorker(data);

      expect(replyqueue.pause).toHaveBeenCalled();
    });
  });

  describe('Image handling', () => {
    it('should upload image when sendImage is true', async () => {
      const mockImage = {
        data: Buffer.from('mock-image'),
        headers: { 'content-type': 'image/jpeg' },
      };
      (getImageFromUrl as jest.Mock).mockResolvedValue(mockImage);

      const data: IReplyBody = {
        tweetId: 'tweet-123',
        text: 'Test reply with image',
        sendImage: true,
        randomImage: false,
        imageLinks: [],
        imageLink: 'https://example.com/image.jpg',
      };

      await replyWorker(data);

      expect(getImageFromUrl).toHaveBeenCalledWith('https://example.com/image.jpg');
      expect(twitterClient.v1.uploadMedia).toHaveBeenCalled();
    });

    it('should select random image when randomImage is true', async () => {
      const mockImage = {
        data: Buffer.from('mock-image'),
        headers: { 'content-type': 'image/jpeg' },
      };
      (getImageFromUrl as jest.Mock).mockResolvedValue(mockImage);
      (getRandomFromArray as jest.Mock).mockReturnValue('https://random.com/image.jpg');

      const data: IReplyBody = {
        tweetId: 'tweet-123',
        text: 'Test reply',
        sendImage: true,
        randomImage: true,
        imageLinks: ['https://img1.com', 'https://img2.com'],
        imageLink: '',
      };

      await replyWorker(data);

      expect(getRandomFromArray).toHaveBeenCalledWith(['https://img1.com', 'https://img2.com']);
      expect(getImageFromUrl).toHaveBeenCalledWith('https://random.com/image.jpg');
    });

    it('should handle image upload errors gracefully', async () => {
      (getImageFromUrl as jest.Mock).mockRejectedValue(new Error('Image fetch failed'));

      const data: IReplyBody = {
        tweetId: 'tweet-123',
        text: 'Test reply',
        sendImage: true,
        randomImage: false,
        imageLinks: [],
        imageLink: 'https://example.com/broken.jpg',
      };

      await replyWorker(data);

      expect(logger.error).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'TWITTER_MEDIA_UPLOAD_ERROR',
        })
      );
    });

    it('should log media IDs when uploaded', async () => {
      const mockImage = {
        data: Buffer.from('mock-image'),
        headers: { 'content-type': 'image/png' },
      };
      (getImageFromUrl as jest.Mock).mockResolvedValue(mockImage);
      (twitterClient.v1.uploadMedia as jest.Mock).mockResolvedValue('media-id-789');

      const data: IReplyBody = {
        tweetId: 'tweet-123',
        text: 'Test reply',
        sendImage: true,
        randomImage: false,
        imageLinks: [],
        imageLink: 'https://example.com/image.jpg',
      };

      await replyWorker(data);

      expect(logger.info).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Uploading media to reply',
          type: 'TWITTER_MEDIA_IDS',
        })
      );
    });
  });

  describe('Error handling', () => {
    it('should handle Twitter API errors', async () => {
      (twitterClient.v2.reply as jest.Mock).mockRejectedValue(new Error('Twitter API Error'));
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      const data: IReplyBody = {
        tweetId: 'tweet-123',
        text: 'Test reply',
        sendImage: false,
        randomImage: false,
        imageLinks: [],
        imageLink: '',
      };

      await replyWorker(data);

      expect(consoleSpy).toHaveBeenCalledWith('reply error', expect.any(Error));
      expect(replyqueue.pause).toHaveBeenCalled();
      expect(replyqueue.push).toHaveBeenCalledWith(data);
      
      consoleSpy.mockRestore();
    });

    it('should re-queue failed tweet', async () => {
      (twitterClient.v2.reply as jest.Mock).mockRejectedValue(new Error('API Error'));
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      const data: IReplyBody = {
        tweetId: 'tweet-456',
        text: 'Failed reply',
        sendImage: false,
        randomImage: false,
        imageLinks: [],
        imageLink: '',
      };

      await replyWorker(data);

      expect(replyqueue.push).toHaveBeenCalledWith(data);
      
      consoleSpy.mockRestore();
    });
  });
});

