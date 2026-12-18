import { signal } from '@preact/signals';
import { load, save, watch } from './storage';

// Everything the site remembers about the learner. It stays in this browser.

/** Ids of chapters, such as "functions/function-arguments". */
export const completed = signal<string[]>(load('completed', []));
export const bookmarks = signal<string[]>(load('bookmarks', []));

// Keeps several open tabs in step.
watch('completed', () => (completed.value = load('completed', [])));
watch('bookmarks', () => (bookmarks.value = load('bookmarks', [])));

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
