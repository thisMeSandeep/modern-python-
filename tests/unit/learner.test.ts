import { beforeEach, describe, expect, test, vi } from 'vitest';

const saved = new Map<string, string>();
vi.stubGlobal('localStorage', {
  getItem: (key: string) => saved.get(key) ?? null,
  setItem: (key: string, value: string) => saved.set(key, value),
});

beforeEach(() => {
  saved.clear();
  vi.resetModules();
  vi.useFakeTimers({ now: 1000 });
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

  test('reading to the end does not complete a chapter', async () => {
    const { completed, reading, recordReading } = await learner();
    recordReading('a/one', { read: 100 });
    expect(reading.value['a/one']?.read).toBe(100);
    expect(completed.value).toEqual([]);
  });

  test('keeps the furthest point and the last heading', async () => {
    const { reading, recordReading } = await learner();
    recordReading('a/one', { read: 70.4, heading: 'loops' });
    recordReading('a/one');
    recordReading('a/one', { read: 20 });
    expect(reading.value['a/one']).toEqual({ read: 70, at: 1000, heading: 'loops' });
  });

  test('damaged data does not break the page', async () => {
    saved.set('modern-python:v1:completed', '{oops');
    expect((await learner()).completed.value).toEqual([]);
  });
});

describe('chapter to continue', () => {
  const ids = ['a/one', 'a/two', 'b/one'];
  const visit = (at: number) => ({ read: 10, at });

  test('nothing for a new visitor', async () => {
    expect((await learner()).chapterToContinue(ids, {}, [])).toBeUndefined();
  });
  test('the last visited chapter', async () => {
    const visits = { 'a/one': visit(5), 'a/two': visit(9), 'old/removed': visit(20) };
    expect((await learner()).chapterToContinue(ids, visits, [])).toBe('a/two');
  });
  test('the next open chapter after a completed one', async () => {
    const { chapterToContinue } = await learner();
    expect(chapterToContinue(ids, { 'a/one': visit(5) }, ['a/one', 'a/two'])).toBe('b/one');
    expect(chapterToContinue(ids, { 'b/one': visit(5) }, ['b/one'])).toBe('a/one');
    expect(chapterToContinue(ids, { 'b/one': visit(5) }, ids)).toBeUndefined();
  });
});
