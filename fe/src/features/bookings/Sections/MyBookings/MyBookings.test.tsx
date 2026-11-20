import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SessionContext, type SessionValue } from '@/features/auth';
import { renderUi } from '@/test/render';
import { mockApi } from '@/test/server';
import { MyBookings } from './MyBookings';

vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const base: Omit<SessionValue, 'user'> = {
  status: 'ready',
  signIn: () => Promise.resolve(),
  register: () => Promise.resolve(),
  signOut: () => Promise.resolve(),
  reload: () => Promise.resolve(),
};

const person = { id: 1, email: 'ana@example.test', name: 'Ana' };

function show(role: 'user' | 'admin') {
  return renderUi(
    <SessionContext.Provider value={{ ...base, user: { ...person, role } }}>
      <MyBookings />
    </SessionContext.Provider>,
  );
}

const upcoming = {
  id: 11,
  resourceId: 1,
  resourceName: 'Room A',
  startsAt: '2026-12-08T01:30:00Z',
  endsAt: '2026-12-08T03:00:00Z',
  status: 'confirmed',
  createdAt: '2026-12-01T00:00:00Z',
};

const cancelled = { ...upcoming, id: 12, status: 'cancelled', resourceName: 'Room B' };
const finished = { ...upcoming, id: 13, startsAt: '2026-11-20T01:00:00Z', endsAt: '2026-11-20T02:00:00Z', resourceName: 'Room C' };

function reply(items: unknown[], total = items.length) {
  return { body: { message: 'ok', data: items, meta: { page: 1, limit: 20, total } } };
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-02T05:00:00Z') });
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('MyBookings', () => {
  it('lists upcoming bookings in the room timezone', async () => {
    const { calls } = mockApi(() => reply([upcoming]));
    show('user');
    expect(await screen.findByRole('heading', { level: 2, name: 'Room A' })).toBeInTheDocument();
    expect(screen.getByText('Tuesday, 08:30 to 10:00')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'My bookings' })).toBeInTheDocument();
    expect(calls[0].url).toBe('/api/bookings?scope=upcoming&page=1');
    expect(screen.queryByRole('switch')).not.toBeInTheDocument();
  });

  it('shows past and cancelled bookings without a cancel button', async () => {
    const { calls } = mockApi((url) => (url.includes('scope=past') ? reply([cancelled, finished]) : reply([upcoming])));
    show('user');
    await screen.findByText('Room A');
    await userEvent.click(screen.getByRole('tab', { name: 'Past and cancelled' }));
    expect(await screen.findByText('Room B')).toBeInTheDocument();
    expect(screen.getByText('Cancelled')).toBeInTheDocument();
    expect(screen.getByText('Done')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Cancel booking/ })).not.toBeInTheDocument();
    expect(calls.some((call) => call.url === '/api/bookings?scope=past&page=1')).toBe(true);
  });

  it('points to the calendar when nothing is booked', async () => {
    mockApi(() => reply([]));
    show('user');
    expect(await screen.findByText('No upcoming bookings.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Find a room' })).toHaveAttribute('href', '/');
  });

  it('asks before cancelling and lets the user keep the booking', async () => {
    const { calls } = mockApi(() => reply([upcoming]));
    show('user');
    await userEvent.click(await screen.findByRole('button', { name: /Cancel booking: Room A/ }));
    const dialog = await screen.findByRole('dialog', { name: 'Cancel this booking?' });
    expect(within(dialog).getByText(/Room A, Tuesday 8 December, 08:30 to 10:00/)).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Keep booking' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(calls.some((call) => call.url.endsWith('/cancel'))).toBe(false);
  });

  it('cancels, closes the dialog and reloads the list', async () => {
    let listed = 0;
    const { calls } = mockApi((url, init) => {
      if (url === '/api/bookings/11/cancel' && init.method === 'POST') {
        return { body: { message: 'ok', data: { ...upcoming, status: 'cancelled' } } };
      }
      listed += 1;
      return reply(listed === 1 ? [upcoming] : []);
    });
    show('user');
    await userEvent.click(await screen.findByRole('button', { name: /Cancel booking: Room A/ }));
    const dialog = await screen.findByRole('dialog');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel booking' }));
    expect(await screen.findByText('No upcoming bookings.')).toBeInTheDocument();
    expect(calls.some((call) => call.url === '/api/bookings/11/cancel')).toBe(true);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('explains why the server refused to cancel', async () => {
    mockApi((url) =>
      url.endsWith('/cancel')
        ? { status: 409, body: { message: 'A booking that has started cannot be cancelled.', code: 'ERR_CONFLICT' } }
        : reply([upcoming]),
    );
    show('user');
    await userEvent.click(await screen.findByRole('button', { name: /Cancel booking: Room A/ }));
    const dialog = await screen.findByRole('dialog');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel booking' }));
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('A booking that has started cannot be cancelled.');
  });

  it('lets an admin switch to everyone and see who booked', async () => {
    const { calls } = mockApi((url) =>
      url.includes('all=1') ? reply([{ ...upcoming, user: { id: 7, name: 'Bima' } }]) : reply([upcoming]),
    );
    show('admin');
    await userEvent.click(await screen.findByRole('switch', { name: "Show everyone's bookings" }));
    expect(await screen.findByText('Booked by Bima')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'All bookings' })).toBeInTheDocument();
    expect(calls.some((call) => call.url === '/api/bookings?scope=upcoming&page=1&all=1')).toBe(true);
  });

  it('pages through a long list', async () => {
    const { calls } = mockApi((url) => ({
      body: { message: 'ok', data: [upcoming], meta: { page: url.includes('page=2') ? 2 : 1, limit: 20, total: 45 } },
    }));
    show('user');
    expect(await screen.findByText('Page 1 of 3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(await screen.findByText('Page 2 of 3')).toBeInTheDocument();
    expect(calls.some((call) => call.url === '/api/bookings?scope=upcoming&page=2')).toBe(true);
  });

  it('offers a retry when the list fails', async () => {
    let fail = true;
    mockApi(() =>
      fail ? { status: 500, body: { message: 'Something went wrong.', code: 'ERR_INTERNAL' } } : reply([upcoming]),
    );
    show('user');
    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong.');
    fail = false;
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Room A')).toBeInTheDocument();
  });
});
