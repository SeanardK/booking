import type { Meta, StoryObj } from '@storybook/react-vite';
import { WeekToolbar } from './WeekToolbar';

const meta: Meta<typeof WeekToolbar> = {
  title: 'Calendar/WeekToolbar',
  component: WeekToolbar,
  args: { title: '7 to 13 December', onPrevious: () => undefined, onToday: () => undefined, onNext: () => undefined },
  decorators: [
    (Story) => (
      <div style={{ padding: 16 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;

export const Default: StoryObj<typeof WeekToolbar> = {};

export const Busy: StoryObj<typeof WeekToolbar> = { args: { busy: true } };
