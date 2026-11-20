import { Alert, Button, Group, Modal, Stack, Text } from '@mantine/core';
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
    <Modal.Root opened={booking !== null} onClose={onKeep} centered>
      <Modal.Overlay />
      <Modal.Content>
        <Modal.Body pt="md">
          <Stack gap="md">
            <Group justify="space-between" wrap="nowrap" align="flex-start">
              <Modal.Title fw={700} fz="lg">
                Cancel this booking?
              </Modal.Title>
              <Modal.CloseButton aria-label="Close dialog" />
            </Group>
            {booking && start && end ? (
              <>
                <Text>
                  {booking.resourceName}, {start.format('dddd D MMMM')}, {start.format('HH:mm')} to {end.format('HH:mm')}.
                  The time becomes free for others.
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
          </Stack>
        </Modal.Body>
      </Modal.Content>
    </Modal.Root>
  );
}
