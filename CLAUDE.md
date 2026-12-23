# Modern Python

A static website that teaches Python from beginner to advanced level, with code that runs in the browser. The main work is content, not code. Keep the code simple.

## Documents

Read the relevant one before starting work:

- `docs/GOAL.md`: requirements and writing guidelines
- `docs/CURRICULUM.md`: sections, chapters, concepts and prerequisites. It overrides `GOAL.md` on scope: regular expressions, testing, debugging and logging, and project workflow were removed on purpose.
- `docs/TECH-STACK.md`: technical decisions and reasons
- `docs/IMPLEMENTATION-PLAN.md`: phases and progress. Tick items when they work.

## Stack

Astro 7 (static), TypeScript 6, MDX, Preact islands, `@preact/signals`, plain CSS, CodeMirror 6, Pyodide 314 (Python 3.14), Pagefind, pnpm, Node 26.

Do not add a dependency, backend or framework without asking.

## Commands

Update this list if a name changes.

- `pnpm run setup` runs automatically before `dev` and `build`, and fetches the Pyodide files
- `pnpm dev`: start the dev server (search does not work here)
- `pnpm build`: check types, build the site and create the search index
- `pnpm preview`: serve the built site
- `pnpm lint`: run ESLint and Prettier checks
- `pnpm test`: run unit tests
- `pnpm test:e2e`: on hold. Do not run Playwright unless asked.
- `pnpm validate:content`: run all runnable examples and solutions in Python 3.14

## Layout

- `src/content/`: sections, chapters (MDX) and exercises. No UI code here.
- `src/content/exercises/<section>/capstone.yaml`: practice for a whole section, shown on the section page
- `src/components/`: static Astro components
- `src/islands/`: interactive Preact components
- `src/workers/` and `src/python/`: Pyodide worker and exercise test runner
- `src/lib/`: storage, progress, search and SEO helpers
- `src/styles/`: design tokens and base styles

## Technical Rules

- Chapter text must be readable without JavaScript. Use an island only for real interaction.
- Load Pyodide only when the learner runs code, and always in the worker.
- All assets must be self-hosted. The COOP and COEP headers block most third-party files.
- Keep the design calm: serif headings, sage green accent, thin borders, few boxes. See `docs/TECH-STACK.md`, section 5.
- Add icons to `src/lib/icons.ts`. Do not use emoji or an icon package.
- Use design tokens for colours and spacing. Check both light and dark themes.
- Use `localStorage` only through `src/lib/storage.ts`. Completion and bookmarks are in `src/lib/learner.ts`. Reading position is not saved: only "Mark as completed" counts as progress.
- Navigation, progress and search must come from the content collections. Never hard-code a chapter list.
- URLs use slugs without numbers. Do not change a published slug.

**Astro 7 and TypeScript**

- Stay on TypeScript 6. `@astrojs/check` and `typescript-eslint` do not support 7 yet.
- Unclosed tags fail the build.
- Write `{" "}` where a space is needed between inline elements in `.astro` files.
- Markdown uses Sätteri. Remark and rehype plugins do not run.
- Import `z` from `astro/zod`.

## Writing a Chapter

1. Read the chapter's entry in `docs/CURRICULUM.md`, and the ownership table in its section 5.1. Link to the owner chapter instead of repeating a topic. A link to a planned chapter shows as plain text until that chapter exists.
2. Keep the slug given in `src/content/sections/<section>.yaml`. That list sets the chapter order and numbers.
3. Follow the structure of chapter 5.2, the model chapter: `src/content/chapters/functions/function-arguments.mdx`, with its exercises in `src/content/exercises/functions/function-arguments.yaml`.
4. Cover every listed concept. Include common mistakes and when not to use a feature.
5. Keep examples short and realistic, with expected output and a runtime label: Browser, Partial or Local.
   A program with several files starts with `# file: shop.py`, and each such line begins a new file. The last part is `# file: main.py`, which is run.
6. Add an SVG diagram in `src/components/diagrams/` when a picture explains the idea better than text, such as shared objects. `SharedDefault.astro` is the model.
7. Add 6 to 10 exercises from easy to hard, with hints, a solution, an explanation, and tests where useful.
8. Run `pnpm validate:content`. Never write expected output from memory.

**Style**

`IMPROVEMENT.md` is the full editorial standard. Read it before writing or rewriting a chapter. In short:

- Clear, natural, professional English with British spelling, like a well-written textbook. Not conversational, not academic.
- Write for an intelligent reader who is new to programming. Explain the concept, why it exists and how it behaves before showing code.
- Use well-developed paragraphs. Keep lists for distinct items or steps.
- Use standard terms (object, reference, binding, evaluate, return, mutate, in place) consistently, and define each one when it first appears.
- After an example, explain why the result occurs, not what each line says.
- Separate language guarantees from CPython details, and rules from conventions.
- No em dashes, idioms, filler introductions, repeated conclusions, forced enthusiasm or placeholder text.
- Use modern Python. Mention the version for any feature newer than 3.12.

**Teaching for beginners**

- Start from the problem a feature solves, and connect it to what earlier chapters taught.
- Take new syntax apart before using it, and show the familiar equivalent (for example, a `lambda` beside the `def` it replaces).
- Address common misconceptions where they arise.
- Being thorough is more important than being brief, but do not pad.

**Rewriting an existing chapter**

- Keep code examples, outputs, tables, diagrams, callouts, exercises, headings and slugs. Change them only to correct an error.
