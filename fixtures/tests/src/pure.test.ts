import { expect, test, vi } from 'vitest';

test('sum', () => {
    const spy = vi.fn();
    spy(1);
    expect(spy).toHaveBeenCalledWith(1);
});
