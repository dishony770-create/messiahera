import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "noahide-course-progress";

type ProgressState = { completed: string[] };

const read = (): ProgressState => {
  if (typeof window === "undefined") return { completed: [] };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { completed: [] };
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.completed)) return { completed: parsed.completed };
  } catch {
    /* ignore */
  }
  return { completed: [] };
};

const write = (state: ProgressState) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
};

export const useCourseProgress = (orderedSlugs: string[]) => {
  const [completed, setCompleted] = useState<string[]>(() => read().completed);

  // Sync across tabs.
  useEffect(() => {
    const handler = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setCompleted(read().completed);
    };
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, []);

  const isDone = useCallback((slug: string) => completed.includes(slug), [completed]);

  const markDone = useCallback((slug: string) => {
    setCompleted((prev) => {
      if (prev.includes(slug)) return prev;
      const next = [...prev, slug];
      write({ completed: next });
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    setCompleted([]);
    write({ completed: [] });
  }, []);

  const nextSlug = useCallback(
    (slug: string): string | null => {
      const idx = orderedSlugs.indexOf(slug);
      if (idx === -1 || idx >= orderedSlugs.length - 1) return null;
      return orderedSlugs[idx + 1];
    },
    [orderedSlugs],
  );

  const firstUncompletedSlug = useCallback((): string => {
    const found = orderedSlugs.find((s) => !completed.includes(s));
    return found ?? orderedSlugs[0];
  }, [orderedSlugs, completed]);

  const total = orderedSlugs.length;
  const doneCount = orderedSlugs.filter((s) => completed.includes(s)).length;
  const percent = total === 0 ? 0 : Math.round((doneCount / total) * 100);
  const allDone = doneCount === total && total > 0;

  return {
    completed,
    isDone,
    markDone,
    reset,
    nextSlug,
    firstUncompletedSlug,
    doneCount,
    total,
    percent,
    allDone,
  };
};
