# Tech Stack

Decided on 2026-12-17. Versions checked against the npm registry on the same day. `GOAL.md` fixes Astro, TypeScript, Pyodide in a Web Worker, Content Collections and a static site. This document settles everything else. Each decision has a short reason, so it can be revisited if the reason stops being true.

Choices made by the project owner: **Preact** for interactive parts, **plain CSS with design tokens** for styling, and a **self-managed VM** for hosting (so we control HTTP headers).

## 1. Summary

| Area | Decision |
|---|---|
| Site framework | Astro 7, static output, TypeScript 6 (strict) |
| Runtime and tooling | Node.js 26 LTS, pnpm |
| Content | Astro Content Collections (Content Layer, `glob` loader), MDX, Zod schemas |
| Interactive UI | Preact islands, `@preact/signals` for shared state |
| Styling | Plain CSS, design tokens as custom properties, scoped Astro styles |
| Code highlighting (static) | Shiki (built into Astro), with our own colour tokens |
| Code editor | CodeMirror 6 |
| Python in the browser | Pyodide 314.x (Python 3.14), self-hosted, in a dedicated Web Worker |
| Search | Pagefind (build-time index, custom Preact search dialog) |
| Local storage | `localStorage` with versioned keys |
| SEO | `@astrojs/sitemap`, static `robots.txt`, JSON-LD in the layout |
| Quality checks | `astro check`, ESLint, Prettier, Vitest, Playwright |
| Content validation | Own script that runs every example and solution in real Python 3.14 |
| Hosting | Own VM, Caddy (or nginx), HTTPS, COOP and COEP headers |

### Versions

Install the latest release within these major versions at project start, and pin exact versions in the lock file.

| Package | Current version | Note |
|---|---|---|
| `astro` | 7.5.2 | Uses Vite 8, Zod 4 and Shiki 4. Needs Node 22.23.4 or later. |
| `@astrojs/mdx` | 8.2.0 | Needs Astro 7.5 or later |
| `@astrojs/preact` | 6.1.7 | Supports Preact 10 and 11 |
| `@astrojs/sitemap` | 3.7.8 | |
| `preact` | 11.3.0 | |
| `@preact/signals` | 2.12.0 | Supports Preact 11 |
| `typescript` | **6.0.3, not 7** | See section 2 |
| `pyodide` | 314.0.8 | Python 3.14.2, NumPy 2.4.6, pandas 3.0.2, Matplotlib 3.10.8, Pydantic 2.12.5 |
| `codemirror` | 6.0.2 | |
| `pagefind` | 1.6.0 | |
| `vitest` | 5.1.2 | Supports Vite 8 |
| `@playwright/test` | 1.66.0 | |
| `eslint` | 10.17.0 | |
| `prettier` | 3.10.3 | |
| `pnpm` | 12.29.0 | |

## 2. Site Framework

- **Astro 7 with `output: 'static'`.** Every chapter becomes plain HTML at build time, so it is readable and indexable without JavaScript. Interactive parts load only where used.
- **TypeScript 6 in strict mode.** Run `astro check` in the build. TypeScript 7 is released, but `@astrojs/check` supports only versions 5 and 6, and `typescript-eslint` supports versions below 6.1. Pin `~6.0.3` and move to 7 when both tools support it.
- **Node.js 26 LTS.** Astro 7 also runs on 22 and 24, but Node 22 reaches end of life in April 2027.
- **Integrations:** `@astrojs/mdx`, `@astrojs/preact`, `@astrojs/sitemap`. Nothing else is needed at the start.
- **Package manager: pnpm.** Fast, strict about dependencies, and the lock file is easy to review. Commit `pnpm-lock.yaml`.

**Astro 7 behaviour to remember**

- **Stricter compiler.** Unclosed tags are build errors. Invalid nesting, such as a `<div>` inside a `<p>`, is no longer corrected.
- **Whitespace.** `compressHTML` now defaults to `'jsx'`, which can remove the space between inline elements in `.astro` files. Write `{" "}` where a space is needed.
- **CSS output.** Lightning CSS minifies the CSS. Set `vite.build.cssTarget` to the browsers we support.
- **Reserved file name.** `src/fetch.ts` has a special meaning. Do not use it for a helper.

## 3. Content

