import { useEffect, useRef } from 'preact/hooks';
import { status } from './python-client';
import type { Runner } from './use-runner';

const STATUS_TEXT = {
  'not-loaded': '',
  loading: 'Loading Python. The first time can take a few seconds…',
  'loading-packages': 'Loading libraries…',
  ready: '',
  running: 'Running…',
};

export default function Console({ runner }: { runner: Runner }) {
  const { entries, images, active, waitingForInput, finished } = runner;
  const input = useRef<HTMLInputElement>(null);
  const output = useRef<HTMLPreElement>(null);

  useEffect(() => {
    if (waitingForInput) input.current?.focus();
  }, [waitingForInput]);
  useEffect(() => {
    const pre = output.current;
    if (!pre) return;
    pre.scrollTop = pre.scrollHeight;
    // In the playground the whole panel scrolls.
    const panel = pre.closest('.playground-output');
    if (panel) panel.scrollTop = panel.scrollHeight;
  }, [entries]);

  if (!active && !finished) return null;
  const message = waitingForInput
    ? 'Waiting for your input'
    : active
      ? STATUS_TEXT[status.value]
      : '';

  return (
    <div class="console">
      <div class="console-header">
        <span>Output</span>
        <span role="status">{message}</span>
      </div>
      {entries.length > 0 && (
        <pre ref={output} tabIndex={0} aria-label="Program output">
          {entries.map((entry, index) => (
            <span key={index} class={`console-${entry.type}`}>
              {entry.text}
            </span>
          ))}
        </pre>
      )}
      {waitingForInput && (
        <form
          class="console-input"
          onSubmit={(event) => {
            event.preventDefault();
            runner.sendInput(input.current?.value ?? '');
          }}
        >
          <input ref={input} type="text" aria-label="Program input" autocomplete="off" />
          <button type="submit" class="code-button">
            Enter
          </button>
        </form>
      )}
      {images.map((data, index) => (
        <img key={index} src={`data:image/png;base64,${data}`} alt={`Figure ${index + 1}`} />
      ))}
      {finished && !active && entries.length === 0 && images.length === 0 && (
        <p class="console-empty">The program finished without printing anything.</p>
      )}
    </div>
  );
}
