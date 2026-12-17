import { signal } from '@preact/signals';
import type { ExerciseTest } from '../../content.config';
import {
  INPUT,
  INPUT_BYTES,
  type FromWorker,
  type Outcome,
  type SharedMemory,
  type TestResult,
  type ToWorker,
} from '../../workers/protocol';

export type RuntimeStatus = 'not-loaded' | 'loading' | 'loading-packages' | 'ready' | 'running';

export interface RunHandlers {
  onOutput?: (type: 'stdout' | 'stderr', text: string) => void;
  /** Called when the program waits in input(). Answer with sendInput(). */
  onInputRequest?: () => void;
}

export interface RunResult {
  outcome: Outcome | 'timeout' | 'load-failed';
  images: string[];
  results?: TestResult[];
}

interface Job {
  handlers: RunHandlers;
  finish: (result: RunResult) => void;
  stopReason: 'stopped' | 'timeout';
}

const RUN_LIMIT_MS = 60_000;
const TEST_LIMIT_MS = 15_000;
const STOP_GRACE_MS = 2_000;
const IDLE_MS = 10 * 60_000;

/** False when the server does not send the COOP and COEP headers. */
export const canAskForInput = () => globalThis.crossOriginIsolated === true;

export const status = signal<RuntimeStatus>('not-loaded');

let worker: Worker | undefined;
let loading: Promise<void> | undefined;
let shared: SharedMemory | undefined;
let job: Job | undefined;
let limitTimer: ReturnType<typeof setTimeout> | undefined;
let idleTimer: ReturnType<typeof setTimeout> | undefined;
let remainingMs = 0;
let limitStartedAt = 0;

function startLimit() {
  limitStartedAt = Date.now();
  limitTimer = setTimeout(() => interrupt('timeout'), remainingMs);
}

/** Time spent waiting for the learner to type does not count. */
function pauseLimit() {
  clearTimeout(limitTimer);
  remainingMs -= Date.now() - limitStartedAt;
}

function finish(result: RunResult) {
  clearTimeout(limitTimer);
  const finished = job;
  job = undefined;
  if (worker) {
    status.value = 'ready';
    idleTimer = setTimeout(shutDown, IDLE_MS);
  }
  if (!finished) return;
  const timedOut = result.outcome === 'stopped' && finished.stopReason === 'timeout';
  finished.finish(timedOut ? { ...result, outcome: 'timeout' } : result);
}

function shutDown() {
  clearTimeout(idleTimer);
  worker?.terminate();
  worker = undefined;
  loading = undefined;
  status.value = 'not-loaded';
}

function load(): Promise<void> {
  loading ??= new Promise((resolve, reject) => {
    status.value = 'loading';
    if (canAskForInput()) {
      shared = {
        interrupt: new Uint8Array(new SharedArrayBuffer(1)),
        inputControl: new Int32Array(new SharedArrayBuffer(8)),
        inputData: new Uint8Array(new SharedArrayBuffer(INPUT_BYTES)),
      };
    }
    worker = new Worker(new URL('../../workers/python.worker.ts', import.meta.url), {
      type: 'module',
    });
    worker.onerror = (event) => {
      event.preventDefault();
      reject(new Error(event.message || 'The Python worker could not start.'));
    };
    worker.onmessage = ({ data }: MessageEvent<FromWorker>) => {
      switch (data.type) {
        case 'ready':
          return resolve();
        case 'load-failed':
          return reject(new Error(data.message));
        case 'packages':
          if (!data.loading) startLimit();
          status.value = data.loading ? 'loading-packages' : 'running';
          return;
        case 'stdout':
        case 'stderr':
          return job?.handlers.onOutput?.(data.type, data.text);
        case 'input-request':
          pauseLimit();
          if (job?.handlers.onInputRequest) job.handlers.onInputRequest();
          else sendInput(null);
          return;
        case 'done':
          return finish(data);
      }
    };
    send({
      type: 'init',
      indexURL: new URL(`/pyodide/${__PYODIDE_VERSION__}/`, location.href).href,
      shared,
    });
  });
  return loading;
}

const send = (message: ToWorker) => worker?.postMessage(message);

async function start(message: ToWorker, handlers: RunHandlers, limit: number): Promise<RunResult> {
  // Only one program runs at a time on a page.
  if (job) await stop();
  clearTimeout(idleTimer);
  return new Promise<RunResult>((resolve) => {
    const current: Job = { handlers, finish: resolve, stopReason: 'stopped' };
    job = current;
    load().then(
      () => {
        if (job !== current) return;
        if (shared) shared.interrupt[0] = 0;
        remainingMs = limit;
        status.value = 'running';
        send(message);
      },
      (error: Error) => {
        if (job !== current) return;
        shutDown();
        handlers.onOutput?.('stderr', `Python could not be loaded. ${error.message}\n`);
        finish({ outcome: 'load-failed', images: [] });
      },
    );
  });
}

/** Runs a program. Without shared memory, input() reads the lines given in `stdin`. */
export const run = (code: string, handlers: RunHandlers = {}, stdin: string[] = []) =>
  start({ type: 'run', code, stdin }, handlers, RUN_LIMIT_MS);

export const runTests = (code: string, tests: ExerciseTest[], handlers: RunHandlers = {}) =>
  start({ type: 'test', code, tests }, handlers, TEST_LIMIT_MS);

/** Answers input(). Pass null for end of file. */
export function sendInput(line: string | null) {
  if (!shared) return;
  if (line === null) {
    Atomics.store(shared.inputControl, 0, INPUT.endOfFile);
  } else {
    const bytes = new TextEncoder().encode(`${line}\n`).subarray(0, INPUT_BYTES);
    shared.inputData.set(bytes);
    Atomics.store(shared.inputControl, 1, bytes.length);
    Atomics.store(shared.inputControl, 0, INPUT.ready);
  }
  Atomics.notify(shared.inputControl, 0);
  startLimit();
}

function interrupt(reason: Job['stopReason']) {
  const current = job;
  if (!current) return;
  current.stopReason = reason;
  const force = () => {
    if (job !== current) return;
    shutDown();
    finish({ outcome: 'stopped', images: [] });
  };
  if (!shared || status.value !== 'running') return force();
  shared.interrupt[0] = 2;
  setTimeout(force, STOP_GRACE_MS);
}

export function stop(): Promise<void> {
  const current = job;
  if (!current) return Promise.resolve();
  return new Promise((resolve) => {
    const original = current.finish;
    current.finish = (result) => {
      original(result);
      resolve();
    };
    interrupt('stopped');
  });
}