- **Collections:** `sections`, `chapters` and `exercises`. They use the Content Layer `glob` loader and Zod schemas, so a bad field fails the build. The schema itself is defined in step 4 of the execution plan.
- **MDX for chapters.** Plain Markdown cannot embed runnable examples, callouts or exercises. MDX components wrap these: `<Example>`, `<Callout>`, `<Exercise>`, `<Compare>`.
- **Exercises are data, not page code.** Problem statement, starter code, hints, reference solution, explanation and tests live in one YAML file per chapter, with the same path as the chapter. The chapter page shows them all at the end, in file order. This keeps content independent of presentation and lets one script validate all solutions.
- **Markdown pipeline: Sätteri,** the Astro 7 default for `.md` and `.mdx`. It does not run remark or rehype plugins. Write any custom step as a Sätteri plugin. Use `@astrojs/markdown-remark` only if we need a plugin that has no replacement.
- **Curriculum order comes from content.** The `order` of each section and its list of `chapters` drive the sidebar, home page, previous and next links, sitemap and search. Adding a chapter needs no code change.
- **Syntax highlighting:** Shiki at build time, with CSS variables so one set of HTML works for both themes. No highlighting JavaScript is sent for static code blocks.

## 4. Interactive UI

- **Preact islands** (`client:visible` or `client:idle`) for runnable examples, exercises, the progress and bookmark controls, the sidebar's progress state and the search dialog. The playground uses `client:only="preact"`.
- **Shared state:** `@preact/signals` in plain TypeScript modules (`src/lib/learner.ts`: completed chapters, bookmarks and reading position). Islands and page scripts share them with no provider component. A `storage` event listener keeps several open tabs in step.
- **No router and no client-side page transitions to start with.** Normal page loads are fast for static HTML, and this keeps navigation simple and accessible.
- **Accessibility:** Native elements first (`<details>` for hints and solutions, `<button>`, `<dialog>` for search). Visible focus rings, skip link, landmarks and keyboard shortcuts that can be turned off.

## 5. Styling and Design System

- **Plain CSS.** Tokens in `src/styles/tokens.css` for colour, spacing, type scale, radius, shadow and width. Light and dark themes are two sets of custom properties on `:root` and `[data-theme="dark"]`.
- **Theme:** Light, dark and system. A tiny inline script in `<head>` sets the theme before first paint, to avoid a flash. The choice is stored in `localStorage`.
- **Look:** The same scheme as the owner's blog: warm off-white or near-black background, sage green accent, serif headings, thin borders, few boxes and plenty of space. Code blocks are dark slate in both themes.
- **Fonts:** Georgia for headings (Gelasio on devices without it), San Francisco for text and JetBrains Mono for code. Apple does not allow San Francisco as a web font, so it comes from the device, and devices without it get Inter. Web fonts are downloaded at build time through Astro's Fonts API and served from our own site, as the headers in section 7 require.
- **Icons:** Thin outline icons, defined once in `src/lib/icons.ts`. No icon package.
- **Diagrams:** Hand-written SVG in `src/components/diagrams/`, inside the `Diagram` frame. They use the design tokens, so they follow the theme.
- **Layout rules:** About 70 characters reading width, one content column, collapsible sidebar, responsive down to small phones. No animation libraries.

## 6. Code Editor

**CodeMirror 6**, not Monaco.

- Monaco is several megabytes and is designed for desktop use. CodeMirror 6 is modular, much smaller, works well on touch devices and has good keyboard and screen-reader support.
- Packages: `@codemirror/state`, `view`, `commands`, `language`, `lang-python`, `autocomplete`, `search`. Add only what the features need.
- Required features and how they map: syntax highlighting (`lang-python`), line numbers (`lineNumbers`), automatic indentation (`indentOnInput` and a Python-aware Enter), basic autocomplete (a local completion source with Python keywords, built-ins, common standard library names and snippets; no language server), keyboard shortcuts (`keymap`).
- The editor uses the same CSS tokens as the rest of the site, so theming needs no extra theme package.
- Examples inside chapters use a small read-write editor. The playground uses the same component with more options.

## 7. Python Execution

