import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderUi } from '@/test/render';
import { mockApi } from '@/test/server';
import type { Draft } from '../../types';
import { BookingPanel } from './BookingPanel';

const room = { id: 1, name: 'Room A', opensAt: '08:00', closesAt: '18:00' };
const zone = 'Asia/Jakarta';
const draft: Draft = { day: '2026-12-04', start: '14:00', end: '15:00' };

function panel(overrides: Partial<Parameters<typeof BookingPanel>[0]> = {}) {
  const onDraftChange = vi.fn();
  const onSettled = vi.fn();
  renderUi(
    <BookingPanel
      room={room}
      draft={draft}
      taken={[]}
      timezone={zone}
      onDraftChange={onDraftChange}
      onSettled={onSettled}
      {...overrides}
    />,
  );
  return { onDraftChange, onSettled };
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-02T03:10:00Z') });
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('BookingPanel', () => {
  it('summarises the chosen time', () => {
    panel();
    expect(screen.getByText('Room A')).toBeInTheDocument();
    expect(screen.getByText('Fri 4 December, 14:00 to 15:00')).toBeInTheDocument();
    expect(screen.getByLabelText('Date')).toHaveValue('2026-12-04');
    expect(screen.getByRole('button', { name: '1 hour' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Book this time' })).toBeEnabled();
  });

  it('blocks a time in the past', () => {
    panel({ draft: { day: '2026-12-02', start: '09:00', end: '10:00' } });
    expect(screen.getByText('That time has already passed.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Book this time' })).toBeDisabled();
  });

  it('blocks a time that overlaps a booking', () => {
    panel({ taken: [{ startsAt: '2026-12-04T07:00:00Z', endsAt: '2026-12-04T08:00:00Z' }] });
    expect(screen.getByText('That time overlaps an existing booking.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Book this time' })).toBeDisabled();
  });

  it('lets a length that would run past closing time be disabled', () => {
    panel({ draft: { day: '2026-12-04', start: '17:00', end: '17:30' } });
    expect(screen.getByRole('button', { name: '1 hour' })).toBeEnabled();
    expect(screen.getByRole('button', { name: '2 hours' })).toBeDisabled();
  });

  it('applies a length chip to the end time', async () => {
    const { onDraftChange } = panel();
    await userEvent.click(screen.getByRole('button', { name: '2 hours' }));
    expect(onDraftChange).toHaveBeenCalledWith({ day: '2026-12-04', start: '14:00', end: '16:00' });
  });

  it('moves the start and keeps the length', async () => {
    const { onDraftChange } = panel();
    await userEvent.click(screen.getByRole('combobox', { name: 'From' }));
    const list = await screen.findByRole('listbox', { name: 'From', hidden: true });
    await userEvent.click(within(list).getByRole('option', { name: '16:00', hidden: true }));
    expect(onDraftChange).toHaveBeenCalledWith({ day: '2026-12-04', start: '16:00', end: '17:00' });
  });

  it('sends the booking with the timezone offset and confirms it', async () => {
    const { calls } = mockApi(() => ({
      status: 201,
      body: {
        message: 'ok',
        data: { id: 3, resourceId: 1, resourceName: 'Room A', startsAt: '', endsAt: '', status: 'confirmed', createdAt: '' },
      },
    }));
    const { onSettled } = panel();
    await userEvent.click(screen.getByRole('button', { name: 'Book this time' }));
    expect(await screen.findByRole('heading', { name: 'Booked' })).toBeInTheDocument();
    expect(JSON.parse(String(calls[0].init.body))).toEqual({
      resourceId: 1,
      startsAt: '2026-12-04T14:00:00+07:00',
      endsAt: '2026-12-04T15:00:00+07:00',
    });
    expect(onSettled).toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent('Fri 4 December, 14:00 to 15:00');
  });

  it('shows why the server refused and refreshes availability', async () => {
    mockApi(() => ({ status: 409, body: { message: 'That time is no longer free.', code: 'ERR_CONFLICT' } }));
    const { onSettled } = panel();
    await userEvent.click(screen.getByRole('button', { name: 'Book this time' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('That time is no longer free.');
    await waitFor(() => expect(onSettled).toHaveBeenCalled());
    expect(screen.queryByRole('heading', { name: 'Booked' })).not.toBeInTheDocument();
  });

  it('lists the field messages of a validation error', async () => {
    mockApi(() => ({
      status: 422,
      body: { message: 'Check the highlighted fields.', code: 'ERR_VALIDATION', fields: { startsAt: 'Choose a time in the future.' } },
    }));
    panel();
    await userEvent.click(screen.getByRole('button', { name: 'Book this time' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Choose a time in the future.');
  });
});
