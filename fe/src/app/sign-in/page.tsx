import type { Metadata } from 'next';
import { GuestOnly, SignIn } from '@/features/auth';

export const metadata: Metadata = { title: 'Sign in' };

export default function SignInPage() {
  return (
    <GuestOnly>
      <SignIn />
    </GuestOnly>
  );
}
