import type { Meta, StoryObj } from '@storybook/react-vite';
import { SessionContext, type SessionValue } from '@/features/auth';
import { RoomsAdmin } from './RoomsAdmin';

const admin: SessionValue = {
  status: 'ready',
  user: { id: 1, email: 'admin@example.test', name: 'Demo Admin', role: 'admin' },
  signIn: () => Promise.resolve(),
  register: () => Promise.resolve(),
  signOut: () => Promise.resolve(),
  reload: () => Promise.resolve(),
};

const rooms = [
  { id: 1, name: 'Demo: meeting room A', description: 'Sample room with six seats.', opensAt: '08:00', closesAt: '18:00', active: true },
  { id: 2, name: 'Demo: old room', description: '', opensAt: '09:00', closesAt: '21:00', active: false },
];

function stub(list: unknown[], session: SessionValue = admin) {
  return (Story: () => React.JSX.Element) => {
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ message: 'ok', data: list }), { headers: { 'Content-Type': 'application/json' } });
    return (
      <SessionContext.Provider value={session}>
        <Story />
      </SessionContext.Provider>
    );
  };
}

const meta: Meta<typeof RoomsAdmin> = { title: 'Resources/RoomsAdmin', component: RoomsAdmin };

export default meta;

export const Default: StoryObj<typeof RoomsAdmin> = { decorators: [stub(rooms)] };

export const Empty: StoryObj<typeof RoomsAdmin> = { decorators: [stub([])] };

export const NotAdmin: StoryObj<typeof RoomsAdmin> = {
  decorators: [stub([], { ...admin, user: { id: 2, email: 'u@example.test', name: 'Demo Ana', role: 'user' } })],
};
