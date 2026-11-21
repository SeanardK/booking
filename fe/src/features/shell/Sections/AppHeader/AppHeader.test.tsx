import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SessionContext, type SessionValue } from '@/features/auth';
import { renderUi } from '@/test/render';
import { AppHeader } from './AppHeader';

vi.mock('next/navigation', () => ({ usePathname: () => '/bookings' }));
vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

function session(role: 'user' | 'admin'): SessionValue {
  return {
    status: 'ready',
    user: { id: 1, email: 'a@example.test', name: 'Ana', role },
    signIn: () => Promise.resolve(),
    register: () => Promise.resolve(),
    signOut: () => Promise.resolve(),
    reload: () => Promise.resolve(),
  };
}

function show(role: 'user' | 'admin') {
  renderUi(
    <SessionContext.Provider value={session(role)}>
      <AppHeader />
    </SessionContext.Provider>,
  );
}

describe('AppHeader', () => {
  it('shows the booking links to a plain user', () => {
    show('user');
    expect(screen.getByRole('link', { name: 'Calendar' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'My bookings' })).toHaveAttribute('aria-current', 'page');
    expect(screen.queryByRole('link', { name: 'Rooms' })).not.toBeInTheDocument();
  });

  it('adds the room management link for an admin', () => {
    show('admin');
    expect(screen.getByRole('link', { name: 'Rooms' })).toHaveAttribute('href', '/rooms');
  });

  it('names the signed in person and offers sign out', () => {
    show('user');
    expect(screen.getByText('Ana')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeInTheDocument();
  });
});
