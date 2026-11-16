import type { Meta, StoryObj } from '@storybook/react-vite';
import { SessionContext, type SessionValue } from '../../hooks/useSession';
import { SignIn } from './SignIn';

const guest: SessionValue = {
  status: 'ready',
  user: null,
  signIn: () => Promise.resolve(),
  register: () => Promise.resolve(),
  signOut: () => Promise.resolve(),
  reload: () => Promise.resolve(),
};

const meta: Meta<typeof SignIn> = {
  title: 'Auth/SignIn',
  component: SignIn,
  decorators: [
    (Story) => (
      <SessionContext.Provider value={guest}>
        <Story />
      </SessionContext.Provider>
    ),
  ],
};

export default meta;

export const Default: StoryObj<typeof SignIn> = {};

export const WrongPassword: StoryObj<typeof SignIn> = {
  decorators: [
    (Story) => (
      <SessionContext.Provider
        value={{
          ...guest,
          signIn: () => Promise.reject(new Error('Email or password is incorrect.')),
        }}
      >
        <Story />
      </SessionContext.Provider>
    ),
  ],
};
