import { useEffect, useRef, useState } from 'preact/hooks';
import { playgroundHref } from '../lib/playground-link';
import CopyButton from './CopyButton';
import Icon from './Icon';
import Editor from './editor/Editor';
import Console from './runner/Console';
import { useRunner } from './runner/use-runner';
import { canAskForInput } from './runner/python-client';

interface Props {
  label: string;
  /** Input lines used when the page cannot ask for input while running. */
  stdin: string[];
}

/** Adds Run and Edit to a static example. The code is read from the page. */
export default function ExampleRunner({ label, stdin }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const original = useRef('');
  const [code, setCode] = useState('');
  const [editing, setEditing] = useState(false);
  const [ready, setReady] = useState(false);
  const runner = useRunner();

  const staticCode = () => root.current?.closest('.example')?.querySelector<HTMLElement>('pre');

  useEffect(() => {
    original.current = staticCode()?.textContent ?? '';
    setCode(original.current);
    setReady(true);
  }, []);
  useEffect(() => {
    const pre = staticCode();
    if (pre) pre.hidden = editing;
  }, [editing]);

  const run = () => void runner.run(code, canAskForInput() ? [] : stdin);

  return (
    <div ref={root} class="example-runner">
      {editing && <Editor code={code} label={label} onChange={setCode} onRun={run} autoFocus />}
      <div class="toolbar example-toolbar">
        {runner.active ? (
          <button type="button" class="code-button code-button-stop" onClick={runner.stop}>
            <Icon name="stop" />
            <span>Stop</span>
          </button>
        ) : (
          <button type="button" class="code-button" disabled={!ready} onClick={run}>
            <Icon name="play" />
            <span>Run</span>
          </button>
        )}
        {editing ? (
          <button
            type="button"
            class="code-button"
            title="Reset"
            aria-label="Reset"
            onClick={() => {
              setCode(original.current);
              setEditing(false);
              if (!runner.active) runner.clear();
            }}
          >
            <Icon name="reset" />
          </button>
        ) : (
          <button
            type="button"
            class="code-button"
            title="Edit"
            aria-label="Edit"
            disabled={!ready}
            onClick={() => setEditing(true)}
          >
            <Icon name="edit" />
          </button>
        )}
        <CopyButton text={code} />
        <a
          class="code-button"
          href={playgroundHref(code)}
          title="Open in the playground"
          aria-label="Open in the playground"
        >
          <Icon name="terminal" />
        </a>
      </div>
      <Console runner={runner} />
    </div>
  );
}
