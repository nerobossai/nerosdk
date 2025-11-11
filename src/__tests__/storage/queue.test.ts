import {
  replyqueue,
  priorityreplyqueue,
  twtqueue,
  hotprofilesqueue,
  mentionsqueue,
  tokencreationqueue,
  deploytokenqueue,
  nftcreationqueue,
  tokenswapqueue,
  tokenlendqueue,
  solstakequeue,
  fetchtokenpricequeue,
  tokenairdropqueue,
  githubcreationqueue,
} from '../../storage/queue';

// Mock all workers
jest.mock('../../workers/replyWorker', () => ({
  replyWorker: jest.fn(),
}));

jest.mock('../../workers/tweetWorker', () => ({
  tweetWorker: jest.fn(),
}));

jest.mock('../../workers/hotProfilesWorker', () => ({
  hotProfilesWorker: jest.fn(),
}));

jest.mock('../../workers/mentionsWorker', () => ({
  mentionsWorker: jest.fn(),
}));

jest.mock('../../workers/tokenCreationWorker', () => ({
  tokenCreationWorker: jest.fn(),
}));

jest.mock('../../workers/priorityReplyWorker', () => ({
  priorityReplyWorker: jest.fn(),
}));

jest.mock('../../workers/nftCreationWorker', () => ({
  NFTCreationWorker: jest.fn(),
}));

jest.mock('../../workers/swapTokenWorker', () => ({
  tokenSwapWorker: jest.fn(),
}));

jest.mock('../../workers/solStakeWorker', () => ({
  SOLStakingWorker: jest.fn(),
}));

jest.mock('../../workers/fetchTokenPrice', () => ({
  fetchTokenPriceWorker: jest.fn(),
}));

jest.mock('../../workers/tokenAirdropWorker', () => ({
  tokenAirdropWorker: jest.fn(),
}));

jest.mock('../../workers/tokenLendWorker', () => ({
  tokenLendingWorker: jest.fn(),
}));

jest.mock('../../workers/deployToken', () => ({
  TokenDeployWorker: jest.fn(),
}));

jest.mock('../../workers/githubWorker', () => ({
  githubWorker: jest.fn(),
}));

describe('Queue Module', () => {
  describe('Queue instances', () => {
    it('should export replyqueue', () => {
      expect(replyqueue).toBeDefined();
    });

    it('should export priorityreplyqueue', () => {
      expect(priorityreplyqueue).toBeDefined();
    });

    it('should export twtqueue', () => {
      expect(twtqueue).toBeDefined();
    });

    it('should export hotprofilesqueue', () => {
      expect(hotprofilesqueue).toBeDefined();
    });

    it('should export mentionsqueue', () => {
      expect(mentionsqueue).toBeDefined();
    });

    it('should export tokencreationqueue', () => {
      expect(tokencreationqueue).toBeDefined();
    });

    it('should export deploytokenqueue', () => {
      expect(deploytokenqueue).toBeDefined();
    });

    it('should export nftcreationqueue', () => {
      expect(nftcreationqueue).toBeDefined();
    });

    it('should export tokenswapqueue', () => {
      expect(tokenswapqueue).toBeDefined();
    });

    it('should export tokenlendqueue', () => {
      expect(tokenlendqueue).toBeDefined();
    });

    it('should export solstakequeue', () => {
      expect(solstakequeue).toBeDefined();
    });

    it('should export fetchtokenpricequeue', () => {
      expect(fetchtokenpricequeue).toBeDefined();
    });

    it('should export tokenairdropqueue', () => {
      expect(tokenairdropqueue).toBeDefined();
    });

    it('should export githubcreationqueue', () => {
      expect(githubcreationqueue).toBeDefined();
    });
  });

  describe('Queue methods', () => {
    it('replyqueue should have push method', () => {
      expect(replyqueue.push).toBeDefined();
      expect(typeof replyqueue.push).toBe('function');
    });

    it('replyqueue should have pause method', () => {
      expect(replyqueue.pause).toBeDefined();
      expect(typeof replyqueue.pause).toBe('function');
    });

    it('replyqueue should have resume method', () => {
      expect(replyqueue.resume).toBeDefined();
      expect(typeof replyqueue.resume).toBe('function');
    });

    it('twtqueue should have push method', () => {
      expect(twtqueue.push).toBeDefined();
      expect(typeof twtqueue.push).toBe('function');
    });

    it('mentionsqueue should have push method', () => {
      expect(mentionsqueue.push).toBeDefined();
      expect(typeof mentionsqueue.push).toBe('function');
    });
  });

  describe('Queue functionality', () => {
    it('should allow pausing and resuming queues', () => {
      expect(() => {
        replyqueue.pause();
        replyqueue.resume();
      }).not.toThrow();
    });

    it('should have different queues for different purposes', () => {
      expect(replyqueue).not.toBe(twtqueue);
      expect(priorityreplyqueue).not.toBe(replyqueue);
      expect(mentionsqueue).not.toBe(hotprofilesqueue);
    });

    it('all queues should be unique instances', () => {
      const queues = [
        replyqueue,
        priorityreplyqueue,
        twtqueue,
        hotprofilesqueue,
        mentionsqueue,
        tokencreationqueue,
        deploytokenqueue,
        nftcreationqueue,
        tokenswapqueue,
        tokenlendqueue,
        solstakequeue,
        fetchtokenpricequeue,
        tokenairdropqueue,
        githubcreationqueue,
      ];

      const uniqueQueues = new Set(queues);
      expect(uniqueQueues.size).toBe(queues.length);
    });
  });
});

