import { Alert, Button, Group, Text } from '@mantine/core';
import { Dialog } from '@/components/Dialog';
import { inZone } from '@/utils/dates';
import type { Booking } from '../../types';

type Props = {
  booking: Booking | null;
  timezone: string;
  busy: boolean;
  failure: string | null;
  onKeep: () => void;
  onConfirm: () => void;
};

export function CancelDialog({ booking, timezone, busy, failure, onKeep, onConfirm }: Props) {
  const start = booking ? inZone(booking.startsAt, timezone) : null;
  const end = booking ? inZone(booking.endsAt, timezone) : null;
  return (
    <Dialog opened={booking !== null} title="Cancel this booking?" onClose={onKeep}>
      {booking && start && end ? (
        <>
          <Text>
            {booking.resourceName}, {start.format('dddd D MMMM')}, {start.format('HH:mm')} to {end.format('HH:mm')}. The
            time becomes free for others.
          </Text>
          {failure ? (
            <Alert color="red" variant="light">
              {failure}
            </Alert>
          ) : null}
          <Group justify="flex-end">
            <Button variant="default" onClick={onKeep} data-autofocus>
              Keep booking
            </Button>
            <Button color="red" loading={busy} onClick={onConfirm}>
              Cancel booking
            </Button>
          </Group>
        </>
      ) : null}
    </Dialog>
  );
}
