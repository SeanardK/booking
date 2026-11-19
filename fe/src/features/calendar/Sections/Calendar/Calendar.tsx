'use client';

import { Alert, Button, Loader, Stack, Text } from '@mantine/core';
import { useState } from 'react';
import { BookingPanel, initialDraft, pickDraft, type Draft } from '@/features/bookings';
import { useLoad } from '@/hooks/useLoad';
import { addDays, today } from '@/utils/dates';
import { Legend } from '../../Components/Legend';
import { RoomList } from '../../Components/RoomList';
import { WeekGrid } from '../../Components/WeekGrid';
import { WeekToolbar } from '../../Components/WeekToolbar';
import { DEFAULT_TIMEZONE } from '../../constants';
import { useAvailability } from '../../hooks/useAvailability';
import { calendarApi } from '../../services/calendar-api';
import { rangeLabel, startOfWeek, weekDays } from '../../utils/week';
import classes from './Calendar.module.css';

export function Calendar() {
  const rooms = useLoad(calendarApi.resources, 'resources');
  const [roomId, setRoomId] = useState<number | null>(null);
  const [weekStart, setWeekStart] = useState(() => startOfWeek(today(DEFAULT_TIMEZONE)));
  const [pickedDay, setPickedDay] = useState(() => today(DEFAULT_TIMEZONE));
  const [draft, setDraft] = useState<Draft | null>(null);

  const list = rooms.data ?? [];
  const selected = list.find((room) => room.id === roomId) ?? list[0] ?? null;
  const days = weekDays(weekStart);
  const timezone = DEFAULT_TIMEZONE;
  const now = today(timezone);
  const selectedDay = days.includes(pickedDay) ? pickedDay : days[0];
  const { availability, loading, error, reload } = useAvailability(selected?.id ?? null, days[0], days[6]);
  const room = availability?.resource ?? selected;
  const windows = availability?.windows ?? [];
  const activeDraft = selected ? (draft ?? initialDraft(selected, timezone)) : null;

  function showDay(day: string) {
    setPickedDay(day);
    setWeekStart(startOfWeek(day));
  }

  function changeDraft(next: Draft) {
    setDraft(next);
    if (next.day !== activeDraft?.day) showDay(next.day);
  }

  function chooseRoom(id: number) {
    setRoomId(id);
    setDraft(null);
  }

  function pick(day: string, minutes: number) {
    if (!selected) return;
    const next = pickDraft(day, minutes, selected, windows, timezone);
    if (next) {
      setDraft(next);
      setPickedDay(day);
    }
  }

  if (rooms.error) {
    return (
      <Stack p="lg">
        <Alert color="red" variant="light">
          {rooms.error.message}
        </Alert>
        <Button variant="default" onClick={rooms.reload} w="fit-content">
          Try again
        </Button>
      </Stack>
    );
  }

  if (!rooms.data) {
    return (
      <Stack align="center" p="xl">
        <Loader size="sm" role="status" aria-label="Loading rooms" />
      </Stack>
    );
  }

  if (!selected || !room || !activeDraft) {
    return (
      <Stack p="xl" maw={520}>
        <Text fw={700}>No rooms to book yet</Text>
        <Text c="dimmed">An admin needs to add a room before anyone can book.</Text>
      </Stack>
    );
  }

  return (
    <div className={classes.layout}>
      <RoomList rooms={list} selectedId={selected.id} onSelect={chooseRoom} />
      <main className={classes.main}>
        <WeekToolbar
          title={rangeLabel(weekStart)}
          busy={loading}
          onPrevious={() => setWeekStart((current) => addDays(current, -7))}
          onToday={() => showDay(now)}
          onNext={() => setWeekStart((current) => addDays(current, 7))}
        />
        {error ? (
          <Alert color="red" variant="light" mb="sm">
            <Stack gap="xs" align="flex-start">
              {error.message}
              <Button variant="default" size="xs" onClick={reload}>
                Try again
              </Button>
            </Stack>
          </Alert>
        ) : null}
        <Legend timezone={availability?.timezone ?? timezone} />
        <WeekGrid
          days={days}
          today={now}
          selectedDay={selectedDay}
          onSelectDay={setPickedDay}
          resource={room}
          windows={windows}
          timezone={availability?.timezone ?? timezone}
          busy={loading}
          draft={activeDraft}
          onPick={pick}
        />
      </main>
      <BookingPanel
        key={selected.id}
        room={selected}
        draft={activeDraft}
        taken={windows}
        timezone={timezone}
        onDraftChange={changeDraft}
        onSettled={reload}
      />
    </div>
  );
}
