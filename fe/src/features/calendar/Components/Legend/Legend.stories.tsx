import type { Meta, StoryObj } from '@storybook/react-vite';
import { Legend } from './Legend';

const meta: Meta<typeof Legend> = {
  title: 'Calendar/Legend',
  component: Legend,
  args: { timezone: 'Asia/Jakarta' },
  decorators: [
    (Story) => (
      <div style={{ padding: 16 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;

export const Default: StoryObj<typeof Legend> = {};
