import { Counter } from '../counter';

describe('Counter', () => {
    let counter: Counter;

    beforeEach(() => {
        counter = new Counter();
    });

    it('should initialize with 0', () => {
        expect(counter.getCount()).toBe(0);
    });

    it('should increment correctly', () => {
        counter.increment();
        expect(counter.getCount()).toBe(1);
        counter.increment();
        expect(counter.getCount()).toBe(2);
    });

    it('should decrement correctly', () => {
        counter.increment();
        counter.decrement();
        expect(counter.getCount()).toBe(0);
    });

    it('should reset correctly', () => {
        counter.increment();
        counter.reset();
        expect(counter.getCount()).toBe(0);
    });
});
