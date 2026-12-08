import { useCallback, useEffect, useState } from 'react';
import type {
  BookmarkEntry,
  DifficultyEntry,
  DifficultyTag,
  QuestionStat,
  SrsEntry,
} from '../types';

const PREFIX = 'crimlaw-mastery:v1:';

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* storage unavailable — session continues in memory */
  }
}

export function usePersistentState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => read(key, initial));
  useEffect(() => {
    write(key, value);
  }, [key, value]);
  return [value, setValue] as const;
}

/* ---------------------------- Bookmarks ---------------------------- */

export function useBookmarks() {
  const [bookmarks, setBookmarks] = usePersistentState<BookmarkEntry[]>('bookmarks', []);

  const toggle = useCallback(
    (entry: Omit<BookmarkEntry, 'createdAt'>) => {
      setBookmarks((prev) => {
        const exists = prev.some((b) => b.key === entry.key);
        if (exists) return prev.filter((b) => b.key !== entry.key);
        return [{ ...entry, createdAt: Date.now() }, ...prev];
      });
    },
    [setBookmarks],
  );

  const isBookmarked = useCallback(
    (key: string) => bookmarks.some((b) => b.key === key),
    [bookmarks],
  );

  const remove = useCallback(
    (key: string) => setBookmarks((prev) => prev.filter((b) => b.key !== key)),
    [setBookmarks],
  );

  return { bookmarks, toggle, isBookmarked, remove };
}

/* ------------------------- Difficulty tags -------------------------- */

export function useDifficulty() {
  const [entries, setEntries] = usePersistentState<DifficultyEntry[]>('difficulty', []);

  const setTag = useCallback(
    (entry: { key: string; label: string; crimeId?: string }, tag: DifficultyTag | null) => {
      setEntries((prev) => {
        const rest = prev.filter((e) => e.key !== entry.key);
        if (!tag) return rest;
        return [{ ...entry, tag, createdAt: Date.now() }, ...rest];
      });
    },
    [setEntries],
  );

  const tagFor = useCallback(
    (key: string): DifficultyTag | undefined => entries.find((e) => e.key === key)?.tag,
    [entries],
  );

  return { entries, setTag, tagFor };
}

/* --------------------------- Flashcards ---------------------------- */

export function useSrs() {
  const [srs, setSrs] = usePersistentState<Record<string, SrsEntry>>('srs', {});

  // SM-2 with a 4-point grading scale (Again / Hard / Good / Easy)
  const grade = useCallback(
    (cardId: string, quality: 0 | 1 | 2 | 3) => {
      setSrs((prev) => {
        const cur: SrsEntry = prev[cardId] ?? {
          ease: 2.5,
          interval: 0,
          due: Date.now(),
          reps: 0,
          lapses: 0,
        };
        let { ease, interval, reps, lapses } = cur;
        if (quality === 0) {
          lapses += 1;
          reps = 0;
          interval = 0; // due again in this same session
          ease = Math.max(1.3, ease - 0.2);
        } else {
          const delta = quality === 1 ? -0.15 : quality === 2 ? 0 : 0.15;
          ease = Math.max(1.3, Math.min(2.8, ease + delta));
          reps += 1;
          if (reps === 1) interval = quality === 1 ? 1 : quality === 2 ? 1 : 2;
          else if (reps === 2) interval = quality === 1 ? 3 : 6;
          else interval = Math.round(Math.max(1, cur.interval === 0 ? 1 : cur.interval) * ease * (quality === 1 ? 0.6 : 1));
        }
        const due = Date.now() + (interval === 0 ? 1000 * 60 * 5 : interval * 86400000);
        return { ...prev, [cardId]: { ease, interval, due, reps, lapses, lastGrade: quality } };
      });
    },
    [setSrs],
  );

  const markMastered = useCallback(
    (cardId: string) => {
      setSrs((prev) => ({
        ...prev,
        [cardId]: { ease: 2.6, interval: 21, due: Date.now() + 21 * 86400000, reps: 4, lapses: 0, lastGrade: 3 },
      }));
    },
    [setSrs],
  );

  const dueCount = useCallback(
    (ids: string[]) => ids.filter((id) => !srs[id] || srs[id].due <= Date.now()).length,
    [srs],
  );

  return { srs, grade, markMastered, dueCount };
}

/* ------------------------- Question stats -------------------------- */

export function useQuestionStats() {
  const [stats, setStats] = usePersistentState<Record<string, QuestionStat>>('qstats', {});

  const record = useCallback(
    (id: string, correct: boolean) => {
      setStats((prev) => {
        const cur = prev[id] ?? { attempts: 0, correct: 0, lastCorrect: false, lastAt: 0 };
        return {
          ...prev,
          [id]: {
            attempts: cur.attempts + 1,
            correct: cur.correct + (correct ? 1 : 0),
            lastCorrect: correct,
            lastAt: Date.now(),
          },
        };
      });
    },
    [setStats],
  );

  return { stats, record };
}

/* ------------------------- Studied crimes -------------------------- */

export function useStudied() {
  const [studied, setStudied] = usePersistentState<string[]>('studied', []);
  const markStudied = useCallback(
    (crimeId: string) => {
      setStudied((prev) => (prev.includes(crimeId) ? prev : [...prev, crimeId]));
    },
    [setStudied],
  );
  return { studied, markStudied };
}
