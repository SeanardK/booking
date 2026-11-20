'use client';

import { Alert, Button, Group, Skeleton, Stack, Switch, Tabs, Text, Title } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import Link from 'next/link';
import { useState } from 'react';
import { useSession } from '@/features/auth';
import { toProblem } from '@/lib/api/errors';
import { APP_TIMEZONE } from '@/constants/timezone';
import { BookingItem } from '../../Components/BookingItem';
import { CancelDialog } from '../../Components/CancelDialog';
import { useBookings } from '../../hooks/useBookings';
import { bookingsApi } from '../../services/bookings-api';
import type { Booking, Scope } from '../../types';
import classes from './MyBookings.module.css';

export function MyBookings() {
  const { user } = useSession();
  const isAdmin = user?.role === 'admin';
  const [scope, setScope] = useState<Scope>('upcoming');
  const [everyone, setEveryone] = useState(false);
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState<Booking | null>(null);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const { data, error, loading, reload } = useBookings(scope, everyone, page);

  async function confirm() {
    if (!target) return;
    setBusy(true);
    setFailure(null);
    try {
      await bookingsApi.cancel(target.id);
      setTarget(null);
      notifications.show({ message: `Booking cancelled: ${target.resourceName}` });
      reload();
    } catch (problem) {
      setFailure(toProblem(problem).message);
      reload();
    } finally {
      setBusy(false);
    }
  }

  function changeScope(value: string | null) {
    if (value === 'upcoming' || value === 'past') {
      setScope(value);
      setPage(1);
    }
  }

  const pages = data ? Math.max(1, Math.ceil(data.meta.total / data.meta.limit)) : 1;
  const emptyText = scope === 'upcoming' ? 'No upcoming bookings.' : 'Nothing here yet.';

  const body = (() => {
    if (error) {
      return (
        <Stack mt="md" align="flex-start">
          <Alert color="red" variant="light" w="100%">
            {error.message}
          </Alert>
          <Button variant="default" onClick={reload}>
            Try again
          </Button>
        </Stack>
      );
    }
    if (!data || loading) {
      return (
        <Stack mt="md" gap="sm" aria-busy="true" role="status" aria-label="Loading bookings">
          <Skeleton h={64} />
          <Skeleton h={64} />
          <Skeleton h={64} />
        </Stack>
      );
    }
    if (data.items.length === 0) {
      return (
        <Stack mt="lg" gap="xs" align="flex-start">
          <Text fw={700}>{emptyText}</Text>
          {scope === 'upcoming' ? (
            <Button component={Link} href="/" variant="default">
              Find a room
            </Button>
          ) : null}
        </Stack>
      );
    }
    return (
      <>
        <ul className={classes.list}>
          {data.items.map((booking) => (
            <BookingItem
              key={booking.id}
              booking={booking}
              timezone={APP_TIMEZONE}
              showPerson={everyone}
              onCancel={(item) => {
                setFailure(null);
                setTarget(item);
              }}
            />
          ))}
        </ul>
        {pages > 1 ? (
          <Group justify="space-between" mt="md">
            <Button variant="default" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              Previous
            </Button>
            <Text c="dimmed" fz="sm">
              Page {page} of {pages}
            </Text>
            <Button variant="default" disabled={page >= pages} onClick={() => setPage(page + 1)}>
              Next
            </Button>
          </Group>
        ) : null}
      </>
    );
  })();

  return (
    <main className={classes.page}>
      <Group justify="space-between" align="flex-end">
        <Title order={1} fz={22} fw={800} style={{ letterSpacing: '-0.02em' }}>
          {everyone ? 'All bookings' : 'My bookings'}
        </Title>
        {isAdmin ? (
          <Switch
            label="Show everyone's bookings"
            checked={everyone}
            onChange={(event) => {
              setEveryone(event.currentTarget.checked);
              setPage(1);
            }}
          />
        ) : null}
      </Group>
      <Tabs value={scope} onChange={changeScope} mt="md">
        <Tabs.List>
          <Tabs.Tab value="upcoming">Upcoming</Tabs.Tab>
          <Tabs.Tab value="past">Past and cancelled</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="upcoming">{scope === 'upcoming' ? body : null}</Tabs.Panel>
        <Tabs.Panel value="past">{scope === 'past' ? body : null}</Tabs.Panel>
      </Tabs>
      <CancelDialog
        booking={target}
        timezone={APP_TIMEZONE}
        busy={busy}
        failure={failure}
        onKeep={() => setTarget(null)}
        onConfirm={() => void confirm()}
      />
    </main>
  );
}
