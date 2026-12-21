import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useTypewriter } from './useTypewriter';

describe('useTypewriter', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts empty and reveals one character per tick', () => {
    const { result } = renderHook(() => useTypewriter('AB', vi.fn()));
    expect(result.current).toBe('');
    act(() => {
      vi.advanceTimersByTime(14);
    });
    expect(result.current).toBe('A');
    act(() => {
      vi.advanceTimersByTime(14);
    });
    expect(result.current).toBe('AB');
  });

  it('calls onComplete exactly once when the text finishes', () => {
    const onComplete = vi.fn();
    renderHook(() => useTypewriter('AB', onComplete));
    act(() => {
      vi.advanceTimersByTime(14);
    });
    act(() => {
      vi.advanceTimersByTime(14);
    });
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('keeps progress when re-rendered with the same text', () => {
    const { result, rerender } = renderHook(
      ({ text }: { text: string }) => useTypewriter(text, vi.fn()),
      { initialProps: { text: 'AB' } },
    );
    act(() => {
      vi.advanceTimersByTime(14);
    });
    rerender({ text: 'AB' });
    expect(result.current).toBe('A');
  });
});
