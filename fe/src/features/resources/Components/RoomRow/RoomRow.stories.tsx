import type { Meta, StoryObj } from '@storybook/react-vite';
import { RoomRow } from './RoomRow';

const room = {
  id: 1,
  name: 'Demo: meeting room A',
  description: 'Sample room with six seats.',
  opensAt: '08:00',
  closesAt: '18:00',
  active: true,
};

const meta: Meta<typeof RoomRow> = {
  title: 'Resources/RoomRow',
  component: RoomRow,
  args: { room, onEdit: () => undefined, onDelete: () => undefined },
  decorators: [
    (Story) => (
      <ul style={{ listStyle: 'none', margin: 0, padding: 16, maxWidth: 760 }}>
        <Story />
      </ul>
    ),
  ],
};

export default meta;

export const Active: StoryObj<typeof RoomRow> = {};

export const Inactive: StoryObj<typeof RoomRow> = { args: { room: { ...room, active: false, description: '' } } };
