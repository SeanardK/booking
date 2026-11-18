import { VisuallyHidden } from '@mantine/core';
import { dayjs } from '@/lib/dayjs';
import { ROW_HEIGHT } from '../../constants';
import type { Resource, TakenWindow } from '../../types';
import { hourMarks, openRange, place, windowText } from '../../utils/grid';
import { dayLabel } from '../../utils/week';
import classes from './WeekGrid.module.css';

type Props = {
  days: string[];
  today: string;
  selectedDay: string;
  onSelectDay: (day: string) => void;
  resource: Resource;
  windows: TakenWindow[];
  timezone: string;
  busy: boolean;
};

export function WeekGrid({ days, today, selectedDay, onSelectDay, resource, windows, timezone, busy }: Props) {
  const { open, close } = openRange(resource.opensAt, resource.closesAt);
  const height = ((close - open) / 30) * ROW_HEIGHT;

  return (
    <>
      <div className={classes.strip} role="group" aria-label="Day">
        {days.map((day) => (
          <button
            key={day}
            type="button"
            className={classes.day}
            aria-pressed={day === selectedDay}
            onClick={() => onSelectDay(day)}
          >
            <VisuallyHidden>{dayLabel(day)}</VisuallyHidden>
            <span aria-hidden="true">
              {dayjs(day).format('ddd')}
              <b>{dayjs(day).date()}</b>
            </span>
          </button>
        ))}
      </div>
      <div className={classes.week} aria-busy={busy}>
        <div className={classes.corner} />
        {days.map((day) => (
          <div key={day} className={classes.head} data-today={day === today} aria-hidden="true">
            {dayjs(day).format('ddd')}
            <b>{dayjs(day).date()}</b>
          </div>
        ))}
        <ul className={classes.times} aria-hidden="true">
          {hourMarks(open, close).map((mark) => (
            <li key={mark}>{mark}</li>
          ))}
        </ul>
        {days.map((day) => {
          const placed = windows.flatMap((window) => {
            const spot = place(window, day, timezone, open, close);
            return spot ? [{ window, spot }] : [];
          });
          return (
            <ul
              key={day}
              className={classes.col}
              style={{ height }}
              data-past={day < today}
              data-selected={day === selectedDay}
              aria-label={dayLabel(day)}
            >
              {placed.length === 0 ? (
                <li>
                  <VisuallyHidden>Nothing booked</VisuallyHidden>
                </li>
              ) : null}
              {placed.map(({ window, spot }) => (
                <li
                  key={window.startsAt}
                  className={classes.slot}
                  data-kind={window.mine ? 'mine' : 'taken'}
                  style={{ top: spot.top, height: spot.height }}
                >
                  {window.mine ? 'Yours' : 'Taken'}
                  <small>
                    <VisuallyHidden>, </VisuallyHidden>
                    {windowText(window, timezone)}
                  </small>
                </li>
              ))}
            </ul>
          );
        })}
      </div>
    </>
  );
}
