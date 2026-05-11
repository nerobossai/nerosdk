import { NextFunction, Request, Response } from "express";
import {
  errorHandler,
  notFound,
  validateApiKey,
} from "../src/middlewares";
import { logger } from "../src/logger";

jest.mock("../src/logger", () => ({
  logger: {
    error: jest.fn(),
  },
}));

const createResponse = () => {
  const res = {
    statusCode: 200,
    sendStatus: jest.fn().mockReturnThis(),
    status: jest.fn(function status(this: any, code: number) {
      this.statusCode = code;
      return this;
    }),
    json: jest.fn().mockReturnThis(),
  };
  return res as unknown as Response;
};

describe("validateApiKey", () => {
  const originalApiKey = process.env.API_KEY;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.API_KEY = "test-api-key";
  });

  afterAll(() => {
    process.env.API_KEY = originalApiKey;
  });

  it("rejects requests without an API key", () => {
    const req = { headers: {} } as Request;
    const res = createResponse();
    const next = jest.fn() as NextFunction;

    validateApiKey(req, res, next);

    expect(res.sendStatus).toHaveBeenCalledWith(401);
    expect(logger.error).toHaveBeenCalledWith(
      expect.objectContaining({ type: "API_KEY_NOT_PROVIDED" }),
    );
    expect(next).not.toHaveBeenCalled();
  });

  it("rejects invalid API keys", () => {
    const req = { headers: { "x-api-key": "wrong" } } as unknown as Request;
    const res = createResponse();
    const next = jest.fn() as NextFunction;

    validateApiKey(req, res, next);

    expect(res.sendStatus).toHaveBeenCalledWith(401);
    expect(logger.error).toHaveBeenCalledWith(
      expect.objectContaining({ type: "INVALID_API_KEY" }),
    );
    expect(next).not.toHaveBeenCalled();
  });

  it("allows valid API keys", () => {
    const req = {
      headers: { "x-api-key": "test-api-key" },
    } as unknown as Request;
    const res = createResponse();
    const next = jest.fn() as NextFunction;

    validateApiKey(req, res, next);

    expect(res.sendStatus).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledTimes(1);
  });
});

describe("notFound and errorHandler", () => {
  it("creates a 404 error for unknown routes", () => {
    const req = { originalUrl: "/missing" } as Request;
    const res = createResponse();
    const next = jest.fn() as NextFunction;

    notFound(req, res, next);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(next).toHaveBeenCalledWith(expect.any(Error));
    expect((next as jest.Mock).mock.calls[0][0].message).toBe(
      "Not Found - /missing",
    );
  });

  it("serializes handled errors", () => {
    const req = {} as Request;
    const res = createResponse();
    const next = jest.fn() as NextFunction;
    const error = {
      message: "invalid input",
      type: "BAD_REQUEST_ERROR",
      statusCode: 400,
    };

    errorHandler(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "invalid input",
      code: "BAD_REQUEST_ERROR",
    });
  });
});
