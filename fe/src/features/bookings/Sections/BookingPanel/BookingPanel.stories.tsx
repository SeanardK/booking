import type { Meta, StoryObj } from '@storybook/react-vite';
import { BookingPanel } from './BookingPanel';

const meta: Meta<typeof BookingPanel> = {
  title: 'Bookings/BookingPanel',
  component: BookingPanel,
  args: {
    room: { id: 1, name: 'Demo: meeting room A', opensAt: '08:00', closesAt: '18:00' },
    draft: { day: '2030-01-08', start: '14:00', end: '15:00' },
    taken: [],
    timezone: 'Asia/Jakarta',
    onDraftChange: () => undefined,
    onSettled: () => undefined,
  },
  decorators: [
    (Story) => (
      <div style={{ width: 320 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;

export const Default: StoryObj<typeof BookingPanel> = {};

export const Overlapping: StoryObj<typeof BookingPanel> = {
  args: { taken: [{ startsAt: '2030-01-08T07:00:00Z', endsAt: '2030-01-08T08:00:00Z' }] },
};

export const InThePast: StoryObj<typeof BookingPanel> = {
  args: { draft: { day: '2020-01-08', start: '09:00', end: '10:00' } },
};
