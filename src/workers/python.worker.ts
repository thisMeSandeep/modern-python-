/// <reference lib="webworker" />
import type { PyodideAPI } from 'pyodide';
import type { PyCallable, PyProxy } from 'pyodide/ffi';
import runnerSource from '../python/runner.py?raw';
import { INPUT, type FromWorker, type SharedMemory, type ToWorker } from './protocol';

const MAX_OUTPUT = 1_000_000;
const WORK_DIR = '/home/pyodide/work';

let pyodide: PyodideAPI;
let runner: PyProxy & Record<string, PyCallable>;
let shared: SharedMemory | undefined;
let queuedInput: string[] = [];
let unreadInput: Uint8Array = new Uint8Array();

const post = (message: FromWorker) => self.postMessage(message);

/** Sends text at once, but groups it when a program prints very fast. */
class Output {
  private buffer = '';
  private written = 0;
  private windowStart = 0;
  private sentInWindow = 0;
  private decoder = new TextDecoder();

  constructor(private type: 'stdout' | 'stderr') {}

  write = (bytes: Uint8Array): number => {
    if (this.written < MAX_OUTPUT) {
      this.buffer += this.decoder.decode(bytes, { stream: true });
      this.written += bytes.length;
      if (this.written >= MAX_OUTPUT) {
        this.buffer += '\n[Output is too long. The rest is not shown.]\n';
        this.flush();
      }
    }
    const now = performance.now();
    if (now - this.windowStart > 100) {
      this.windowStart = now;
      this.sentInWindow = 0;
    }
    if (this.sentInWindow < 50) {
      this.sentInWindow += 1;
      this.flush();
    }
    return bytes.length;
  };

  flush() {
    if (this.buffer) post({ type: this.type, text: this.buffer });
    this.buffer = '';
  }

  reset() {
    this.buffer = '';
    this.written = 0;
    this.decoder = new TextDecoder();
  }
}

const stdout = new Output('stdout');
const stderr = new Output('stderr');

/** Returns the next line as bytes, or no bytes at the end of the input. */
function readLine(): Uint8Array {
  stdout.flush();
  stderr.flush();
  const next = queuedInput.shift();
  if (next !== undefined) return new TextEncoder().encode(`${next}\n`);
  if (!shared) return new Uint8Array();

  const { inputControl, inputData } = shared;
  Atomics.store(inputControl, 0, INPUT.waiting);
  post({ type: 'input-request' });
  while (Atomics.wait(inputControl, 0, INPUT.waiting, 100) === 'timed-out') {
    pyodide.checkInterrupt();
  }
  if (Atomics.load(inputControl, 0) === INPUT.endOfFile) return new Uint8Array();
  return inputData.slice(0, Atomics.load(inputControl, 1));
}

/** Gives Python one line at a time, in parts if the line is longer than its buffer. */
function readInput(buffer: Uint8Array): number {
  if (!unreadInput.length) unreadInput = readLine();
  const part = unreadInput.subarray(0, buffer.length);
  buffer.set(part);
  unreadInput = unreadInput.subarray(part.length);
  return part.length;
}

async function init(indexURL: string) {
  const { loadPyodide } = (await import(
    /* @vite-ignore */ `${indexURL}pyodide.mjs`
  )) as typeof import('pyodide');
  pyodide = await loadPyodide({
    indexURL,
    env: { HOME: '/home/pyodide', MPLBACKEND: 'agg', PYTHON_COLORS: '0' },
  });
  pyodide.setStdout({ write: stdout.write });
  pyodide.setStderr({ write: stderr.write });
  pyodide.setStdin({ read: readInput });
  if (shared) pyodide.setInterruptBuffer(shared.interrupt);

  pyodide.FS.writeFile('/home/pyodide/_runner.py', runnerSource);
  pyodide.runPython(`
import sys, warnings
sys.stdout.reconfigure(line_buffering=True)
sys.path.insert(0, "/home/pyodide")
warnings.filterwarnings("ignore", message=".*non-interactive.*")
`);
  runner = pyodide.pyimport('_runner');
  if (shared) {
    const never = new Int32Array(new SharedArrayBuffer(4));
    runner.use_blocking_sleep!((ms: number) => {
      Atomics.wait(never, 0, 0, ms);
      pyodide.checkInterrupt();
    });
  }
}

/** Gives each run an empty working folder, and forgets modules from the last run. */
function resetWorkspace() {
  pyodide.globals.set('_work', WORK_DIR);
  pyodide.runPython(`
import os, shutil, sys
# The current folder cannot be deleted, so leave it first.
os.chdir("/home/pyodide")
shutil.rmtree(_work, ignore_errors=True)
os.makedirs(_work, exist_ok=True)
os.chdir(_work)
sys.path[:] = [_work] + [p for p in sys.path if p != _work]
for _name, _module in list(sys.modules.items()):
    if _name != "__main__" and (getattr(_module, "__file__", None) or "").startswith(_work):
        del sys.modules[_name]
`);
}

async function loadPackages(code: string) {
  const options = { messageCallback: () => {}, errorCallback: () => {} };
  post({ type: 'packages', loading: true });
  try {
    await pyodide.loadPackagesFromImports(code, options);
    if (/\bzoneinfo\b/.test(code)) await pyodide.loadPackage('tzdata', options);
  } catch {
    // Python reports the missing module when the program imports it.
  }
  post({ type: 'packages', loading: false });
}

async function execute(message: Extract<ToWorker, { type: 'run' | 'test' }>) {
  stdout.reset();
  stderr.reset();
  unreadInput = new Uint8Array();
  queuedInput = message.type === 'run' ? [...message.stdin] : [];
  let done: Extract<FromWorker, { type: 'done' }> = { type: 'done', outcome: 'ok', images: [] };
  try {
    await loadPackages(message.code);
    resetWorkspace();
    if (message.type === 'run') {
      done.outcome = await runner.run_program!(message.code);
      const images = runner.take_figures!();
      done.images = images.toJs();
      images.destroy();
    } else {
      const tests = pyodide.toPy(message.tests);
      const results = await runner.run_tests!(message.code, tests);
      done.results = results.toJs({ dict_converter: Object.fromEntries });
      results.destroy();
      tests.destroy();
    }
  } catch (error) {
    const text = String(error);
    const stopped = text.includes('KeyboardInterrupt');
    if (!stopped) post({ type: 'stderr', text });
    done = { type: 'done', outcome: stopped ? 'stopped' : 'error', images: [] };
  }
  stdout.flush();
  stderr.flush();
  post(done);
}

self.onmessage = async ({ data }: MessageEvent<ToWorker>) => {
  if (data.type !== 'init') return execute(data);
  shared = data.shared;
  try {
    await init(data.indexURL);
    post({ type: 'ready' });
  } catch (error) {
    post({ type: 'load-failed', message: String(error) });
  }
};
