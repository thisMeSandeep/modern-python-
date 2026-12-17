import { useEffect, useRef, useState } from 'preact/hooks';
import { codeFromHash } from '../lib/playground-link';
import { load, save } from '../lib/storage';
import CopyButton from './CopyButton';
import Icon from './Icon';
import Editor from './editor/Editor';
import Console from './runner/Console';
import StopButton from './runner/StopButton';
import { canAskForInput } from './runner/python-client';
import { useRunner } from './runner/use-runner';

const STARTER = `name = input("What is your name? ")
print(f"Hello, {name}!")

for number in range(1, 4):
    print(number, "squared is", number**2)
`;
const MIN_SPLIT = 25;
const MAX_SPLIT = 75;

/** Edits to a program opened from a link. They never replace the learner's own code. */
interface LinkedEdit {
  original: string;
  code: string;
}

function initialCode(linked: string | undefined) {
  if (linked === undefined) return load('playground', STARTER);
  const edit = load<LinkedEdit | null>('playground-linked', null);
  return edit?.original === linked ? edit.code : linked;
}

export default function Playground() {
  const [linked, setLinked] = useState(() => codeFromHash(location.hash));
  const [code, setCode] = useState(() => initialCode(linked));
  const [stdin, setStdin] = useState('');
  const [split, setSplit] = useState(() => load('playground-split', 55));
  const panes = useRef<HTMLDivElement>(null);
  const runner = useRunner();

  const open = (next: string | undefined) => {
    setLinked(next);
    setCode(initialCode(next));
    if (!runner.active) runner.clear();
  };
  const change = (next: string) => {
    setCode(next);
    if (linked === undefined) save('playground', next);
    else save('playground-linked', { original: linked, code: next } satisfies LinkedEdit);
  };
  const run = () => void runner.run(code, canAskForInput() ? [] : stdin.split('\n'));
  const resize = (next: number) => {
    const size = Math.round(Math.min(MAX_SPLIT, Math.max(MIN_SPLIT, next)));
    setSplit(size);
    save('playground-split', size);
  };

  const latest = useRef({ run, open });
  latest.current = { run, open };
  useEffect(() => {
    const onHash = () => latest.current.open(codeFromHash(location.hash));
    // The editor handles the same keys itself, and then prevents the default action.
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' || !(event.metaKey || event.ctrlKey)) return;
      if (event.defaultPrevented) return;
      event.preventDefault();
      latest.current.run();
    };
    addEventListener('hashchange', onHash);
    document.addEventListener('keydown', onKey);
    return () => {
      removeEventListener('hashchange', onHash);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const empty = !runner.active && !runner.finished;

  return (
    <div class="playground-wrapper">
      {linked !== undefined && (
        <p class="playground-notice">
          <span>This program was opened from a link. Your own code is safe.</span>
          <button
            type="button"
            class="button"
            onClick={() => {
              history.replaceState(null, '', location.pathname);
              open(undefined);
            }}
          >
            Back to my code
          </button>
        </p>
      )}
      <div class="playground">
        <div class="toolbar">
          <button
            type="button"
            class="code-button code-button-main"
            aria-disabled={runner.active}
            onClick={run}
          >
            <Icon name="play" />
            <span>Run</span>
          </button>
          <StopButton runner={runner} />
          <button type="button" class="code-button" onClick={() => change(linked ?? STARTER)}>
            <Icon name="reset" />
            <span>Reset</span>
          </button>
          <CopyButton text={code} />
          <button
            type="button"
            class="code-button playground-clear"
            disabled={empty || runner.active}
            onClick={runner.clear}
          >
            Clear output
          </button>
        </div>
        <div ref={panes} class="playground-panes" style={{ '--split': `${split}%` }}>
          <div class="playground-editor">
            {/* A new key gives each program its own undo history. */}
            <Editor
              key={linked ?? ''}
              code={code}
              label="Python code"
              onChange={change}
              onRun={run}
            />
          </div>
          <div
            class="playground-divider"
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize the editor"
            aria-valuenow={split}
            aria-valuemin={MIN_SPLIT}
            aria-valuemax={MAX_SPLIT}
            tabIndex={0}
            onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
            onPointerMove={(event) => {
              if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
              const box = panes.current!.getBoundingClientRect();
              resize(((event.clientX - box.left) / box.width) * 100);
            }}
            onKeyDown={(event) => {
              const step = { ArrowLeft: -5, ArrowRight: 5 }[event.key];
              if (!step) return;
              event.preventDefault();
              resize(split + step);
            }}
          />
          <div class="playground-output">
            {!canAskForInput() && (
              <label class="playground-stdin">
                Input for the program, one line for each input()
                <textarea
                  rows={2}
                  value={stdin}
                  onInput={(event) => setStdin(event.currentTarget.value)}
                />
              </label>
            )}
            {empty && <p class="playground-empty">Press Run to see the output here.</p>}
            <Console runner={runner} />
          </div>
        </div>
      </div>
      <p class="playground-help">
        <span>
          <kbd>Ctrl</kbd> or <kbd>⌘</kbd> + <kbd>Enter</kbd> runs the program.
        </span>{' '}
        <span>
          <kbd>Esc</kbd>, then <kbd>Tab</kbd> leaves the editor.
        </span>{' '}
        <span>Your code is saved in this browser.</span>
      </p>
    </div>
  );
}
