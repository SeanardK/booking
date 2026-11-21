import type { Meta, StoryObj } from '@storybook/react-vite';
import { RoomForm } from './RoomForm';

const meta: Meta<typeof RoomForm> = {
  title: 'Resources/RoomForm',
  component: RoomForm,
  args: { room: null, onSaved: () => undefined, onCancel: () => undefined },
  decorators: [
    (Story) => (
      <div style={{ padding: 16, maxWidth: 440 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;

export const Create: StoryObj<typeof RoomForm> = {};

export const Edit: StoryObj<typeof RoomForm> = {
  args: {
    room: {
      id: 1,
      name: 'Demo: meeting room A',
      description: 'Sample room with six seats.',
      opensAt: '08:00',
      closesAt: '18:00',
      active: false,
    },
  },
};
