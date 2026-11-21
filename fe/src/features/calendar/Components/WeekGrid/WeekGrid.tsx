import { VisuallyHidden } from '@mantine/core';
import { overlaps } from '@/features/bookings';
import { dayjs } from '@/lib/dayjs';
import { ROW_HEIGHT, SLOT_MINUTES } from '../../constants';
import type { Resource } from '@/types/resource';
import type { TakenWindow } from '../../types';
import { hourMarks, openRange, place, windowText } from '../../utils/grid';
import { dayLabel, minutesOfClock } from '@/utils/dates';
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
  draft: { day: string; start: string; end: string };
  onPick: (day: string, minutes: number) => void;
};

export function WeekGrid({ days, today, selectedDay, onSelectDay, resource, windows, timezone, busy, draft, onPick }: Props) {
  const { open, close } = openRange(resource.opensAt, resource.closesAt);
  const height = ((close - open) / 30) * ROW_HEIGHT;
  const clash = overlaps(draft, windows, timezone);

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
              onClick={(event) => {
                if ((event.target as HTMLElement).closest('li[data-kind]')) return;
                const box = event.currentTarget.getBoundingClientRect();
                const row = Math.floor((event.clientY - box.top) / ROW_HEIGHT);
                onPick(day, open + row * SLOT_MINUTES);
              }}
            >
              {placed.length === 0 && draft.day !== day ? (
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
              {draft.day === day ? (
                <li
                  className={classes.slot}
                  data-kind="pick"
                  data-clash={clash}
                  style={{
                    top: ((minutesOfClock(draft.start) - open) / SLOT_MINUTES) * ROW_HEIGHT,
                    height: ((minutesOfClock(draft.end) - minutesOfClock(draft.start)) / SLOT_MINUTES) * ROW_HEIGHT,
                  }}
                >
                  {clash ? (
                    <VisuallyHidden>Your selection overlaps a booking</VisuallyHidden>
                  ) : (
                    <>
                      <VisuallyHidden>Your selection, </VisuallyHidden>
                      {draft.start} to {draft.end}
                    </>
                  )}
                </li>
              ) : null}
            </ul>
          );
        })}
      </div>
    </>
  );
}
