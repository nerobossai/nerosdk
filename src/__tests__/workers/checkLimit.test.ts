import { logger } from '../../logger';
import * as checkLimitModule from '../../workers/checkLimit';
import {
  counter,
  priorityCounter,
  tweetCounter,
  hotProfilesCounter,
  mentionsCounter,
  tokenCreationCounter,
  tokenDeployCounter,
  tokenSwapCounter,
  tokenLendingCounter,
  SOLStakingCounter,
  NFTCreationCounter,
  fetchTokenPriceCounter,
  tokenAirdropCounter,
  githubCounter,
} from '../../utils/counter';

import {
  replyqueue,
  priorityreplyqueue,
  twtqueue,
  hotprofilesqueue,
  mentionsqueue,
  tokencreationqueue,
  deploytokenqueue,
  tokenswapqueue,
  tokenlendqueue,
  solstakequeue,
  nftcreationqueue,
  fetchtokenpricequeue,
  tokenairdropqueue,
  githubcreationqueue,
} from '../../storage/queue';

// Mock logger
jest.mock('../../logger', () => ({
  logger: {
    info: jest.fn(),
  },
}));

// Mock all queues
jest.mock('../../storage/queue', () => ({
  replyqueue: { resume: jest.fn() },
  priorityreplyqueue: { resume: jest.fn() },
  twtqueue: { resume: jest.fn() },
  hotprofilesqueue: { resume: jest.fn() },
  mentionsqueue: { resume: jest.fn() },
  tokencreationqueue: { resume: jest.fn() },
  deploytokenqueue: { resume: jest.fn() },
  tokenswapqueue: { resume: jest.fn() },
  tokenlendqueue: { resume: jest.fn() },
  solstakequeue: { resume: jest.fn() },
  nftcreationqueue: { resume: jest.fn() },
  fetchtokenpricequeue: { resume: jest.fn() },
  tokenairdropqueue: { resume: jest.fn() },
  githubcreationqueue: { resume: jest.fn() },
}));

// Mock counters
jest.mock('../../utils/counter', () => ({
  counter: { resetRemaining: jest.fn() },
  priorityCounter: { resetRemaining: jest.fn() },
  tweetCounter: { resetRemaining: jest.fn() },
  hotProfilesCounter: { resetRemaining: jest.fn() },
  mentionsCounter: { resetRemaining: jest.fn() },
  tokenCreationCounter: { resetRemaining: jest.fn() },
  tokenDeployCounter: { resetRemaining: jest.fn() },
  tokenSwapCounter: { resetRemaining: jest.fn() },
  tokenLendingCounter: { resetRemaining: jest.fn() },
  SOLStakingCounter: { resetRemaining: jest.fn() },
  NFTCreationCounter: { resetRemaining: jest.fn() },
  fetchTokenPriceCounter: { resetRemaining: jest.fn() },
  tokenAirdropCounter: { resetRemaining: jest.fn() },
  githubCounter: { resetRemaining: jest.fn() },
}));

