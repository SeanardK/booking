import type { Meta, StoryObj } from '@storybook/react-vite';
import { SessionContext, type SessionValue } from '@/features/auth';
import { AppHeader } from './AppHeader';

const session = (role: 'user' | 'admin'): SessionValue => ({
  status: 'ready',
  user: { id: 1, email: 'ana@example.test', name: 'Ana', role },
  signIn: () => Promise.resolve(),
  register: () => Promise.resolve(),
  signOut: () => Promise.resolve(),
  reload: () => Promise.resolve(),
});

const meta: Meta<typeof AppHeader> = { title: 'Shell/AppHeader', component: AppHeader };

export default meta;

export const User: StoryObj<typeof AppHeader> = {
  decorators: [
    (Story) => (
      <SessionContext.Provider value={session('user')}>
        <Story />
      </SessionContext.Provider>
    ),
  ],
};

export const Admin: StoryObj<typeof AppHeader> = {
  decorators: [
    (Story) => (
      <SessionContext.Provider value={session('admin')}>
        <Story />
      </SessionContext.Provider>
    ),
  ],
};
