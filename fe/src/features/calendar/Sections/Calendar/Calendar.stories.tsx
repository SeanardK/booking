import type { Meta, StoryObj } from '@storybook/react-vite';
import { Calendar } from './Calendar';

const rooms = [
  { id: 1, name: 'Demo: meeting room A', description: '', opensAt: '08:00', closesAt: '18:00', active: true },
  { id: 2, name: 'Demo: meeting room B', description: '', opensAt: '09:00', closesAt: '21:00', active: true },
];

function reply(data: unknown, status = 200) {
  return new Response(JSON.stringify({ message: 'ok', data }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function stub(roomList: unknown[]) {
  return (Story: () => React.JSX.Element) => {
    globalThis.fetch = async (input) => {
      const url = String(input);
      if (url === '/api/resources') return reply(roomList);
      const id = Number(url.match(/resources\/(\d+)/)?.[1] ?? 1);
      return reply({ resource: rooms.find((room) => room.id === id) ?? rooms[0], timezone: 'Asia/Jakarta', windows: [] });
    };
    return <Story />;
  };
}

const meta: Meta<typeof Calendar> = { title: 'Calendar/Calendar', component: Calendar };

export default meta;

export const Default: StoryObj<typeof Calendar> = { decorators: [stub(rooms)] };

export const NoRooms: StoryObj<typeof Calendar> = { decorators: [stub([])] };
