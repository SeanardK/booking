import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Providers } from '@/app/providers';
import { guestSession, mockApi } from '@/test/server';
import { Register } from './Register';

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn() }) }));
vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

afterEach(() => vi.restoreAllMocks());

async function open() {
  render(
    <Providers>
      <Register />
    </Providers>,
  );
  await screen.findByRole('heading', { level: 1, name: 'Create account' });
}

describe('RegisterForm', () => {
  it('rejects a short password before calling the server', async () => {
    const { calls } = mockApi(() => ({ body: guestSession }));
    await open();
    await userEvent.type(screen.getByLabelText(/Name/), 'Ana');
    await userEvent.type(screen.getByLabelText(/Email/), 'ana@example.test');
    await userEvent.type(screen.getByLabelText(/Password/), 'short');
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByText('Use 8 to 72 characters.', { selector: '[role="alert"], p' })).toBeInTheDocument();
    expect(calls.some((call) => call.url === '/api/auth/register')).toBe(false);
  });

  it('shows the server message on the email field', async () => {
    mockApi((url) =>
      url === '/api/auth/register'
        ? {
            status: 422,
            body: { message: 'Check', code: 'ERR_VALIDATION', fields: { email: 'That email is already registered.' } },
          }
        : { body: guestSession },
    );
    await open();
    await userEvent.type(screen.getByLabelText(/Name/), 'Ana');
    await userEvent.type(screen.getByLabelText(/Email/), 'ana@example.test');
    await userEvent.type(screen.getByLabelText(/Password/), 'long-enough-1');
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByText('That email is already registered.')).toBeInTheDocument();
  });
});
