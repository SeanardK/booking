'use client';

import { Alert, Button, Group, Select, Stack, Switch, Textarea, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { useState } from 'react';
import { toProblem } from '@/lib/api/errors';
import type { Resource } from '@/types/resource';
import { resourcesApi } from '../../services/resources-api';
import type { RoomInput } from '../../types';
import { HOUR_OPTIONS } from '../../utils/hours';

type Props = {
  room: Resource | null;
  onSaved: (room: Resource) => void;
  onCancel: () => void;
};

export function RoomForm({ room, onSaved, onCancel }: Props) {
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const form = useForm<RoomInput>({
    initialValues: {
      name: room?.name ?? '',
      description: room?.description ?? '',
      opensAt: room?.opensAt ?? '08:00',
      closesAt: room?.closesAt ?? '18:00',
      active: room?.active ?? true,
    },
    validate: {
      name: (value) => (value.trim().length >= 1 && value.trim().length <= 100 ? null : 'Use 1 to 100 characters.'),
      description: (value) => (value.length <= 500 ? null : 'Use at most 500 characters.'),
      closesAt: (value, values) => (value > values.opensAt ? null : 'Closing must be after opening.'),
    },
  });

  async function submit(values: RoomInput) {
    setBusy(true);
    setFailure(null);
    const input = { ...values, name: values.name.trim(), description: values.description.trim() };
    try {
      const saved = room ? await resourcesApi.update(room.id, input) : await resourcesApi.create(input);
      onSaved(saved);
    } catch (error) {
      const problem = toProblem(error);
      form.setErrors(problem.fields);
      setFailure(Object.keys(problem.fields).length === 0 ? problem.message : null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={form.onSubmit(submit)} noValidate>
      <Stack gap="sm">
        {failure ? (
          <Alert color="red" variant="light">
            {failure}
          </Alert>
        ) : null}
        <TextInput label="Name" required data-autofocus {...form.getInputProps('name')} />
        <Textarea label="Description" autosize minRows={2} maxRows={5} {...form.getInputProps('description')} />
        <Group grow align="flex-start">
          <Select
            label="Opens"
            data={HOUR_OPTIONS}
            allowDeselect={false}
            {...form.getInputProps('opensAt')}
          />
          <Select
            label="Closes"
            data={HOUR_OPTIONS}
            allowDeselect={false}
            {...form.getInputProps('closesAt')}
          />
        </Group>
        <Switch
          label="Open for booking"
          description="Turn off to hide the room from the calendar without deleting it."
          {...form.getInputProps('active', { type: 'checkbox' })}
        />
        <Group justify="flex-end" mt="xs">
          <Button variant="default" onClick={onCancel}>
            Discard
          </Button>
          <Button type="submit" loading={busy}>
            {room ? 'Save room' : 'Add room'}
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
