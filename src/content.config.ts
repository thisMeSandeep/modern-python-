import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use lower case words and hyphens');

/** One file per section. The file name is the section slug. */
const sections = defineCollection({
  loader: glob({ base: './src/content/sections', pattern: '*.yaml' }),
  schema: z.strictObject({
    title: z.string(),
    summary: z.string(),
    level: z.enum(['Beginner', 'Intermediate', 'Advanced', 'All levels']),
    order: z.number().int().positive(),
    /** See `parts` in src/lib/curriculum.ts. */
    part: z.number().int().min(1).max(3),
    /** All planned chapters, in teaching order. This list sets the order and numbers. */
    chapters: z.array(z.strictObject({ slug, title: z.string() })).min(1),
  }),
});

/** Path: chapters/<section-slug>/<chapter-slug>.mdx */
const chapters = defineCollection({
  loader: glob({ base: './src/content/chapters', pattern: '*/*.mdx' }),
  schema: z.strictObject({
    title: z.string(),
    summary: z.string().min(50).max(170),
    runtime: z.enum(['browser', 'partial', 'local']),
    outcomes: z.array(z.string()).min(1),
    /** Chapter ids, such as "functions/defining-functions". */
    prerequisites: z.array(z.string().regex(/^[a-z0-9-]+\/[a-z0-9-]+$/)).default([]),
    /** Each id must match a heading anchor in the chapter. */
    concepts: z.array(z.strictObject({ id: slug, title: z.string() })).min(1),
    status: z.enum(['draft', 'reviewed']).default('draft'),
  }),
});

const test = z.union([
  // Calls an expression and compares the result with another expression.
  z.strictObject({ name: z.string(), call: z.string(), expected: z.string() }),
  // Expects an exception.
  z.strictObject({ name: z.string(), call: z.string(), raises: z.string() }),
  // Runs statements that use assert.
  z.strictObject({ name: z.string(), stdin: z.string().optional(), code: z.string() }),
  // Runs the whole program and compares what it prints.
  z.strictObject({ name: z.string(), stdin: z.string().default(''), stdout: z.string() }),
]);

const common = {
  id: slug,
  title: z.string(),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  prompt: z.string(),
  hints: z.array(z.string()).default([]),
  explanation: z.string(),
};

const exercise = z.discriminatedUnion('type', [
  z.strictObject({
    ...common,
    type: z.enum(['implement', 'fix-the-bug', 'real-world', 'refactor', 'interview']),
    starter: z.string(),
    solution: z.string(),
    tests: z.array(test).min(1),
  }),
  z.strictObject({
    ...common,
    type: z.literal('predict-the-output'),
    code: z.string(),
    output: z.string(),
  }),
  // The explanation is the model answer.
  z.strictObject({ ...common, type: z.literal('concept') }),
]);

/** Path: exercises/<section-slug>/<chapter-slug>.yaml, the same id as the chapter.
 * <section-slug>/capstone.yaml holds the practice for the whole section. */
const exercises = defineCollection({
  loader: glob({ base: './src/content/exercises', pattern: '*/*.yaml' }),
  schema: z.strictObject({ items: z.array(exercise).min(1) }),
});

export type Exercise = z.infer<typeof exercise>;
export type ExerciseTest = z.infer<typeof test>;
export const collections = { sections, chapters, exercises };
