import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SessionContext, type SessionValue } from '@/features/auth';
import { renderUi } from '@/test/render';
import { mockApi } from '@/test/server';
import { RoomsAdmin } from './RoomsAdmin';

const base: Omit<SessionValue, 'user'> = {
  status: 'ready',
  signIn: () => Promise.resolve(),
  register: () => Promise.resolve(),
  signOut: () => Promise.resolve(),
  reload: () => Promise.resolve(),
};

function show(role: 'user' | 'admin' = 'admin') {
  return renderUi(
    <SessionContext.Provider value={{ ...base, user: { id: 1, email: 'a@example.test', name: 'Ana', role } }}>
      <RoomsAdmin />
    </SessionContext.Provider>,
  );
}

const a = { id: 1, name: 'Room A', description: 'Six seats', opensAt: '08:00', closesAt: '18:00', active: true };
const b = { id: 2, name: 'Room B', description: '', opensAt: '09:00', closesAt: '21:00', active: false };

function ok(data: unknown, status = 200) {
  return { status, body: { message: 'ok', data } };
}

afterEach(() => vi.restoreAllMocks());

describe('RoomsAdmin', () => {
  it('lists rooms with hours and marks inactive ones', async () => {
    mockApi(() => ok([a, b]));
    show();
    expect(await screen.findByRole('heading', { level: 2, name: 'Room A' })).toBeInTheDocument();
    expect(screen.getByText('Open 08:00 to 18:00')).toBeInTheDocument();
    expect(screen.getByText('Six seats')).toBeInTheDocument();
    expect(screen.getByText('Inactive')).toBeInTheDocument();
  });

  it('keeps plain users out and does not call the server', () => {
    const { calls } = mockApi(() => ok([]));
    show('user');
    expect(screen.getByText('Only admins can manage rooms.')).toBeInTheDocument();
    expect(calls.filter((call) => call.init.method !== undefined && call.init.method !== 'GET')).toHaveLength(0);
  });

  it('invites the admin to add the first room', async () => {
    mockApi(() => ok([]));
    show();
    expect(await screen.findByText('No rooms yet.')).toBeInTheDocument();
  });

  it('creates a room and shows it after the reload', async () => {
    let listed = 0;
    const { calls } = mockApi((url, init) => {
      if (url === '/api/resources' && init.method === 'POST') return ok({ ...a, id: 9, name: 'New room' }, 201);
      listed += 1;
      return ok(listed === 1 ? [] : [{ ...a, id: 9, name: 'New room' }]);
    });
    show();
    await userEvent.click(await screen.findByRole('button', { name: 'Add room' }));
    const dialog = await screen.findByRole('dialog', { name: 'Add room' });
    await userEvent.type(within(dialog).getByLabelText(/Name/), 'New room');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Add room' }));
    expect(await screen.findByRole('heading', { level: 2, name: 'New room' })).toBeInTheDocument();
    const post = calls.find((call) => call.init.method === 'POST')!;
    expect(JSON.parse(String(post.init.body))).toEqual({
      name: 'New room',
      description: '',
      opensAt: '08:00',
      closesAt: '18:00',
      active: true,
    });
  });

  it('blocks an empty name before calling the server', async () => {
    const { calls } = mockApi(() => ok([a]));
    show();
    await userEvent.click(await screen.findByRole('button', { name: 'Add room' }));
    const dialog = await screen.findByRole('dialog');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Add room' }));
    expect(await within(dialog).findByText('Use 1 to 100 characters.')).toBeInTheDocument();
    expect(calls.some((call) => call.init.method === 'POST')).toBe(false);
  });

  it('edits a room through PATCH with the current values filled in', async () => {
    const { calls } = mockApi((url, init) => (init.method === 'PATCH' ? ok({ ...a, name: 'Room A2' }) : ok([a])));
    show();
    await userEvent.click(await screen.findByRole('button', { name: 'Edit Room A' }));
    const dialog = await screen.findByRole('dialog', { name: 'Edit room' });
    const name = within(dialog).getByLabelText(/Name/);
    expect(name).toHaveValue('Room A');
    await userEvent.clear(name);
    await userEvent.type(name, 'Room A2');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save room' }));
    await waitFor(() => expect(calls.some((call) => call.url === '/api/resources/1' && call.init.method === 'PATCH')).toBe(true));
    const patch = calls.find((call) => call.init.method === 'PATCH')!;
    expect(JSON.parse(String(patch.init.body)).name).toBe('Room A2');
  });

  it('shows a server field error on the field', async () => {
    mockApi((url, init) =>
      init.method === 'POST'
        ? { status: 422, body: { message: 'Check', code: 'ERR_VALIDATION', fields: { closesAt: 'Closing must be after opening.' } } }
        : ok([]),
    );
    show();
    await userEvent.click(await screen.findByRole('button', { name: 'Add room' }));
    const dialog = await screen.findByRole('dialog');
    await userEvent.type(within(dialog).getByLabelText(/Name/), 'X');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Add room' }));
    expect(await within(dialog).findByText('Closing must be after opening.')).toBeInTheDocument();
  });

  it('asks before deleting and explains a refusal', async () => {
    mockApi((url, init) =>
      init.method === 'DELETE'
        ? { status: 409, body: { message: 'This room has bookings and cannot be deleted.', code: 'ERR_CONFLICT' } }
        : ok([a]),
    );
    show();
    await userEvent.click(await screen.findByRole('button', { name: 'Delete Room A' }));
    const dialog = await screen.findByRole('dialog', { name: 'Delete this room?' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete room' }));
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('This room has bookings and cannot be deleted.');
  });

  it('deletes after confirmation and reloads', async () => {
    let listed = 0;
    const { calls } = mockApi((url, init) => {
      if (init.method === 'DELETE') return ok(null);
      listed += 1;
      return ok(listed === 1 ? [a] : []);
    });
    show();
    await userEvent.click(await screen.findByRole('button', { name: 'Delete Room A' }));
    const dialog = await screen.findByRole('dialog');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete room' }));
    expect(await screen.findByText('No rooms yet.')).toBeInTheDocument();
    expect(calls.some((call) => call.url === '/api/resources/1' && call.init.method === 'DELETE')).toBe(true);
  });
});
