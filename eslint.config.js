import astro from 'eslint-plugin-astro';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  { ignores: ['dist', '.astro', 'public', '.agents', '.claude', 'test-results'] },
  ...tseslint.configs.recommended,
  ...astro.configs.recommended,
);
