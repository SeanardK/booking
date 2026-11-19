import type { Meta, StoryObj } from '@storybook/react-vite';
import { DurationChips } from './DurationChips';

const meta: Meta<typeof DurationChips> = {
  title: 'Bookings/DurationChips',
  component: DurationChips,
  args: { minutes: 60, fits: () => true, onChange: () => undefined },
  decorators: [
    (Story) => (
      <div style={{ padding: 16 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;

export const Default: StoryObj<typeof DurationChips> = {};

export const NearClosing: StoryObj<typeof DurationChips> = { args: { minutes: 30, fits: (minutes) => minutes <= 60 } };
