import type { ExerciseTest } from '../content.config';

export interface TestResult {
  name: string;
  passed: boolean;
  call?: string;
  expected?: string;
  actual?: string;
  error?: string;
}

/** Memory shared with the worker. Missing when the page is not cross-origin isolated. */
export interface SharedMemory {
  /** Writing 2 (SIGINT) here raises KeyboardInterrupt in Python. */
  interrupt: Uint8Array;
  /** [state, byte length]. See INPUT. */
  inputControl: Int32Array;
  inputData: Uint8Array;
}

export const INPUT = { waiting: 0, ready: 1, endOfFile: 2 } as const;
export const INPUT_BYTES = 64 * 1024;

export type ToWorker =
  | { type: 'init'; indexURL: string; shared?: SharedMemory }
  | { type: 'run'; code: string; stdin: string[] }
  | { type: 'test'; code: string; tests: ExerciseTest[] };

export type Outcome = 'ok' | 'error' | 'stopped';

export type FromWorker =
  | { type: 'ready' }
  | { type: 'load-failed'; message: string }
  | { type: 'packages'; loading: boolean }
  | { type: 'stdout' | 'stderr'; text: string }
  | { type: 'input-request' }
  | { type: 'done'; outcome: Outcome; images: string[]; results?: TestResult[] };