### Runtime
- **Pyodide 314.x, which runs Python 3.14** (314.0.8 ships Python 3.14.2). Pin the exact version. Pyodide now numbers releases after the Python version it ships, and changes that break binary compatibility arrive once a year.
- **Self-hosted** under a versioned path such as `/pyodide/314.0.x/`. This avoids third-party CDN dependence and is required for cross-origin isolation. Serve with Brotli compression and long `immutable` cache headers.
- **Lazy loading:** Nothing from Pyodide loads until the learner presses Run (or opens the playground). Show clear states: *Not loaded, Loading Python, Ready, Running, Stopped, Error*.
- **Packages on demand:** Detect imports in the code and load only needed packages (NumPy, pandas, Matplotlib, Pydantic). The standard library comes with the core runtime.

### Worker design
- **One dedicated Web Worker per page** that holds one Pyodide instance. It is reused for all runs on that page. A small typed message protocol (no extra library) carries `run`, `stdout`, `stderr`, `input-request`, `done`, `error` and `stop` messages.
- **Each run starts in a fresh namespace** so one example cannot affect another. The worker is not restarted unless it has to be.
- **Output:** Stream `stdout` and `stderr` as they happen. Format tracebacks to hide Pyodide internal frames and to show the learner's line numbers.
- **Matplotlib:** Use the non-interactive backend and return figures as PNG images shown below the output.

### Stop and standard input
- **Cross-origin isolation:** The site sends `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`. This enables `SharedArrayBuffer`. All assets must therefore be same-origin (self-hosted fonts, no third-party embeds, scripts or analytics).
- **Stop:** Use Pyodide's interrupt buffer, so a running program receives `KeyboardInterrupt` and the runtime stays loaded. If the program has not stopped after about two seconds (for example, stuck in native code), terminate the worker and start a new one.
- **Standard input:** When Python calls `input()`, the worker blocks with `Atomics.wait` on a shared buffer while the page shows an input prompt in the console. The worker continues when the learner submits a line.
- **Fallback:** If the page is not cross-origin isolated (for example, a different host later), Stop restarts the worker, and `input()` reads from an "Input" box filled before the run. The code supports both paths, so a hosting change cannot break the site.

### Exercise tests
- Tests run **inside the same worker** after the learner's code. A small Python runner (about 100 lines, kept in this repository) loads the learner's code, calls each test case with a time limit, and returns structured results (name, passed, expected, actual, error) as JSON.
- The runner is **not pytest**. The curriculum has no testing section, and a small own runner is faster to load and gives learner-friendly messages.

### Resource limits
- Output is capped (for example, 1 MB) and long output is truncated with a notice.
- A run has a default time limit that the learner can extend. A page without active runs holds no extra CPU work.
- Idle workers are terminated after a long period of no use, and reloaded when needed.

## 8. Search

- **Pagefind.** It indexes the generated HTML after the build (`pagefind --site dist`), needs no server and ships only the index chunks a query needs.
- Chapter content is marked with `data-pagefind-body`. Headings and concept anchors are indexed so results link to the right place. Section and level are filters.
- The search UI is **our own Preact dialog** using Pagefind's JavaScript API, so it matches the design and is fully keyboard accessible. Open it with `/` or `Ctrl+K`, and from a search button on the home page.
- Search works only on a built site. In `astro dev` it shows a short notice.

## 9. Storage

- **`localStorage`** for preferences, progress, bookmarks, recent chapters and saved playground code. All of this data is small.
- **Versioned keys** (`modern-python:v1:completed`). A change of format gets a new version number. Reading progress and chapter completion are stored separately, as the goal requires.
- Reads are guarded, so private browsing or full storage never breaks the page.
- **IndexedDB is not used** at the start. Add it only if we later store large data such as many saved snippets.

## 10. SEO and Metadata

- A single `Layout` creates the title, meta description (from the chapter `summary`), canonical URL, Open Graph tags and JSON-LD (`LearningResource` or `Course`, plus `BreadcrumbList`).
- `site` is set in the Astro config. `@astrojs/sitemap` builds the sitemap and a static `robots.txt` points to it.
- URLs follow the structure in `CURRICULUM.md`, section 6.

## 11. Quality and Validation

