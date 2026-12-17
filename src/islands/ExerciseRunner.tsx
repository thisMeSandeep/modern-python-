import { useState } from 'preact/hooks';
import type { ExerciseTest } from '../content.config';
import type { TestResult } from '../workers/protocol';
import Icon from './Icon';
import Editor from './editor/Editor';
import Console from './runner/Console';
import StopButton from './runner/StopButton';
import { useRunner } from './runner/use-runner';

interface Props {
  title: string;
  starter: string;
  tests: ExerciseTest[];
}

export default function ExerciseRunner({ title, starter, tests }: Props) {
  const [code, setCode] = useState(starter);
  const [results, setResults] = useState<TestResult[]>();
  const runner = useRunner();

  const run = () => {
    if (runner.active) return;
    setResults(undefined);
    void runner.run(code);
  };
  const check = async () => {
    if (runner.active) return;
    setResults(undefined);
    setResults((await runner.test(code, tests))?.results);
  };
  const passed = results?.filter((result) => result.passed).length ?? 0;

  return (
    <div class="exercise-runner">
      <Editor code={code} label={`Your code for ${title}`} onChange={setCode} onRun={run} />
      <div class="toolbar">
        <button
          type="button"
          class="code-button code-button-main"
          aria-disabled={runner.active}
          onClick={check}
        >
          <Icon name="check" />
          <span>Check answer</span>
        </button>
        <button type="button" class="code-button" aria-disabled={runner.active} onClick={run}>
          <Icon name="play" />
          <span>Run</span>
        </button>
        <StopButton runner={runner} />
        <button
          type="button"
          class="code-button"
          aria-disabled={runner.active}
          onClick={() => {
            if (runner.active) return;
            setCode(starter);
            setResults(undefined);
            runner.clear();
          }}
        >
          <Icon name="reset" />
          <span>Reset</span>
        </button>
      </div>
      {!results && <Console runner={runner} />}
      <div role="status">
        {results && (
          <p class="test-summary">
            {passed === results.length
              ? `All ${results.length} tests passed.`
              : `${passed} of ${results.length} tests passed.`}
          </p>
        )}
      </div>
      {results && (
        <ul class="test-results">
          {results.map((result) => (
            <li key={result.name} class={result.passed ? 'test-passed' : 'test-failed'}>
              <Icon name={result.passed ? 'check' : 'warning'} />
              <strong>{result.passed ? 'Passed' : 'Failed'}:</strong> {result.name}
              {!result.passed && <Failure result={result} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Failure({ result }: { result: TestResult }) {
  if (result.error) return <pre>{result.error}</pre>;
  const lines = [
    result.call && `Call:     ${result.call}`,
    result.expected !== undefined && `Expected: ${result.expected}`,
    result.actual !== undefined && `Got:      ${result.actual}`,
  ];
  return <pre>{lines.filter(Boolean).join('\n')}</pre>;
}
