import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Providers } from '@/app/providers';
import { anaSession, guestSession, mockApi } from '@/test/server';
import { SignIn } from './SignIn';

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
      <SignIn />
    </Providers>,
  );
  await screen.findByRole('heading', { level: 1, name: 'Sign in' });
}

describe('SignInForm', () => {
  it('blocks an empty submit and names the problems', async () => {
    mockApi(() => ({ body: guestSession }));
    await open();
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Enter a valid email address.')).toBeInTheDocument();
    expect(screen.getByText('Enter your password.')).toBeInTheDocument();
  });

  it('posts the credentials and the csrf token', async () => {
    const { calls } = mockApi((url) =>
      url === '/api/auth/login' ? { body: anaSession } : { body: guestSession },
    );
    await open();
    await userEvent.type(screen.getByLabelText(/Email/), 'ana@example.test');
    await userEvent.type(screen.getByLabelText(/Password/), 'demo-password');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    await waitFor(() => expect(calls.some((call) => call.url === '/api/auth/login')).toBe(true));
    const login = calls.find((call) => call.url === '/api/auth/login')!;
    expect(JSON.parse(String(login.init.body))).toEqual({ email: 'ana@example.test', password: 'demo-password' });
    expect((login.init.headers as Record<string, string>)['X-CSRF-TOKEN']).toBe('tok-1');
  });

  it('announces a wrong password', async () => {
    mockApi((url) =>
      url === '/api/auth/login'
        ? { status: 401, body: { message: 'Email or password is incorrect.', code: 'ERR_UNAUTHORIZED' } }
        : { body: guestSession },
    );
    await open();
    await userEvent.type(screen.getByLabelText(/Email/), 'ana@example.test');
    await userEvent.type(screen.getByLabelText(/Password/), 'wrong');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Email or password is incorrect.');
  });
});
