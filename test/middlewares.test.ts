import { errorHandler, notFound, validateApiKey } from "../src/middlewares";
import { BadRequestError } from "../src/utils/errors";

jest.mock("../src/logger", () => ({
  logger: {
    error: jest.fn(),
    info: jest.fn(),
  },
}));

function responseMock() {
  const res: any = {
    statusCode: 200,
    sendStatus: jest.fn().mockReturnThis(),
    status: jest.fn(function setStatus(this: any, code: number) {
      this.statusCode = code;
      return this;
    }),
    json: jest.fn().mockReturnThis(),
  };

  return res;
}

describe("validateApiKey", () => {
  afterEach(() => {
    delete process.env.API_KEY;
  });

  it("rejects missing API keys", () => {
    const req = { headers: {} };
    const res = responseMock();
    const next = jest.fn();

    validateApiKey(req as any, res as any, next);

    expect(res.sendStatus).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("rejects invalid API keys", () => {
    process.env.API_KEY = "expected";
    const req = { headers: { "x-api-key": "wrong" } };
    const res = responseMock();
    const next = jest.fn();

    validateApiKey(req as any, res as any, next);

    expect(res.sendStatus).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("passes valid API keys", () => {
    process.env.API_KEY = "expected";
    const req = { headers: { "x-api-key": "expected" } };
    const res = responseMock();
    const next = jest.fn();

    validateApiKey(req as any, res as any, next);

    expect(res.sendStatus).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledTimes(1);
  });
});

describe("notFound and errorHandler", () => {
  it("creates a route-specific not found error", () => {
    const req = { originalUrl: "/missing" };
    const res = responseMock();
    const next = jest.fn();

    notFound(req as any, res as any, next);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({
      message: "Not Found - /missing",
    }));
  });

  it("serializes typed errors", () => {
    const req = {};
    const res = responseMock();
    const next = jest.fn();

    errorHandler(new BadRequestError(), req as any, res as any, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "bad request",
      code: "BAD_REQUEST_ERROR",
    });
  });

  it("falls back to internal error metadata", () => {
    const req = {};
    const res = responseMock();
    const next = jest.fn();

    errorHandler(new Error("boom"), req as any, res as any, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      message: "boom",
      code: "INTERNAL_ERROR",
    });
  });
});
