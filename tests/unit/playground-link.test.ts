import { expect, test } from 'vitest';
import { codeFromHash, playgroundHref } from '../../src/lib/playground-link';

test('code survives the trip through a link', () => {
  const code = 'name = "आशा"\nif 1 + 1 == 2 and 5 % 2:\n\tprint(f"{name} & 100%", "#")\n';
  const url = new URL(playgroundHref(code), 'https://example.com');
  expect(url.pathname).toBe('/playground/');
  expect(codeFromHash(url.hash)).toBe(code);
});

test('a page without code in the link', () => {
  expect(codeFromHash('')).toBeUndefined();
  expect(codeFromHash('#code=')).toBeUndefined();
  expect(codeFromHash('#other')).toBeUndefined();
});
