import { useRef, useState } from 'preact/hooks';
import type { ExerciseTest } from '../../content.config';
import * as python from './python-client';
import type { RunResult } from './python-client';

export interface ConsoleEntry {
  type: 'stdout' | 'stderr' | 'stdin' | 'notice';
  text: string;
}

const NOTICES: Partial<Record<RunResult['outcome'], string>> = {
  stopped: 'Stopped.',
  timeout: 'Stopped, because the program ran for too long.',
};

/** Console state for one example, exercise or playground. */
export function useRunner() {
  const [entries, setEntries] = useState<ConsoleEntry[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [active, setActive] = useState(false);
  const [waitingForInput, setWaitingForInput] = useState(false);
  const [finished, setFinished] = useState(false);
  const pending = useRef<ConsoleEntry[]>([]);
  const frame = useRef(0);
  const busy = useRef(false);

  const flush = () => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    const added = pending.current;
    pending.current = [];
    if (!added.length) return;
    setEntries((current) => {
      const next = [...current];
      for (const entry of added) {
        const last = next.at(-1);
        if (last?.type === entry.type) {
          next[next.length - 1] = { ...last, text: last.text + entry.text };
        } else {
          next.push(entry);
        }
      }
      return next;
    });
  };

  // Draws at most once per frame, so fast output does not freeze the page.
  const write = (type: ConsoleEntry['type'], text: string) => {
    pending.current.push({ type, text });
    frame.current ||= requestAnimationFrame(flush);
  };

  const clear = () => {
    pending.current = [];
    setEntries([]);
    setImages([]);
    setFinished(false);
  };

  const perform = async (action: (handlers: python.RunHandlers) => Promise<RunResult>) => {
    // The keyboard shortcut also works during a run. Stop comes first.
    if (busy.current) return undefined;
    busy.current = true;
    clear();
    setActive(true);
    const result = await action({
      onOutput: write,
      onInputRequest: () => setWaitingForInput(true),
    });
    const notice = NOTICES[result.outcome];
    if (notice) write('notice', notice);
    flush();
    busy.current = false;
    setImages(result.images);
    setWaitingForInput(false);
    setActive(false);
    setFinished(true);
    return result;
  };

  return {
    entries,
    images,
    active,
    waitingForInput,
    finished,
    clear,
    run: (code: string, stdin?: string[]) =>
      perform((handlers) => python.run(code, handlers, stdin)),
    test: (code: string, tests: ExerciseTest[]) =>
      perform((handlers) => python.runTests(code, tests, handlers)),
    stop: () => python.stop(),
    sendInput: (line: string | null) => {
      setWaitingForInput(false);
      if (line !== null) write('stdin', `${line}\n`);
      python.sendInput(line);
    },
  };
}

export type Runner = ReturnType<typeof useRunner>;
