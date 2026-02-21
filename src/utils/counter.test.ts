import { Counter } from './counter';

describe('Counter', () => {
  let counter: Counter;
  const initialLimit = 10;

  beforeEach(() => {
    counter = new Counter(initialLimit);
  });

  it('should initialize with the given limit', () => {
    expect(counter.getRemaining()).toBe(initialLimit);
  });

  it('should decrement the remaining count', () => {
    counter.decrementRemaining();
    expect(counter.getRemaining()).toBe(initialLimit - 1);
  });

  it('should reset the remaining count to the original limit', () => {
    counter.decrementRemaining();
    expect(counter.getRemaining()).toBe(initialLimit - 1);
    counter.resetRemaining();
    expect(counter.getRemaining()).toBe(initialLimit);
  });
});
