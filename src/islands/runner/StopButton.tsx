import Icon from '../Icon';
import type { Runner } from './use-runner';

/** Always visible, so the learner knows that a program can be stopped. */
export default function StopButton({ runner }: { runner: Runner }) {
  return (
    <button
      type="button"
      class="code-button code-button-stop"
      aria-disabled={!runner.active}
      onClick={() => runner.active && void runner.stop()}
    >
      <Icon name="stop" />
      <span>Stop</span>
    </button>
  );
}
