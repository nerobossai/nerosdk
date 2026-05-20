const loggerInfo = jest.fn();

const queueMocks = {
  replyqueue: { resume: jest.fn() },
  hotprofilesqueue: { resume: jest.fn() },
  twtqueue: { resume: jest.fn() },
  mentionsqueue: { resume: jest.fn() },
  tokencreationqueue: { resume: jest.fn() },
  priorityreplyqueue: { resume: jest.fn() },
  githubcreationqueue: { resume: jest.fn() },
  deploytokenqueue: { resume: jest.fn() },
  tokenswapqueue: { resume: jest.fn() },
  tokenlendqueue: { resume: jest.fn() },
  solstakequeue: { resume: jest.fn() },
  nftcreationqueue: { resume: jest.fn() },
  fetchtokenpricequeue: { resume: jest.fn() },
  tokenairdropqueue: { resume: jest.fn() },
};

const counterMocks = {
  counter: { resetRemaining: jest.fn() },
  tweetCounter: { resetRemaining: jest.fn() },
  hotProfilesCounter: { resetRemaining: jest.fn() },
  mentionsCounter: { resetRemaining: jest.fn() },
  tokenCreationCounter: { resetRemaining: jest.fn() },
  priorityCounter: { resetRemaining: jest.fn() },
  githubCounter: { resetRemaining: jest.fn() },
  tokenDeployCounter: { resetRemaining: jest.fn() },
  tokenSwapCounter: { resetRemaining: jest.fn() },
  tokenLendingCounter: { resetRemaining: jest.fn() },
  SOLStakingCounter: { resetRemaining: jest.fn() },
  NFTCreationCounter: { resetRemaining: jest.fn() },
  fetchTokenPriceCounter: { resetRemaining: jest.fn() },
  tokenAirdropCounter: { resetRemaining: jest.fn() },
};

jest.mock("../../src/logger", () => ({
  logger: {
    info: loggerInfo,
  },
}));

jest.mock("../../src/storage/queue", () => queueMocks);

jest.mock("../../src/utils/counter", () => counterMocks);

jest.mock("../../src/utils/constants", () => ({
  HOT_PROFILE_RESET_LIMIT_TIME_IN_MS: 25,
  MENTIONS_RESET_LIMIT_TIME_IN_MS: 25,
  MENTIONS_TOKEN_CREATION_RESET_LIMIT_TIME_IN_MS: 25,
  PRIORITY_RESET_LIMIT_TIME_IN_MS: 25,
  RESET_LIMIT_TIME_IN_MS: 25,
  TWT_RESET_LIMIT_TIME_IN_MS: 25,
}));

describe("rate limit reset jobs", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    jest.resetModules();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  const cases: Array<[string, keyof typeof counterMocks, keyof typeof queueMocks]> = [
    ["resetLimitJob", "counter", "replyqueue"],
    ["resetTweetLimitJob", "tweetCounter", "twtqueue"],
    ["resetHotProfilesLimitJob", "hotProfilesCounter", "hotprofilesqueue"],
    ["resetMentionsLimitJob", "mentionsCounter", "mentionsqueue"],
    ["resetTokenCreationLimitJob", "tokenCreationCounter", "tokencreationqueue"],
    ["resetPriorityReplyLimitJob", "priorityCounter", "priorityreplyqueue"],
    ["resetGithubLimitJob", "githubCounter", "githubcreationqueue"],
    ["resetTokenDeployLimitJob", "tokenDeployCounter", "deploytokenqueue"],
    ["resetSwapLimitJob", "tokenSwapCounter", "tokenswapqueue"],
    ["resetLendingLimitJob", "tokenLendingCounter", "tokenlendqueue"],
    ["resetSolStakingLimitJob", "SOLStakingCounter", "solstakequeue"],
    ["resetNFTCreationLimitJob", "NFTCreationCounter", "nftcreationqueue"],
    ["resetTokenPriceFetchLimitJob", "fetchTokenPriceCounter", "fetchtokenpricequeue"],
    ["resetTokenAirdropLimitJob", "tokenAirdropCounter", "tokenairdropqueue"],
  ];

  it.each(cases)("%s resets its counter and resumes its queue", (functionName, counterKey, queueKey) => {
    const jobs = require("../../src/workers/checkLimit");

    jobs[functionName]();
    expect(loggerInfo).toHaveBeenCalledWith(expect.objectContaining({
      message: expect.stringContaining("function"),
    }));

    jest.advanceTimersByTime(25);

    expect(counterMocks[counterKey].resetRemaining).toHaveBeenCalledTimes(1);
    expect(queueMocks[queueKey].resume).toHaveBeenCalledTimes(1);
  });
});
