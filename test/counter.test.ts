import { Counter } from "../src/utils/counter";

describe("Counter", () => {
  it("tracks remaining calls and can reset to the original limit", () => {
    const counter = new Counter(2);

    expect(counter.getRemaining()).toBe(2);
    counter.decrementRemaining();
    expect(counter.getRemaining()).toBe(1);
    counter.decrementRemaining();
    expect(counter.getRemaining()).toBe(0);

    counter.resetRemaining();
    expect(counter.getRemaining()).toBe(2);
  });
});
