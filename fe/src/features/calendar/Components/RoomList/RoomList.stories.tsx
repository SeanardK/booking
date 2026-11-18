import type { Meta, StoryObj } from '@storybook/react-vite';
import { RoomList } from './RoomList';

const rooms = [
  { id: 1, name: 'Demo: meeting room A', description: '', opensAt: '08:00', closesAt: '18:00', active: true },
  { id: 2, name: 'Demo: meeting room B', description: '', opensAt: '09:00', closesAt: '21:00', active: true },
  { id: 3, name: 'Demo: old room', description: '', opensAt: '07:00', closesAt: '19:00', active: false },
];

const meta: Meta<typeof RoomList> = {
  title: 'Calendar/RoomList',
  component: RoomList,
  args: { rooms, selectedId: 1, onSelect: () => undefined },
  decorators: [
    (Story) => (
      <div style={{ width: 260 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;

export const Default: StoryObj<typeof RoomList> = {};
