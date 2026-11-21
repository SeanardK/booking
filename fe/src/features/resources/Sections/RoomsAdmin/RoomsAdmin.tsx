'use client';

import { Alert, Button, Group, Skeleton, Stack, Text, Title } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useState } from 'react';
import { Dialog } from '@/components/Dialog';
import { useSession } from '@/features/auth';
import { useLoad } from '@/hooks/useLoad';
import { toProblem } from '@/lib/api/errors';
import type { Resource } from '@/types/resource';
import { RoomForm } from '../../Components/RoomForm';
import { RoomRow } from '../../Components/RoomRow';
import { resourcesApi } from '../../services/resources-api';
import classes from './RoomsAdmin.module.css';

type Editing = Resource | null | undefined;

export function RoomsAdmin() {
  const { user } = useSession();
  const rooms = useLoad(resourcesApi.list, 'rooms');
  const [editing, setEditing] = useState<Editing>(undefined);
  const [removing, setRemoving] = useState<Resource | null>(null);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);

  if (user?.role !== 'admin') {
    return (
      <main className={classes.page}>
        <Title order={1} fz={22} fw={800}>
          Rooms
        </Title>
        <Text c="dimmed" mt="sm">
          Only admins can manage rooms.
        </Text>
      </main>
    );
  }

  async function confirmDelete() {
    if (!removing) return;
    setBusy(true);
    setFailure(null);
    try {
      await resourcesApi.remove(removing.id);
      notifications.show({ message: `Room deleted: ${removing.name}` });
      setRemoving(null);
      rooms.reload();
    } catch (error) {
      setFailure(toProblem(error).message);
    } finally {
      setBusy(false);
    }
  }

  function saved(room: Resource) {
    notifications.show({ message: `Room saved: ${room.name}` });
    setEditing(undefined);
    rooms.reload();
  }

  const body = (() => {
    if (rooms.error) {
      return (
        <Stack mt="md" align="flex-start">
          <Alert color="red" variant="light" w="100%">
            {rooms.error.message}
          </Alert>
          <Button variant="default" onClick={rooms.reload}>
            Try again
          </Button>
        </Stack>
      );
    }
    if (!rooms.data) {
      return (
        <Stack mt="md" gap="sm" role="status" aria-label="Loading rooms">
          <Skeleton h={64} />
          <Skeleton h={64} />
        </Stack>
      );
    }
    if (rooms.data.length === 0) {
      return (
        <Stack mt="lg" gap="xs" align="flex-start">
          <Text fw={700}>No rooms yet.</Text>
          <Text c="dimmed">Add the first room so people can start booking.</Text>
        </Stack>
      );
    }
    return (
      <ul className={classes.list}>
        {rooms.data.map((room) => (
          <RoomRow
            key={room.id}
            room={room}
            onEdit={setEditing}
            onDelete={(item) => {
              setFailure(null);
              setRemoving(item);
            }}
          />
        ))}
      </ul>
    );
  })();

  return (
    <main className={classes.page}>
      <Group justify="space-between" align="center">
        <Title order={1} fz={22} fw={800} style={{ letterSpacing: '-0.02em' }}>
          Rooms
        </Title>
        <Button onClick={() => setEditing(null)}>Add room</Button>
      </Group>
      {body}
      <Dialog
        opened={editing !== undefined}
        title={editing ? 'Edit room' : 'Add room'}
        onClose={() => setEditing(undefined)}
      >
        {editing !== undefined ? (
          <RoomForm
            key={editing?.id ?? 'new'}
            room={editing}
            onSaved={saved}
            onCancel={() => setEditing(undefined)}
          />
        ) : null}
      </Dialog>
      <Dialog opened={removing !== null} title="Delete this room?" onClose={() => setRemoving(null)}>
        {removing ? (
          <>
            <Text>
              {removing.name} disappears from the calendar. A room that has bookings cannot be deleted: turn off
              &quot;Open for booking&quot; instead.
            </Text>
            {failure ? (
              <Alert color="red" variant="light">
                {failure}
              </Alert>
            ) : null}
            <Group justify="flex-end">
              <Button variant="default" onClick={() => setRemoving(null)} data-autofocus>
                Keep room
              </Button>
              <Button color="red" loading={busy} onClick={() => void confirmDelete()}>
                Delete room
              </Button>
            </Group>
          </>
        ) : null}
      </Dialog>
    </main>
  );
}
