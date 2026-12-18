import { beforeEach, describe, expect, test, vi } from 'vitest';

const saved = new Map<string, string>();
vi.stubGlobal('localStorage', {
  getItem: (key: string) => saved.get(key) ?? null,
  setItem: (key: string, value: string) => saved.set(key, value),
});

beforeEach(() => {
  saved.clear();
  vi.resetModules();
});
const learner = () => import('../../src/lib/learner');

describe('saved progress', () => {
  test('completion can be undone and survives a reload', async () => {
    const first = await learner();
    first.toggleCompleted('a/one');
    first.toggleCompleted('a/two');
    first.toggleCompleted('a/one');
    vi.resetModules();
    expect((await learner()).completed.value).toEqual(['a/two']);
  });

  test('damaged data does not break the page', async () => {
    saved.set('modern-python:v1:completed', '{oops');
    expect((await learner()).completed.value).toEqual([]);
  });
});
