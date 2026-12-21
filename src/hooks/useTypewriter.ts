'use client';

import { useEffect, useRef, useState } from 'react';

const DEFAULT_SPEED_MS = 14;

export function useTypewriter(
  text: string,
  onComplete: () => void,
  speedMs = DEFAULT_SPEED_MS,
): string {
  const [count, setCount] = useState(0);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (count >= text.length) {
      return;
    }

    const timer = window.setTimeout(() => {
      const next = count + 1;
      setCount(next);
      if (next >= text.length) {
        onCompleteRef.current();
      }
    }, speedMs);

    return () => window.clearTimeout(timer);
  }, [count, text.length, speedMs]);

  return text.slice(0, count);
}
