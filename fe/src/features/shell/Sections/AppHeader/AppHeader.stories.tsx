import type { Meta, StoryObj } from '@storybook/react-vite';
import { SessionContext } from '@/features/auth';
import { AppHeader } from './AppHeader';

const meta: Meta<typeof AppHeader> = {
  title: 'Shell/AppHeader',
  component: AppHeader,
  decorators: [
    (Story) => (
      <SessionContext.Provider
        value={{
          status: 'ready',
          user: { id: 1, email: 'ana@example.test', name: 'Ana', role: 'user' },
          signIn: () => Promise.resolve(),
          register: () => Promise.resolve(),
          signOut: () => Promise.resolve(),
          reload: () => Promise.resolve(),
        }}
      >
        <div>
          <Story />
        </div>
      </SessionContext.Provider>
    ),
  ],
};

export default meta;

export const Default: StoryObj<typeof AppHeader> = {};