- **Type and lint:** `astro check`, ESLint (TypeScript and Astro plugins), Prettier.
- **Unit tests (Vitest):** storage and progress logic, the worker message protocol, completion source, content helpers.
- **End-to-end tests (Playwright):** a runnable example executes and shows output, Stop ends an infinite loop, `input()` works, progress persists after a reload, and an accessibility smoke test with axe on the main page types.
- **Content validation script** (`pnpm validate:content`): runs every code example marked as runnable and every reference solution with its tests in real **CPython 3.14** (managed with `uv`), and compares the output with the expected output written in the content. This satisfies the goal of validating all examples, outputs and solutions. Examples marked Partial or Local are checked for syntax only.
- **Differences between Pyodide and CPython:** Anything that behaves differently in the browser gets a runtime label (see `CURRICULUM.md`). A short Playwright run also checks that browser-runnable examples give the same output in Pyodide.
- **Performance budget:** Check Lighthouse on the home page, a chapter page and the playground. Chapter pages without runnable code should send almost no JavaScript.

## 12. Hosting and Deployment

- **Own VM serving the built `dist/` folder** with **Caddy** (automatic HTTPS and a short config). nginx works equally well.
- **HTTPS is required.** Cross-origin isolation only works on a secure origin.
- **Required response headers:**
  - `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` on every page and worker script.
  - `Content-Type: application/wasm` for `.wasm` files.
  - Long `Cache-Control: public, max-age=31536000, immutable` for hashed assets and the versioned Pyodide path, and a short cache for HTML.
  - Brotli or gzip compression.
- **Content Security Policy** is added later, once the final set of assets is known.
- **Deploy:** build on CI or locally, then copy `dist/` to the VM (for example with `rsync`) and switch with a symlink. The pipeline is set up when the site is ready for release.
- **Local development:** `astro dev` sends the same two headers through the Vite server config, so isolation behaves the same as in production.

## 13. Deliberately Not Used

- **React:** Preact does the same job at a fraction of the size.
- **Tailwind:** Long-form educational content and a small design system are simpler with plain CSS and tokens.
- **Monaco:** Too large for a content-first site and weak on mobile.
- **Backend, database, authentication, analytics:** Not needed in the first version.
- **Service-worker header workarounds:** Not needed, because we control the server headers.
- **Comlink, Redux, state libraries beyond signals, CSS-in-JS, animation libraries:** Extra dependencies with no clear benefit.
- **pytest in the browser:** See the exercise runner above.
- **Client-side routing and page transitions:** Static page loads are fast enough.

## 14. Repository Layout (first proposal)

```
docs/                       GOAL.md, CURRICULUM.md, TECH-STACK.md
public/
  pyodide/<version>/        Self-hosted Pyodide files
  robots.txt
src/
  content/                  Sections, chapters, exercises
  content.config.ts         Collection schemas
  components/               Astro components (static)
  islands/                  Preact components (interactive)
    editor/                 CodeMirror setup and completion
    runner/                 Worker client, console, exercise panel
  workers/python.worker.ts  Pyodide worker
  python/runner.py          Test runner executed inside Pyodide
  lib/                      Storage, progress, search, SEO helpers
  layouts/
  pages/                    /, /learn/..., /playground, /search
  styles/                   tokens.css, base.css, prose.css
scripts/                    validate-content, build-search
tests/                      Vitest and Playwright
```

## 15. Consequences for the Curriculum

- **Python version:** The browser runs **Python 3.14**, while `CURRICULUM.md` proposes 3.12 as the baseline. Recommendation: keep "3.12 and newer" as the minimum for the language features we teach, validate all examples on 3.14, and add version notes for 3.13 and 3.14 where behaviour differs. The local installation chapter (1.2) should recommend 3.14.
- **Pytest and the testing section** are gone, so the in-browser exercise runner above is the only test tool the platform needs.
- **Libraries available in the browser** (NumPy, pandas, Matplotlib, Pydantic) fit the Partial label used for chapter 20.1.

## 16. Open Items (settle during a short technical spike, before building features)

1. Bundle the module worker with Vite and load Pyodide from `public/pyodide/` in both dev and production.
2. Confirm that the interrupt buffer and `Atomics.wait` input work with Pyodide 314 in Chrome, Firefox and Safari, including a tight infinite loop and a long `time.sleep`.
3. Measure the first-run download and start-up time on a mid-range phone, and decide which packages are preloaded and which load on demand.
4. Decide how Matplotlib figures are returned (PNG data) and shown in the console.
5. Finalise the exercise file format with the content schema (step 4).
