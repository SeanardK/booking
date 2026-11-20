import type { Meta, StoryObj } from '@storybook/react-vite';
import { CancelDialog } from './CancelDialog';

const booking = {
  id: 1,
  resourceId: 1,
  resourceName: 'Demo: meeting room A',
  startsAt: '2099-01-05T01:30:00Z',
  endsAt: '2099-01-05T03:00:00Z',
  status: 'confirmed' as const,
  createdAt: '2098-12-01T00:00:00Z',
};

const meta: Meta<typeof CancelDialog> = {
  title: 'Bookings/CancelDialog',
  component: CancelDialog,
  args: { booking, timezone: 'Asia/Jakarta', busy: false, failure: null, onKeep: () => undefined, onConfirm: () => undefined },
  parameters: { layout: 'centered' },
};

export default meta;

export const Default: StoryObj<typeof CancelDialog> = {};

export const Refused: StoryObj<typeof CancelDialog> = {
  args: { failure: 'A booking that has started cannot be cancelled.' },
};