describe('Check Limit Workers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.clearAllTimers();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('resetLimitJob', () => {
    it('should log initial message', () => {
      checkLimitModule.resetLimitJob();
      
      expect(logger.info).toHaveBeenCalledWith({
        message: 'in reset limit job function',
      });
    });

    it('should reset counter after timeout', () => {
      checkLimitModule.resetLimitJob();
      
      jest.advanceTimersByTime(120000); // RESET_LIMIT_TIME_IN_MS
      
      expect(counter.resetRemaining).toHaveBeenCalled();
    });

    it('should resume queue after timeout', () => {
      checkLimitModule.resetLimitJob();
      
      jest.advanceTimersByTime(120000);
      
      expect(replyqueue.resume).toHaveBeenCalled();
    });

    it('should log reset message', () => {
      checkLimitModule.resetLimitJob();
      
      jest.advanceTimersByTime(120000);
      
      expect(logger.info).toHaveBeenCalledWith({
        message: 'resetting reply limit',
      });
    });
  });

  describe('resetTweetLimitJob', () => {
    it('should log initial message', () => {
      checkLimitModule.resetTweetLimitJob();
      
      expect(logger.info).toHaveBeenCalledWith({
        message: 'in reset tweet limit job function',
      });
    });

    it('should reset tweet counter after timeout', () => {
      checkLimitModule.resetTweetLimitJob();
      
      jest.advanceTimersByTime(900000); // TWT_RESET_LIMIT_TIME_IN_MS
      
      expect(tweetCounter.resetRemaining).toHaveBeenCalled();
    });

    it('should resume tweet queue after timeout', () => {
      checkLimitModule.resetTweetLimitJob();
      
      jest.advanceTimersByTime(900000);
      
      expect(twtqueue.resume).toHaveBeenCalled();
    });
  });

  describe('resetHotProfilesLimitJob', () => {
    it('should log initial message', () => {
      checkLimitModule.resetHotProfilesLimitJob();
      
      expect(logger.info).toHaveBeenCalledWith({
        message: 'in reset hot profiles limit job function',
      });
    });

    it('should reset hot profiles counter after timeout', () => {
      checkLimitModule.resetHotProfilesLimitJob();
      
      jest.advanceTimersByTime(150000); // HOT_PROFILE_RESET_LIMIT_TIME_IN_MS
      
      expect(hotProfilesCounter.resetRemaining).toHaveBeenCalled();
    });

    it('should resume hot profiles queue', () => {
      checkLimitModule.resetHotProfilesLimitJob();
      
      jest.advanceTimersByTime(150000);
      
      expect(hotprofilesqueue.resume).toHaveBeenCalled();
    });
  });

  describe('resetMentionsLimitJob', () => {
    it('should reset mentions counter', () => {
      checkLimitModule.resetMentionsLimitJob();
      
      jest.advanceTimersByTime(120000); // MENTIONS_RESET_LIMIT_TIME_IN_MS
      
      expect(mentionsCounter.resetRemaining).toHaveBeenCalled();
    });

    it('should resume mentions queue', () => {
      checkLimitModule.resetMentionsLimitJob();
      
      jest.advanceTimersByTime(120000);
      
      expect(mentionsqueue.resume).toHaveBeenCalled();
    });
  });

  describe('resetTokenCreationLimitJob', () => {
    it('should reset token creation counter', () => {
      checkLimitModule.resetTokenCreationLimitJob();
      
      jest.advanceTimersByTime(120000);
      
      expect(tokenCreationCounter.resetRemaining).toHaveBeenCalled();
    });

    it('should resume token creation queue', () => {
      checkLimitModule.resetTokenCreationLimitJob();
      
      jest.advanceTimersByTime(120000);
      
      expect(tokencreationqueue.resume).toHaveBeenCalled();
    });
  });

  describe('resetPriorityReplyLimitJob', () => {
    it('should reset priority counter', () => {
      checkLimitModule.resetPriorityReplyLimitJob();
      
      jest.advanceTimersByTime(60000); // PRIORITY_RESET_LIMIT_TIME_IN_MS
      
      expect(priorityCounter.resetRemaining).toHaveBeenCalled();
    });

    it('should resume priority reply queue', () => {
      checkLimitModule.resetPriorityReplyLimitJob();
      
      jest.advanceTimersByTime(60000);
      
      expect(priorityreplyqueue.resume).toHaveBeenCalled();
    });
  });

  describe('resetGithubLimitJob', () => {
    it('should reset github counter', () => {
      checkLimitModule.resetGithubLimitJob();
      
      jest.advanceTimersByTime(120000);
      
      expect(githubCounter.resetRemaining).toHaveBeenCalled();
    });

    it('should resume github queue', () => {
      checkLimitModule.resetGithubLimitJob();
      
      jest.advanceTimersByTime(120000);
      
      expect(githubcreationqueue.resume).toHaveBeenCalled();
    });
  });

  describe('resetTokenDeployLimitJob', () => {
    it('should reset token deploy counter', () => {
      checkLimitModule.resetTokenDeployLimitJob();
      
      jest.advanceTimersByTime(120000);
      
      expect(tokenDeployCounter.resetRemaining).toHaveBeenCalled();
    });

    it('should resume token deploy queue', () => {
      checkLimitModule.resetTokenDeployLimitJob();
      
      jest.advanceTimersByTime(120000);
      
      expect(deploytokenqueue.resume).toHaveBeenCalled();
    });
  });

  describe('resetSwapLimitJob', () => {
    it('should reset token swap counter', () => {
      checkLimitModule.resetSwapLimitJob();
      
      jest.advanceTimersByTime(120000);
      
      expect(tokenSwapCounter.resetRemaining).toHaveBeenCalled();
    });

    it('should resume token swap queue', () => {
      checkLimitModule.resetSwapLimitJob();
      
      jest.advanceTimersByTime(120000);
      
      expect(tokenswapqueue.resume).toHaveBeenCalled();
    });
  });

  describe('resetLendingLimitJob', () => {
    it('should reset token lending counter', () => {
      checkLimitModule.resetLendingLimitJob();
      
      jest.advanceTimersByTime(120000);
      
      expect(tokenLendingCounter.resetRemaining).toHaveBeenCalled();
    });

    it('should resume token lending queue', () => {
      checkLimitModule.resetLendingLimitJob();
      
      jest.advanceTimersByTime(120000);
      
      expect(tokenlendqueue.resume).toHaveBeenCalled();
    });
  });

  describe('resetSolStakingLimitJob', () => {
    it('should reset SOL staking counter', () => {
      checkLimitModule.resetSolStakingLimitJob();
      
      jest.advanceTimersByTime(120000);
      
      expect(SOLStakingCounter.resetRemaining).toHaveBeenCalled();
    });

    it('should resume SOL staking queue', () => {
      checkLimitModule.resetSolStakingLimitJob();
      
      jest.advanceTimersByTime(120000);
      
      expect(solstakequeue.resume).toHaveBeenCalled();
    });
  });

  describe('resetNFTCreationLimitJob', () => {
    it('should reset NFT creation counter', () => {
      checkLimitModule.resetNFTCreationLimitJob();
      
      jest.advanceTimersByTime(120000);
      
      expect(NFTCreationCounter.resetRemaining).toHaveBeenCalled();
    });

    it('should resume NFT creation queue', () => {
      checkLimitModule.resetNFTCreationLimitJob();
      
      jest.advanceTimersByTime(120000);
      
      expect(nftcreationqueue.resume).toHaveBeenCalled();
    });
  });

  describe('resetTokenPriceFetchLimitJob', () => {
    it('should reset token price fetch counter', () => {
      checkLimitModule.resetTokenPriceFetchLimitJob();
      
      jest.advanceTimersByTime(120000);
      
      expect(fetchTokenPriceCounter.resetRemaining).toHaveBeenCalled();
    });

    it('should resume token price fetch queue', () => {
      checkLimitModule.resetTokenPriceFetchLimitJob();
      
      jest.advanceTimersByTime(120000);
      
      expect(fetchtokenpricequeue.resume).toHaveBeenCalled();
    });
  });

  describe('resetTokenAirdropLimitJob', () => {
    it('should reset token airdrop counter', () => {
      checkLimitModule.resetTokenAirdropLimitJob();
      
      jest.advanceTimersByTime(120000);
      
      expect(tokenAirdropCounter.resetRemaining).toHaveBeenCalled();
    });

    it('should resume token airdrop queue', () => {
      checkLimitModule.resetTokenAirdropLimitJob();
      
      jest.advanceTimersByTime(120000);
      
      expect(tokenairdropqueue.resume).toHaveBeenCalled();
    });

    it('should log correct message', () => {
      checkLimitModule.resetTokenAirdropLimitJob();
      
      jest.advanceTimersByTime(120000);
      
      expect(logger.info).toHaveBeenCalledWith({
        message: 'resetting token airdrop fetch limit',
      });
    });
  });

  describe('All reset jobs timing', () => {
    it('should not reset before timeout', () => {
      checkLimitModule.resetLimitJob();
      
      jest.advanceTimersByTime(119999); // Just before timeout
      
      expect(counter.resetRemaining).not.toHaveBeenCalled();
    });

    it('should reset exactly at timeout', () => {
      checkLimitModule.resetLimitJob();
      
      jest.advanceTimersByTime(120000); // Exactly at timeout
      
      expect(counter.resetRemaining).toHaveBeenCalled();
    });
  });

  describe('Logging behavior', () => {
    it('should log two messages per cycle for resetLimitJob', () => {
      checkLimitModule.resetLimitJob();
      
      expect(logger.info).toHaveBeenCalledTimes(1); // Initial log
      
      jest.advanceTimersByTime(120000);
      
      expect(logger.info).toHaveBeenCalledTimes(3); // Initial + reset message + recursive call initial
    });

    it('should log descriptive messages for each job type', () => {
      const jobs = [
        { func: checkLimitModule.resetLimitJob, msg: 'in reset limit job function' },
        { func: checkLimitModule.resetTweetLimitJob, msg: 'in reset tweet limit job function' },
        { func: checkLimitModule.resetHotProfilesLimitJob, msg: 'in reset hot profiles limit job function' },
        { func: checkLimitModule.resetMentionsLimitJob, msg: 'in reset mentions limit job function' },
        { func: checkLimitModule.resetTokenCreationLimitJob, msg: 'in reset token creation limit job function' },
        { func: checkLimitModule.resetPriorityReplyLimitJob, msg: 'in priority reply reset limit job function' },
        { func: checkLimitModule.resetGithubLimitJob, msg: 'in github reset limit job function' },
      ];

      jobs.forEach(({ func, msg }) => {
        jest.clearAllMocks();
        func();
        expect(logger.info).toHaveBeenCalledWith({ message: msg });
      });
    });
  });

  describe('Queue resume behavior', () => {
    it('should resume all queues on their respective timeouts', () => {
      // Start all jobs
      checkLimitModule.resetLimitJob(); // 120s
      checkLimitModule.resetTweetLimitJob(); // 900s
      checkLimitModule.resetHotProfilesLimitJob(); // 150s
      checkLimitModule.resetMentionsLimitJob(); // 120s
      checkLimitModule.resetTokenCreationLimitJob(); // 120s
      checkLimitModule.resetPriorityReplyLimitJob(); // 60s
      checkLimitModule.resetGithubLimitJob(); // 120s
      checkLimitModule.resetTokenDeployLimitJob(); // 120s
      checkLimitModule.resetSwapLimitJob(); // 120s
      checkLimitModule.resetLendingLimitJob(); // 120s
      checkLimitModule.resetSolStakingLimitJob(); // 120s
      checkLimitModule.resetNFTCreationLimitJob(); // 120s
      checkLimitModule.resetTokenPriceFetchLimitJob(); // 120s
      checkLimitModule.resetTokenAirdropLimitJob(); // 120s

      // Fast forward to first timeout (60s for priority)
      jest.advanceTimersByTime(60000);
      expect(priorityreplyqueue.resume).toHaveBeenCalled();

      // Fast forward to 120s
      jest.advanceTimersByTime(60000);
      expect(replyqueue.resume).toHaveBeenCalled();
      expect(mentionsqueue.resume).toHaveBeenCalled();
      expect(tokencreationqueue.resume).toHaveBeenCalled();
    });
  });

  describe('Counter reset behavior', () => {
    it('should reset all counters properly', () => {
      const jobs = [
        { func: checkLimitModule.resetLimitJob, counter: counter, time: 120000 },
        { func: checkLimitModule.resetTweetLimitJob, counter: tweetCounter, time: 900000 },
        { func: checkLimitModule.resetHotProfilesLimitJob, counter: hotProfilesCounter, time: 150000 },
        { func: checkLimitModule.resetMentionsLimitJob, counter: mentionsCounter, time: 120000 },
        { func: checkLimitModule.resetTokenCreationLimitJob, counter: tokenCreationCounter, time: 120000 },
        { func: checkLimitModule.resetPriorityReplyLimitJob, counter: priorityCounter, time: 60000 },
        { func: checkLimitModule.resetGithubLimitJob, counter: githubCounter, time: 120000 },
        { func: checkLimitModule.resetTokenDeployLimitJob, counter: tokenDeployCounter, time: 120000 },
        { func: checkLimitModule.resetSwapLimitJob, counter: tokenSwapCounter, time: 120000 },
        { func: checkLimitModule.resetLendingLimitJob, counter: tokenLendingCounter, time: 120000 },
        { func: checkLimitModule.resetSolStakingLimitJob, counter: SOLStakingCounter, time: 120000 },
        { func: checkLimitModule.resetNFTCreationLimitJob, counter: NFTCreationCounter, time: 120000 },
        { func: checkLimitModule.resetTokenPriceFetchLimitJob, counter: fetchTokenPriceCounter, time: 120000 },
        { func: checkLimitModule.resetTokenAirdropLimitJob, counter: tokenAirdropCounter, time: 120000 },
      ];

      jobs.forEach(({ func, counter, time }) => {
        jest.clearAllMocks();
        func();
        jest.advanceTimersByTime(time);
        expect(counter.resetRemaining).toHaveBeenCalled();
      });
    });
  });
});

