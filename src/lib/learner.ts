import { signal } from '@preact/signals';
import { load, save, watch } from './storage';

// Everything the site remembers about the learner. It stays in this browser.

export interface Reading {
  /** Furthest point reached, from 0 to 100. This never marks a chapter as completed. */
  read: number;
  /** Time of the last visit, in milliseconds. */
  at: number;
  /** Heading that was on screen last. Continue opens the chapter here. */
  heading?: string;
}

/** Ids of chapters, such as "functions/function-arguments". */
export const completed = signal<string[]>(load('completed', []));
export const bookmarks = signal<string[]>(load('bookmarks', []));
export const reading = signal<Record<string, Reading>>(load('reading', {}));

// Keeps several open tabs in step.
watch('completed', () => (completed.value = load('completed', [])));
watch('bookmarks', () => (bookmarks.value = load('bookmarks', [])));
watch('reading', () => (reading.value = load('reading', {})));

const toggle = (list: string[], id: string) =>
  list.includes(id) ? list.filter((item) => item !== id) : [...list, id];

export function toggleCompleted(id: string) {
  completed.value = toggle(completed.value, id);
  save('completed', completed.value);
}

export function toggleBookmark(id: string) {
  bookmarks.value = toggle(bookmarks.value, id);
  save('bookmarks', bookmarks.value);
}

export function recordReading(id: string, update: { read?: number; heading?: string } = {}) {
  const before = reading.value[id];
  reading.value = {
    ...reading.value,
    [id]: {
      read: Math.max(before?.read ?? 0, Math.round(update.read ?? 0)),
      at: Date.now(),
      heading: update.heading ?? before?.heading,
    },
  };
  save('reading', reading.value);
}

/** Chapter ids, last visited first. */
export const recentIds = (visits: Record<string, Reading>) =>
  Object.keys(visits).sort((a, b) => visits[b]!.at - visits[a]!.at);

/**
 * The chapter to continue with: the last one visited, or the next one that is not
 * completed. `ids` holds the written chapters in teaching order.
 */
export function chapterToContinue(
  ids: string[],
  visits: Record<string, Reading>,
  done: string[],
): string | undefined {
  const last = recentIds(visits).find((id) => ids.includes(id));
  if (!last) return undefined;
  const start = ids.indexOf(last);
  return [...ids.slice(start), ...ids.slice(0, start)].find((id) => !done.includes(id));
}
