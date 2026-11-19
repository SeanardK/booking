'use client';

import { Alert, Button, Select, Stack, Text, TextInput, Title } from '@mantine/core';
import { useState } from 'react';
import { toProblem } from '@/lib/api/errors';
import { addDays, shortDayLabel, today, toOffsetIso } from '@/utils/dates';
import { DurationChips } from '../../Components/DurationChips';
import { MAX_DAYS_AHEAD } from '../../constants';
import { bookingsApi } from '../../services/bookings-api';
import type { Booking, Draft, Hours, Interval } from '../../types';
import {
  durationOf,
  endOptions,
  fitsDuration,
  initialDraft,
  isPast,
  overlaps,
  startOptions,
  withDuration,
  withStart,
} from '../../utils/draft';
import classes from './BookingPanel.module.css';

type Props = {
  room: Hours & { id: number; name: string };
  draft: Draft;
  taken: Interval[];
  timezone: string;
  onDraftChange: (draft: Draft) => void;
  onSettled: () => void;
};

export function BookingPanel({ room, draft, taken, timezone, onDraftChange, onSettled }: Props) {
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string[]>([]);
  const [booked, setBooked] = useState<Booking | null>(null);

  const first = today(timezone);
  const conflict = overlaps(draft, taken, timezone);
  const past = isPast(draft, timezone);
  const problem = past ? 'That time has already passed.' : conflict ? 'That time overlaps an existing booking.' : null;
  const summary = `${shortDayLabel(draft.day)}, ${draft.start} to ${draft.end}`;

  async function submit() {
    setBusy(true);
    setFailure([]);
    try {
      const result = await bookingsApi.create(
        room.id,
        toOffsetIso(draft.day, draft.start, timezone),
        toOffsetIso(draft.day, draft.end, timezone),
      );
      setBooked(result);
      onSettled();
    } catch (error) {
      const found = toProblem(error);
      const details = Object.values(found.fields);
      setFailure(details.length > 0 ? details : [found.message]);
      onSettled();
    } finally {
      setBusy(false);
    }
  }

  if (booked) {
    return (
      <aside className={classes.panel} aria-label="Booking">
        <Stack gap="sm" role="status">
          <Title order={2} fz={15}>
            Booked
          </Title>
          <div className={classes.summary}>
            <strong>{booked.resourceName}</strong>
            <Text c="dimmed">{summary}</Text>
          </div>
          <Text c="dimmed" fz="sm">
            It shows in your calendar and under My bookings.
          </Text>
        </Stack>
        <Button
          variant="default"
          onClick={() => {
            setBooked(null);
            onDraftChange(initialDraft(room, timezone));
          }}
        >
          Book another time
        </Button>
      </aside>
    );
  }

  return (
    <aside className={classes.panel} aria-label="Booking">
      <div>
        <Title order={2} fz={15}>
          New booking
        </Title>
        <Text c="dimmed" fz="sm" mt={4}>
          Pick a free time in the calendar, or set it here.
        </Text>
      </div>
      {failure.length > 0 ? (
        <Alert color="red" variant="light">
          {failure.map((line) => (
            <div key={line}>{line}</div>
          ))}
        </Alert>
      ) : null}
      <TextInput
        type="date"
        label="Date"
        value={draft.day}
        min={first}
        max={addDays(first, MAX_DAYS_AHEAD)}
        onChange={(event) => {
          const day = event.currentTarget.value;
          if (day) onDraftChange({ ...draft, day });
        }}
      />
      <div className={classes.two}>
        <Select
          label="From"
          data={startOptions(room)}
          value={draft.start}
          allowDeselect={false}
          onChange={(value) => value && onDraftChange(withStart(draft, value, room))}
        />
        <Select
          label="To"
          data={endOptions(room, draft.start)}
          value={draft.end}
          allowDeselect={false}
          onChange={(value) => value && onDraftChange({ ...draft, end: value })}
        />
      </div>
      <DurationChips
        minutes={durationOf(draft)}
        fits={(minutes) => fitsDuration(draft, minutes, room)}
        onChange={(minutes) => onDraftChange(withDuration(draft, minutes))}
      />
      <div className={classes.summary}>
        <strong>{room.name}</strong>
        <Text c="dimmed">{summary}</Text>
        {problem ? (
          <Text c="red.4" fz="sm" mt={6}>
            {problem}
          </Text>
        ) : null}
      </div>
      <Button onClick={() => void submit()} loading={busy} disabled={problem !== null}>
        Book this time
      </Button>
    </aside>
  );
}
