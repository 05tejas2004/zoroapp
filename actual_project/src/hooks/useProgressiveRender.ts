import { useEffect, useRef, useState } from 'react';

export interface ProgressiveOptions {
  batchSize?: number;
  initialBatch?: number;
  rootMargin?: string;
}

export function useProgressiveRender<T>(allItems: T[], options: ProgressiveOptions = {}) {
  const { batchSize = 12, initialBatch = 12, rootMargin = '200px' } = options;
  const [visibleCount, setVisibleCount] = useState(initialBatch);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setVisibleCount(initialBatch);
  }, [allItems.length, initialBatch]);

  useEffect(() => {
    if (visibleCount >= allItems.length) return;
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisibleCount(allItems.length);
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) {
        setVisibleCount((c) => Math.min(c + batchSize, allItems.length));
      }
    }, { rootMargin });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [visibleCount, allItems.length, batchSize, rootMargin]);

  return { visible: allItems.slice(0, visibleCount), hasMore: visibleCount < allItems.length, sentinelRef, visibleCount };
}
