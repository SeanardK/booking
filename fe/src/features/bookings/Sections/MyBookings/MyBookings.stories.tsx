import type { Meta, StoryObj } from '@storybook/react-vite';
import { SessionContext, type SessionValue } from '@/features/auth';
import { MyBookings } from './MyBookings';

const session: SessionValue = {
  status: 'ready',
  user: { id: 1, email: 'ana@example.test', name: 'Demo Ana', role: 'user' },
  signIn: () => Promise.resolve(),
  register: () => Promise.resolve(),
  signOut: () => Promise.resolve(),
  reload: () => Promise.resolve(),
};

const items = [
  {
    id: 1,
    resourceId: 1,
    resourceName: 'Demo: meeting room A',
    startsAt: '2099-01-05T01:30:00Z',
    endsAt: '2099-01-05T03:00:00Z',
    status: 'confirmed',
    createdAt: '2098-12-01T00:00:00Z',
  },
  {
    id: 2,
    resourceId: 3,
    resourceName: 'Demo: phone booth',
    startsAt: '2099-01-12T04:00:00Z',
    endsAt: '2099-01-12T04:30:00Z',
    status: 'confirmed',
    createdAt: '2098-12-01T00:00:00Z',
  },
];

function stub(list: unknown[]) {
  return (Story: () => React.JSX.Element) => {
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ message: 'ok', data: list, meta: { page: 1, limit: 20, total: list.length } }), {
        headers: { 'Content-Type': 'application/json' },
      });
    return (
      <SessionContext.Provider value={session}>
        <Story />
      </SessionContext.Provider>
    );
  };
}

const meta: Meta<typeof MyBookings> = { title: 'Bookings/MyBookings', component: MyBookings };

export default meta;

export const Default: StoryObj<typeof MyBookings> = { decorators: [stub(items)] };

export const Empty: StoryObj<typeof MyBookings> = { decorators: [stub([])] };
