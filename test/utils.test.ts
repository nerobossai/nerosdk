import axios from "axios";
import { Blob } from "formdata-node";
import {
  createTokenMetadata,
  generateRandomId,
  getCacheKey,
  getImageFromUrl,
  getRandomFromArray,
  getRandomItem,
  getStringHash,
  isOlderThanXHours,
  launchToken,
  LaunchTokenType,
} from "../src/utils";
import { Counter, counter, mentionsCounter, tweetCounter } from "../src/utils/counter";
import { BadRequestError, InvalidAddressError } from "../src/utils/errors";
import { MENTIONS_WINDOW, REPLY_WINDOW, TWEET_WINDOW } from "../src/utils/constants";

jest.mock("axios", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
  },
}));

jest.mock("../src/logger", () => ({
  logger: {
    error: jest.fn(),
    info: jest.fn(),
  },
}));

const mockedAxios = axios as jest.Mocked<typeof axios>;

describe("Counter", () => {
  it("tracks remaining usage and resets to the original limit", () => {
    const testCounter = new Counter(2);

    expect(testCounter.getRemaining()).toBe(2);
    testCounter.decrementRemaining();
    expect(testCounter.getRemaining()).toBe(1);
    testCounter.resetRemaining();
    expect(testCounter.getRemaining()).toBe(2);
  });

  it("initializes exported counters with their configured windows", () => {
    expect(counter.getRemaining()).toBe(REPLY_WINDOW);
    expect(tweetCounter.getRemaining()).toBe(TWEET_WINDOW);
    expect(mentionsCounter.getRemaining()).toBe(MENTIONS_WINDOW);
  });
});

describe("custom errors", () => {
  it("normalizes invalid address metadata", () => {
    const error = new InvalidAddressError("ignored");

    expect(error.message).toBe("address is invalid");
    expect(error.type).toBe("INVALID_ADDRESS_ERROR");
    expect(error.statusCode).toBe(400);
  });

  it("normalizes bad request metadata", () => {
    const error = new BadRequestError("ignored");

    expect(error.message).toBe("bad request");
    expect(error.type).toBe("BAD_REQUEST_ERROR");
    expect(error.statusCode).toBe(400);
  });
});

describe("utility helpers", () => {
  afterEach(() => {
    jest.restoreAllMocks();
    jest.clearAllMocks();
    delete process.env.NEROCITY_API_KEY;
  });

  it("fetches image buffers and returns undefined on errors", async () => {
    mockedAxios.get.mockResolvedValueOnce({
      data: Buffer.from("image"),
      headers: { "content-type": "image/png" },
    });
    await expect(getImageFromUrl("https://example.com/image.png")).resolves.toMatchObject({
      headers: { "content-type": "image/png" },
    });

    mockedAxios.get.mockRejectedValueOnce(new Error("network"));
    await expect(getImageFromUrl("https://example.com/bad.png")).resolves.toBeUndefined();
  });

  it("selects random array values and handles empty inputs", () => {
    jest.spyOn(Math, "random").mockReturnValue(0.7);

    expect(getRandomFromArray(["a", "b", "c"])).toBe("c");
    expect(getRandomFromArray([])).toBeUndefined();
    expect(getRandomItem(["first", "second"])).toBe("second");
    expect(() => getRandomItem([])).toThrow("expected atleast 1 length");
  });

  it("generates ids, cache keys, age checks, and hashes", () => {
    jest.spyOn(Math, "random").mockReturnValue(0.123456);
    jest.spyOn(Date, "now").mockReturnValue(1_000 * 60 * 60 * 5);

    expect(generateRandomId(4)).toHaveLength(4);
    expect(getCacheKey("abc")).toBe("NEROSDKBRAIN#abc");
    expect(isOlderThanXHours(0, 4)).toBe(true);
    expect(isOlderThanXHours(1_000 * 60 * 60 * 4.5, 1)).toBe(false);
    expect(getStringHash("nerosdk")).toBe("e782ea24347e6fe10c255680a1c31dfd2c13540b");
  });

  it("launches tokens through Nerocity and tolerates API failures", async () => {
    process.env.NEROCITY_API_KEY = "secret";
    mockedAxios.post.mockResolvedValueOnce({ data: { mintPublicKey: "mint" } });

    const payload = {
      name: "Nero",
      ticker: "NERO",
      description: "agent",
      image: "image",
      prompt: "agent",
      tokenMetadata: {},
      metadataUri: "ipfs://metadata",
      createdBy: "creator",
      createdByTwitter: {
        username: "nero",
        userId: "user",
        tweetId: "tweet",
      },
    } as LaunchTokenType;

    await expect(launchToken(payload)).resolves.toEqual({ mintPublicKey: "mint" });
    expect(mockedAxios.post).toHaveBeenCalledWith(
      "https://api.neroboss.ai/hooks/launch-token",
      payload,
      { headers: { "martian-api-key": "secret" } }
    );

    mockedAxios.post.mockRejectedValueOnce(new Error("failed"));
    await expect(launchToken(payload)).resolves.toBeUndefined();
  });

  it("posts token metadata form data to the pump.fun IPFS endpoint", async () => {
    mockedAxios.post.mockResolvedValueOnce({ data: { metadataUri: "ipfs://token" } });

    await expect(createTokenMetadata({
      name: "Nero",
      symbol: "NERO",
      description: "agent",
      file: new Blob(["image"], { type: "image/png" }),
      twitter: "@nero",
    })).resolves.toEqual({ metadataUri: "ipfs://token" });

    expect(mockedAxios.post).toHaveBeenCalledWith(
      "https://pump.fun/api/ipfs",
      expect.any(Object)
    );
  });
});
