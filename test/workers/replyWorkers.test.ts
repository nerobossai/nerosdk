const loggerInfo = jest.fn();
const loggerError = jest.fn();
const replyQueuePause = jest.fn();
const replyQueuePush = jest.fn();
const priorityQueuePause = jest.fn();
const priorityQueuePush = jest.fn();
const counterDecrement = jest.fn();
const priorityCounterDecrement = jest.fn();
const uploadMedia = jest.fn();
const reply = jest.fn();
const getImageFromUrl = jest.fn();
const getRandomFromArray = jest.fn();

jest.mock("../../src/logger", () => ({
  logger: {
    error: loggerError,
    info: loggerInfo,
  },
}));

jest.mock("../../src/storage/queue", () => ({
  replyqueue: {
    pause: replyQueuePause,
    push: replyQueuePush,
  },
  priorityreplyqueue: {
    pause: priorityQueuePause,
    push: priorityQueuePush,
  },
}));

jest.mock("../../src/utils/counter", () => ({
  counter: {
    decrementRemaining: counterDecrement,
    getRemaining: jest.fn(() => 1),
  },
  priorityCounter: {
    decrementRemaining: priorityCounterDecrement,
    getRemaining: jest.fn(() => 1),
  },
}));

jest.mock("../../src/utils/twitter", () => ({
  twitterClient: {
    v1: {
      uploadMedia,
    },
    v2: {
      reply,
    },
  },
}));

jest.mock("../../src/utils", () => ({
  getImageFromUrl,
  getRandomFromArray,
}));

const baseReply = {
  tweetId: "tweet_1",
  text: "hello",
  sendImage: false,
  randomImage: false,
  imageLinks: [],
  imageLink: "",
};

describe("reply workers", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    reply.mockResolvedValue({ data: { id: "reply" } });
    uploadMedia.mockResolvedValue("media_1");
    getImageFromUrl.mockResolvedValue({
      data: Buffer.from("image"),
      headers: { "content-type": "image/png" },
    });
    getRandomFromArray.mockReturnValue("https://example.com/random.png");
  });

  it("posts standard replies and decrements rate limits", async () => {
    const { replyWorker } = await import("../../src/workers/replyWorker");

    await replyWorker(baseReply);

    expect(reply).toHaveBeenCalledWith("hello", "tweet_1");
    expect(counterDecrement).toHaveBeenCalledTimes(1);
    expect(replyQueuePause).not.toHaveBeenCalled();
  });

  it("uploads selected media before replying", async () => {
    const { replyWorker } = await import("../../src/workers/replyWorker");

    await replyWorker({
      ...baseReply,
      sendImage: true,
      randomImage: true,
      imageLinks: ["https://example.com/random.png"],
    });

    expect(getRandomFromArray).toHaveBeenCalledWith(["https://example.com/random.png"]);
    expect(getImageFromUrl).toHaveBeenCalledWith("https://example.com/random.png");
    expect(uploadMedia).toHaveBeenCalledWith(Buffer.from("image"), {
      mimeType: "image/png",
    });
    expect(reply).toHaveBeenCalledWith("hello", "tweet_1");
  });

  it("requeues standard replies when Twitter fails", async () => {
    const { replyWorker } = await import("../../src/workers/replyWorker");
    reply.mockRejectedValueOnce(new Error("twitter down"));

    await replyWorker(baseReply);

    expect(replyQueuePause).toHaveBeenCalledTimes(1);
    expect(replyQueuePush).toHaveBeenCalledWith(baseReply);
  });

  it("posts priority replies and requeues failures on the priority queue", async () => {
    const { priorityReplyWorker } = await import("../../src/workers/priorityReplyWorker");

    await priorityReplyWorker(baseReply);
    expect(reply).toHaveBeenCalledWith("hello", "tweet_1");
    expect(priorityCounterDecrement).toHaveBeenCalledTimes(1);

    reply.mockRejectedValueOnce(new Error("twitter down"));
    await priorityReplyWorker(baseReply);

    expect(priorityQueuePause).toHaveBeenCalledTimes(1);
    expect(priorityQueuePush).toHaveBeenCalledWith(baseReply);
  });
});
