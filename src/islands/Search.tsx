import { useEffect, useRef, useState } from 'preact/hooks';
import Icon from './Icon';

interface SubResult {
  title: string;
  url: string;
  excerpt: string;
}
interface PageResult {
  url: string;
  meta: { title: string };
  excerpt: string;
  sub_results: SubResult[];
}
interface Pagefind {
  init(): Promise<void>;
  debouncedSearch(query: string): Promise<{ results: { data(): Promise<PageResult> }[] } | null>;
}

// Created by `pnpm build`. The variable stops Vite from looking for the file.
const PAGEFIND_PATH = '/pagefind/pagefind.js';
let pagefind: Promise<Pagefind> | undefined;
const loadPagefind = () =>
  (pagefind ??= import(/* @vite-ignore */ PAGEFIND_PATH).then(async (module: Pagefind) => {
    await module.init();
    return module;
  }));

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

export default function Search() {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<PageResult[]>();
  const [available, setAvailable] = useState(true);

  useEffect(() => {
    const open = () => {
      if (dialog.current?.open) return;
      dialog.current?.showModal();
      input.current?.select();
      loadPagefind().catch(() => setAvailable(false));
    };
    const onClick = (event: MouseEvent) => {
      if ((event.target as Element).closest?.('[data-open-search]')) open();
    };
    const onKey = (event: KeyboardEvent) => {
      const slash = event.key === '/' && !isTyping(event.target);
      if (slash || (event.key === 'k' && (event.metaKey || event.ctrlKey))) {
        event.preventDefault();
        open();
      }
    };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  useEffect(() => {
    let outdated = false;
    if (!query.trim()) {
      setResults(undefined);
      return;
    }
    loadPagefind()
      .then(async (engine) => {
        const found = await engine.debouncedSearch(query);
        if (!found) return;
        const pages = await Promise.all(found.results.slice(0, 8).map((result) => result.data()));
        if (!outdated) setResults(pages);
      })
      .catch(() => setAvailable(false));
    return () => {
      outdated = true;
    };
  }, [query]);

  const close = () => dialog.current?.close();

  return (
    <dialog
      ref={dialog}
      class="search-dialog"
      aria-label="Search"
      onClick={(event) => event.target === dialog.current && close()}
    >
      <div class="search-panel">
        <div class="search-field">
          <Icon name="search" size={20} />
          <input
            ref={input}
            type="search"
            placeholder="Search chapters and concepts"
            aria-label="Search chapters and concepts"
            value={query}
            onInput={(event) => setQuery(event.currentTarget.value)}
          />
          <button type="button" class="search-close" onClick={close}>
            Esc
          </button>
        </div>
        <div class="search-results" aria-live="polite">
          {!available && <p>Search works on the built site. Run pnpm build and pnpm preview.</p>}
          {available && results?.length === 0 && <p>No results for “{query}”. Try another word.</p>}
          {available &&
            results?.map((page) => (
              <section key={page.url}>
                <a class="search-page" href={page.url} onClick={close}>
                  {page.meta.title}
                </a>
                {page.sub_results
                  .filter((result) => result.url.includes('#'))
                  .slice(0, 3)
                  .map((result) => (
                    <a key={result.url} class="search-heading" href={result.url} onClick={close}>
                      <span>{result.title}</span>
                      {/* Pagefind escapes the text and adds only <mark>. */}
                      <span
                        class="search-excerpt"
                        dangerouslySetInnerHTML={{ __html: result.excerpt }}
                      />
                    </a>
                  ))}
              </section>
            ))}
        </div>
      </div>
    </dialog>
  );
}
