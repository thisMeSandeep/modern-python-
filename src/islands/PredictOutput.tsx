import { useId, useState } from 'preact/hooks';

const clean = (text: string) =>
  text
    .trimEnd()
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n');

export default function PredictOutput({ output }: { output: string }) {
  const id = useId();
  const [answer, setAnswer] = useState('');
  const [correct, setCorrect] = useState<boolean>();

  return (
    <form
      class="predict"
      onSubmit={(event) => {
        event.preventDefault();
        setCorrect(clean(answer) === clean(output));
      }}
    >
      <label for={id}>What does this program print?</label>
      <textarea
        id={id}
        rows={Math.max(2, clean(output).split('\n').length)}
        spellcheck={false}
        value={answer}
        onInput={(event) => {
          setAnswer(event.currentTarget.value);
          setCorrect(undefined);
        }}
      />
      <div class="toolbar">
        <button type="submit" class="button button-solid">
          Check answer
        </button>
        <span role="status">
          {correct === true && 'Correct.'}
          {correct === false && 'Not correct yet. Trace the program line by line and try again.'}
        </span>
      </div>
    </form>
  );
}
