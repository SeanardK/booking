import { DURATIONS } from '../../constants';
import classes from './DurationChips.module.css';

type Props = {
  minutes: number;
  fits: (minutes: number) => boolean;
  onChange: (minutes: number) => void;
};

export function DurationChips({ minutes, fits, onChange }: Props) {
  return (
    <fieldset className={classes.group}>
      <legend className={classes.legend}>Length</legend>
      {DURATIONS.map((duration) => (
        <button
          key={duration.minutes}
          type="button"
          className={classes.chip}
          aria-pressed={duration.minutes === minutes}
          disabled={!fits(duration.minutes)}
          onClick={() => onChange(duration.minutes)}
        >
          {duration.label}
        </button>
      ))}
    </fieldset>
  );
}
