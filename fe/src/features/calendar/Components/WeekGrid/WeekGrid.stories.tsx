import type { Meta, StoryObj } from '@storybook/react-vite';
import { WeekGrid } from './WeekGrid';

const resource = { id: 1, name: 'Demo: meeting room A', description: '', opensAt: '08:00', closesAt: '18:00', active: true };

const days = ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13'];

const meta: Meta<typeof WeekGrid> = {
  title: 'Calendar/WeekGrid',
  component: WeekGrid,
  args: {
    days,
    today: '2026-12-08',
    selectedDay: '2026-12-08',
    onSelectDay: () => undefined,
    resource,
    timezone: 'Asia/Jakarta',
    busy: false,
    draft: { day: '2026-12-08', start: '14:00', end: '15:00' },
    onPick: () => undefined,
    windows: [
      { startsAt: '2026-12-08T01:30:00Z', endsAt: '2026-12-08T03:00:00Z', mine: true, bookingId: 1 },
      { startsAt: '2026-12-07T02:00:00Z', endsAt: '2026-12-07T04:00:00Z', mine: false },
      { startsAt: '2026-12-09T03:00:00Z', endsAt: '2026-12-09T06:00:00Z', mine: false },
      { startsAt: '2026-12-11T08:00:00Z', endsAt: '2026-12-11T10:00:00Z', mine: true, bookingId: 2 },
    ],
  },
  decorators: [
    (Story) => (
      <div style={{ padding: 16 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;

export const Default: StoryObj<typeof WeekGrid> = {};

export const Empty: StoryObj<typeof WeekGrid> = { args: { windows: [] } };

export const Loading: StoryObj<typeof WeekGrid> = { args: { busy: true } };

export const SelectionOverlapsBooking: StoryObj<typeof WeekGrid> = {
  args: { draft: { day: '2026-12-09', start: '11:00', end: '12:30' } },
};
