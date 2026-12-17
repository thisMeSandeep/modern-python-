# Implementation Plan

The code is simple. Most of the work is writing 87 good chapters. So we get one chapter fully working first, then build the site around it, then write the rest.

Related documents: `GOAL.md` (what we want), `CURRICULUM.md` (what we teach), `TECH-STACK.md` (what we build with).

Tick an item only when it works, not when the code is written.

## Phase 1: Setup and One Full Chapter

The Python worker is the only tricky part of the project, so it comes first.

**Project setup**
- [x] Create the Astro 7 project with TypeScript 6 (strict), Preact, MDX and sitemap
- [x] Set up `astro check`, ESLint and Prettier
- [x] Send the COOP and COEP headers from the dev server
- [x] Copy the pinned Pyodide version into `public/pyodide/<version>/`

**Content schema**
- [x] Define the `sections`, `chapters` and `exercises` collections
- [x] Add all 21 sections, so that navigation has real data

**Python runner**

The code is written. Ticked items work in a browser. Tick the others after trying them there.

- [x] Load Pyodide in a Web Worker on the first Run
- [x] Stream output and show readable errors
- [ ] Stop a running program, including an infinite loop
- [ ] Support `input()`
- [ ] Run exercise tests and show the result of each test
- [ ] Add the fallback for pages without cross-origin isolation

**First chapter**
- [x] Build the MDX components: `Example`, `Callout`, `Compare`, `Exercise`
- [x] Write chapter 5.2 (Arguments in Depth) in full, as the model for all other chapters
- [x] Write `pnpm validate:content`, which runs examples and solutions in Python 3.14

**Done when:** Chapter 5.2 runs in Chrome, Firefox and Safari, Stop ends an infinite loop, and the validation script passes.

## Phase 2: The Website

**Design**
- [x] Design tokens, typography, and light, dark and system themes
- [ ] Responsive layout for phone, tablet and desktop

The home page, chapter page, search dialog and sidebar are designed and built. Tick them after trying them in a browser.

**Pages**
- [ ] Home page: curriculum, progress, continue learning, search, playground link
- [ ] Section overview page
- [ ] Chapter page: sidebar, table of contents, breadcrumbs, previous and next links, reading progress bar
- [ ] Playground: editor, console, input, Run, Stop, Reset, Copy, Clear, resizable panels, shortcuts, autosave
- [ ] Open a chapter example in the playground

**Learning features**
- [ ] Chapter completion, kept separate from reading progress
- [ ] Section and overall progress
- [ ] Bookmarks, recent chapters and resume
- [ ] Copy buttons, and links to headings and concepts
- [ ] Pagefind search dialog

**SEO**
- [ ] Titles, descriptions, canonical URLs, structured data, sitemap and `robots.txt`

**Done when:** Every feature works with the one real chapter, on a phone, and using only the keyboard.

## Phase 3: Content

Write the chapters in curriculum order.

**A chapter is done when:**
- It covers every concept listed in `CURRICULUM.md` and follows the writing rules in `GOAL.md`
- It has runnable examples with expected output, and the common mistakes for the topic
- It has 6 to 10 exercises, ordered from easy to hard, with hints, solutions and explanations
- `pnpm validate:content` passes

**Batch A: Sections 1 to 8 (34 chapters)**
- [ ] First three chapters, then a review of tone and depth before continuing
- [ ] 1. Getting Started (4)
- [ ] 2. Variables, Data Types and Operators (5)
- [ ] 3. Control Flow (3)
- [ ] 4. Built-in Data Structures (8)
- [ ] 5. Functions and Scope (5, with 5.2 already written)
- [ ] 6. Exception Handling (3)
- [ ] 7. File Handling (3)
- [ ] 8. Modules and Packages (3)

**Batch B: Sections 9 to 14 (21 chapters)**
- [ ] 9. Object-Oriented Programming (8)
- [ ] 10. Iterators and Generators (3)
- [ ] 11. Closures, Decorators and Context Managers (3)
- [ ] 12. Functional Programming (2)
- [ ] 13. Type Hints and Modern Typing (3)
- [ ] 14. Memory Management and the Object Model (2)

**Batch C: Sections 15 to 21 (32 chapters)**
- [ ] 15. Concurrency and Asynchronous Programming (6)
- [ ] 16. Performance and Optimisation (4)
- [ ] 17. Design Patterns and Pythonic Practices (4)
- [ ] 18. Important Standard Library Modules (6)
- [ ] 19. Environment, Dependencies and Packaging (5)
- [ ] 20. Popular Third-Party Libraries (1)
- [ ] 21. Interview Preparation (6)

Write the section capstone together with the last chapter of each section. Section 20 has no capstone.

**Done when:** All 87 chapters meet the checklist above and no placeholder content remains.

## Phase 4: Release

- [ ] Check accessibility: keyboard, screen reader and colour contrast
- [ ] Check performance on a mid-range phone, including the first Python load
- [ ] Check for broken links and missing metadata
- [ ] Write the Caddy config: HTTPS, COOP and COEP, caching, compression
- [ ] Write the deploy script for the VM
- [ ] Deploy, then test Run, Stop and `input()` on the live site

**Done when:** The live site works in Chrome, Firefox and Safari, on desktop and phone.

## Kept Small on Purpose

- Playwright tests are on hold. `tests/e2e/` has tests for the runner that have not passed yet. Until then, check the runner by hand.
- No CI at the start. Checks run locally before each commit.
- No backend, login, analytics or extra features outside `GOAL.md`.
