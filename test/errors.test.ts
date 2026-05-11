import { BadRequestError, InvalidAddressError } from "../src/utils/errors";

describe("custom errors", () => {
  it("creates invalid address errors with API response metadata", () => {
    const error = new InvalidAddressError("ignored message");

    expect(error.message).toBe("address is invalid");
    expect(error.type).toBe("INVALID_ADDRESS_ERROR");
    expect(error.statusCode).toBe(400);
  });

  it("creates bad request errors with API response metadata", () => {
    const error = new BadRequestError("ignored message");

    expect(error.message).toBe("bad request");
    expect(error.type).toBe("BAD_REQUEST_ERROR");
    expect(error.statusCode).toBe(400);
  });
});
