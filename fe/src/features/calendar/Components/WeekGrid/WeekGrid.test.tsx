import { screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderUi } from '@/test/render';
import { WeekGrid } from './WeekGrid';

const resource = { id: 1, name: 'Room A', description: '', opensAt: '08:00', closesAt: '18:00', active: true };
const days = ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13'];
const windows = [{ startsAt: '2026-12-09T03:00:00Z', endsAt: '2026-12-09T06:00:00Z', mine: false }];

function grid(draft: { day: string; start: string; end: string }, onPick = vi.fn()) {
  renderUi(
    <WeekGrid
      days={days}
      today="2026-12-08"
      selectedDay="2026-12-08"
      onSelectDay={vi.fn()}
      resource={resource}
      windows={windows}
      timezone="Asia/Jakarta"
      busy={false}
      draft={draft}
      onPick={onPick}
    />,
  );
  return onPick;
}

afterEach(() => vi.restoreAllMocks());

describe('WeekGrid', () => {
  it('shows the selection with its times', () => {
    grid({ day: '2026-12-08', start: '14:00', end: '15:00' });
    const column = screen.getByRole('list', { name: 'Tuesday 8 December' });
    expect(within(column).getByText('14:00 to 15:00')).toBeInTheDocument();
  });

  it('does not print the selection times on top of a booking it overlaps', () => {
    grid({ day: '2026-12-09', start: '11:00', end: '12:30' });
    const column = screen.getByRole('list', { name: 'Wednesday 9 December' });
    expect(within(column).getByText('Taken')).toBeInTheDocument();
    expect(within(column).queryByText('11:00 to 12:30')).not.toBeInTheDocument();
    expect(within(column).getByText('Your selection overlaps a booking')).toBeInTheDocument();
  });

  it('names every day for the day picker', () => {
    grid({ day: '2026-12-08', start: '14:00', end: '15:00' });
    expect(screen.getByRole('button', { name: 'Wednesday 9 December' })).toBeInTheDocument();
  });
});
