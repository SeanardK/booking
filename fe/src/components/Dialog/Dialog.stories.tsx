import { Button, Text } from '@mantine/core';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Dialog } from './Dialog';

const meta: Meta<typeof Dialog> = {
  title: 'Components/Dialog',
  component: Dialog,
  args: {
    opened: true,
    title: 'Delete this room?',
    onClose: () => undefined,
    children: (
      <>
        <Text>Rooms with bookings cannot be deleted. Deactivate them instead.</Text>
        <Button data-autofocus>Keep room</Button>
      </>
    ),
  },
};

export default meta;

export const Default: StoryObj<typeof Dialog> = {};
