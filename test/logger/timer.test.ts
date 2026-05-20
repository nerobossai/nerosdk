import { Timer } from "../../src/logger/timer";
import { logger } from "../../src/logger";

jest.mock("../../src/logger", () => ({
  logger: {
    info: jest.fn(),
  },
}));

jest.mock("../../src/utils", () => ({
  generateRandomId: jest.fn(() => "timer-id"),
}));

describe("Timer", () => {
  afterEach(() => {
    Timer._timemap = {};
    jest.restoreAllMocks();
    jest.clearAllMocks();
  });

  it("starts and stops named timers with structured logs", () => {
    jest.spyOn(Date, "now")
      .mockReturnValueOnce(1000)
      .mockReturnValueOnce(1250);

    const key = Timer.start("worker");
    const elapsed = Timer.stop(key, { type: "CUSTOM", requestId: "req_1" });

    expect(key).toBe("timer-id");
    expect(elapsed).toBe(250);
    expect(Timer._timemap).toEqual({});
    expect(logger.info).toHaveBeenCalledWith(expect.objectContaining({
      level: "time",
      message: "time for running worker is 250 ms",
      operationName: "worker",
      requestId: "req_1",
      time: 250,
      type: "CUSTOM",
    }));
  });

  it("ignores unknown timer keys", () => {
    expect(Timer.stop("missing")).toBeUndefined();
    expect(logger.info).not.toHaveBeenCalled();
  });
});
