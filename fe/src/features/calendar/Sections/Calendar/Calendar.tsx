'use client';

import { Alert, Button, Loader, Stack, Text } from '@mantine/core';
import { useState } from 'react';
import { useLoad } from '@/hooks/useLoad';
import { Legend } from '../../Components/Legend';
import { RoomList } from '../../Components/RoomList';
import { WeekGrid } from '../../Components/WeekGrid';
import { WeekToolbar } from '../../Components/WeekToolbar';
import { DEFAULT_TIMEZONE } from '../../constants';
import { useAvailability } from '../../hooks/useAvailability';
import { calendarApi } from '../../services/calendar-api';
import { addDays, rangeLabel, startOfWeek, today, weekDays } from '../../utils/week';
import classes from './Calendar.module.css';

export function Calendar() {
  const rooms = useLoad(calendarApi.resources, 'resources');
  const [roomId, setRoomId] = useState<number | null>(null);
  const [weekStart, setWeekStart] = useState(() => startOfWeek(today(DEFAULT_TIMEZONE)));
  const [pickedDay, setPickedDay] = useState(() => today(DEFAULT_TIMEZONE));

  const list = rooms.data ?? [];
  const selected = list.find((room) => room.id === roomId) ?? list[0] ?? null;
  const days = weekDays(weekStart);
  const timezone = DEFAULT_TIMEZONE;
  const now = today(timezone);
  const selectedDay = days.includes(pickedDay) ? pickedDay : days[0];
  const { availability, loading, error, reload } = useAvailability(selected?.id ?? null, days[0], days[6]);

  function move(amount: number) {
    setWeekStart((current) => addDays(current, amount));
  }

  function goToday() {
    setWeekStart(startOfWeek(now));
    setPickedDay(now);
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

  if (!selected) {
    return (
      <Stack p="xl" maw={520}>
        <Text fw={700}>No rooms to book yet</Text>
        <Text c="dimmed">An admin needs to add a room before anyone can book.</Text>
      </Stack>
    );
  }

  return (
    <div className={classes.layout}>
      <RoomList rooms={list} selectedId={selected.id} onSelect={setRoomId} />
      <main className={classes.main}>
        <WeekToolbar
          title={rangeLabel(weekStart)}
          busy={loading}
          onPrevious={() => move(-7)}
          onToday={goToday}
          onNext={() => move(7)}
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
          resource={availability?.resource ?? selected}
          windows={availability?.windows ?? []}
          timezone={availability?.timezone ?? timezone}
          busy={loading}
        />
      </main>
    </div>
  );
}
