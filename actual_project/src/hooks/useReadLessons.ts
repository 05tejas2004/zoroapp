import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'zoro:lessons:read';

/**
 * Persist set of "read" lesson day numbers in localStorage.
 * Returns Set<number> + helpers to mark/unmark/check.
 */
export function useReadLessons() {
  const [readDays, setReadDays] = useState<Set<number>>(() => {
    if (typeof window === 'undefined') return new Set();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return new Set();
      const arr = JSON.parse(raw) as number[];
      return new Set(arr);
    } catch {
      return new Set();
    }
  });

  // Persist whenever set changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(readDays)));
    } catch {
      // Quota exceeded or private mode — silently fail
    }
  }, [readDays]);

  const isRead = useCallback((day: number) => readDays.has(day), [readDays]);

  const markRead = useCallback((day: number) => {
    setReadDays(prev => {
      if (prev.has(day)) return prev;
      const next = new Set(prev);
      next.add(day);
      return next;
    });
  }, []);

  const unmarkRead = useCallback((day: number) => {
    setReadDays(prev => {
      if (!prev.has(day)) return prev;
      const next = new Set(prev);
      next.delete(day);
      return next;
    });
  }, []);

  const toggleRead = useCallback((day: number) => {
    setReadDays(prev => {
      const next = new Set(prev);
      if (next.has(day)) next.delete(day);
      else next.add(day);
      return next;
    });
  }, []);

  return { readDays, isRead, markRead, unmarkRead, toggleRead, count: readDays.size };
}
