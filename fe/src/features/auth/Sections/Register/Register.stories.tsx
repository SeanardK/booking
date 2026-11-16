import type { Meta, StoryObj } from '@storybook/react-vite';
import { SessionContext, type SessionValue } from '../../hooks/useSession';
import { Register } from './Register';

const guest: SessionValue = {
  status: 'ready',
  user: null,
  signIn: () => Promise.resolve(),
  register: () => Promise.resolve(),
  signOut: () => Promise.resolve(),
  reload: () => Promise.resolve(),
};

const meta: Meta<typeof Register> = {
  title: 'Auth/Register',
  component: Register,
  decorators: [
    (Story) => (
      <SessionContext.Provider value={guest}>
        <Story />
      </SessionContext.Provider>
    ),
  ],
};

export default meta;

export const Default: StoryObj<typeof Register> = {};
