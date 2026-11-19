import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderUi } from '@/test/render';
import { mockApi } from '@/test/server';
import { Calendar } from './Calendar';

const rooms = [
  { id: 1, name: 'Room A', description: '', opensAt: '08:00', closesAt: '18:00', active: true },
  { id: 2, name: 'Room B', description: '', opensAt: '09:00', closesAt: '21:00', active: true },
];

function availability(id: number, windows: unknown[] = []) {
  return {
    message: 'ok',
    data: { resource: rooms.find((room) => room.id === id), timezone: 'Asia/Jakarta', windows },
  };
}

const mine = { startsAt: '2026-12-03T03:00:00Z', endsAt: '2026-12-03T04:30:00Z', mine: true, bookingId: 1 };
const other = { startsAt: '2026-12-04T06:00:00Z', endsAt: '2026-12-04T07:00:00Z', mine: false };

function api() {
  return mockApi((url) => {
    if (url === '/api/resources') return { body: { message: 'ok', data: rooms } };
    const match = url.match(/^\/api\/resources\/(\d+)\/availability/);
    if (match) return { body: availability(Number(match[1]), match[1] === '1' ? [mine, other] : []) };
    return undefined;
  });
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-02T05:00:00Z') });
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('Calendar', () => {
  it('shows the current week with own and taken bookings', async () => {
    const { calls } = api();
    renderUi(<Calendar />);
    expect(await screen.findByRole('heading', { level: 1, name: '30 November to 6 December' })).toBeInTheDocument();
    const thursday = await screen.findByRole('list', { name: 'Thursday 3 December' });
    await waitFor(() => expect(within(thursday).getByText('Yours')).toBeInTheDocument());
    expect(within(thursday).getByText('10:00 to 11:30')).toBeInTheDocument();
    const friday = screen.getByRole('list', { name: 'Friday 4 December' });
    expect(within(friday).getByText('Taken')).toBeInTheDocument();
    expect(calls.some((call) => call.url.includes('from=2026-11-30&to=2026-12-06'))).toBe(true);
  });

  it('loads the next week when asked', async () => {
    const { calls } = api();
    renderUi(<Calendar />);
    await screen.findByRole('heading', { level: 1, name: '30 November to 6 December' });
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(await screen.findByRole('heading', { level: 1, name: '7 to 13 December' })).toBeInTheDocument();
    await waitFor(() => expect(calls.some((call) => call.url.includes('from=2026-12-07&to=2026-12-13'))).toBe(true));
  });

  it('switches room and uses its opening hours', async () => {
    const { calls } = api();
    renderUi(<Calendar />);
    await screen.findByRole('button', { name: /Room B/ });
    await userEvent.click(screen.getByRole('button', { name: /Room B/ }));
    await waitFor(() => expect(calls.some((call) => call.url.startsWith('/api/resources/2/availability'))).toBe(true));
    expect(screen.getByRole('button', { name: /Room B/ })).toHaveAttribute('aria-pressed', 'true');
    expect((await screen.findAllByText('20:00')).length).toBeGreaterThan(0);
    expect(screen.queryAllByText('08:00')).toHaveLength(0);
  });

  it('turns a click on a free slot into a draft and books it', async () => {
    const { calls } = mockApi((url, init) => {
      if (url === '/api/resources') return { body: { message: 'ok', data: rooms } };
      if (url === '/api/bookings' && init.method === 'POST') {
        return {
          status: 201,
          body: {
            message: 'ok',
            data: { id: 9, resourceId: 1, resourceName: 'Room A', startsAt: '', endsAt: '', status: 'confirmed', createdAt: '' },
          },
        };
      }
      const match = url.match(/^\/api\/resources\/(\d+)\/availability/);
      if (match) return { body: availability(Number(match[1]), [mine, other]) };
      return undefined;
    });
    renderUi(<Calendar />);
    const friday = await screen.findByRole('list', { name: 'Friday 4 December' });
    fireEvent.click(friday, { clientY: 28 * 12 });
    expect(await screen.findByText('Fri 4 December, 14:00 to 15:00')).toBeInTheDocument();
    expect(within(friday).getByText('14:00 to 15:00')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Book this time' }));
    expect(await screen.findByRole('heading', { name: 'Booked' })).toBeInTheDocument();
    const post = calls.find((call) => call.url === '/api/bookings')!;
    expect(JSON.parse(String(post.init.body))).toEqual({
      resourceId: 1,
      startsAt: '2026-12-04T14:00:00+07:00',
      endsAt: '2026-12-04T15:00:00+07:00',
    });
  });

  it('ignores a click on a booked slot', async () => {
    api();
    renderUi(<Calendar />);
    const friday = await screen.findByRole('list', { name: 'Friday 4 December' });
    const taken = await within(friday).findByText('Taken');
    fireEvent.click(taken, { clientY: 28 * 4 });
    expect(screen.queryByText(/Fri 4 December/)).not.toBeInTheDocument();
  });

  it('explains an empty room list', async () => {
    mockApi(() => ({ body: { message: 'ok', data: [] } }));
    renderUi(<Calendar />);
    expect(await screen.findByText('No rooms to book yet')).toBeInTheDocument();
  });

  it('offers a retry when rooms fail to load', async () => {
    let fail = true;
    mockApi((url) => {
      if (url !== '/api/resources') return { body: availability(1) };
      if (fail) return { status: 500, body: { message: 'Something went wrong.', code: 'ERR_INTERNAL' } };
      return { body: { message: 'ok', data: rooms } };
    });
    renderUi(<Calendar />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong.');
    fail = false;
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('button', { name: /Room A/ })).toBeInTheDocument();
  });
});
