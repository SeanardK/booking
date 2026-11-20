import type { Meta, StoryObj } from '@storybook/react-vite';
import { BookingItem } from './BookingItem';

const booking = {
  id: 1,
  resourceId: 1,
  resourceName: 'Demo: meeting room A',
  startsAt: '2099-01-05T01:30:00Z',
  endsAt: '2099-01-05T03:00:00Z',
  status: 'confirmed' as const,
  createdAt: '2098-12-01T00:00:00Z',
};

const meta: Meta<typeof BookingItem> = {
  title: 'Bookings/BookingItem',
  component: BookingItem,
  args: { booking, timezone: 'Asia/Jakarta', showPerson: false, onCancel: () => undefined },
  decorators: [
    (Story) => (
      <ul style={{ listStyle: 'none', margin: 0, padding: 16, maxWidth: 760 }}>
        <Story />
      </ul>
    ),
  ],
};

export default meta;

export const Upcoming: StoryObj<typeof BookingItem> = {};

export const WithPerson: StoryObj<typeof BookingItem> = {
  args: { showPerson: true, booking: { ...booking, user: { id: 2, name: 'Demo Ana' } } },
};

export const Cancelled: StoryObj<typeof BookingItem> = { args: { booking: { ...booking, status: 'cancelled' } } };

export const Finished: StoryObj<typeof BookingItem> = {
  args: { booking: { ...booking, startsAt: '2020-01-05T01:30:00Z', endsAt: '2020-01-05T03:00:00Z' } },
};

export const InProgress: StoryObj<typeof BookingItem> = {
  args: { booking: { ...booking, startsAt: '2020-01-05T01:30:00Z', endsAt: '2099-01-05T03:00:00Z' } },
};
