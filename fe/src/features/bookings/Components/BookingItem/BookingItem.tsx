import { Badge, Button, Group, Text } from '@mantine/core';
import type { ReactNode } from 'react';
import { dayjs } from '@/lib/dayjs';
import { inZone } from '@/utils/dates';
import type { Booking } from '../../types';
import classes from './BookingItem.module.css';

type Props = {
  booking: Booking;
  timezone: string;
  showPerson: boolean;
  onCancel: (booking: Booking) => void;
};

export function BookingItem({ booking, timezone, showPerson, onCancel }: Props) {
  const start = inZone(booking.startsAt, timezone);
  const end = inZone(booking.endsAt, timezone);
  const cancelled = booking.status === 'cancelled';
  const started = !dayjs(booking.startsAt).isAfter(dayjs());
  const finished = !dayjs(booking.endsAt).isAfter(dayjs());

  let action: ReactNode;
  if (cancelled) {
    action = <Badge color="gray" variant="light">Cancelled</Badge>;
  } else if (finished) {
    action = <Badge color="gray" variant="light">Done</Badge>;
  } else if (started) {
    action = <Badge color="teal" variant="light">In progress</Badge>;
  } else {
    action = (
      <Button
        variant="default"
        className={classes.cancel}
        onClick={() => onCancel(booking)}
        aria-label={`Cancel booking: ${booking.resourceName}, ${start.format('D MMMM')}, ${start.format('HH:mm')}`}
      >
        Cancel booking
      </Button>
    );
  }

  return (
    <li className={`${classes.item} ${cancelled ? classes.cancelled : ''}`}>
      <div className={classes.date}>
        <span className={classes.day}>{start.date()}</span>
        {start.format('MMM')}
      </div>
      <div>
        <h2 className={classes.name}>{booking.resourceName}</h2>
        <Text className={classes.when} c="dimmed">
          {start.format('dddd')}, {start.format('HH:mm')} to {end.format('HH:mm')}
        </Text>
        {showPerson && booking.user ? (
          <Group gap={6}>
            <Text fz="sm" c="dimmed">
              Booked by {booking.user.name}
            </Text>
          </Group>
        ) : null}
      </div>
      <div className={classes.action}>{action}</div>
    </li>
  );
}
