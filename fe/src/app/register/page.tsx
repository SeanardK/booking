import type { Metadata } from 'next';
import { GuestOnly, Register } from '@/features/auth';

export const metadata: Metadata = { title: 'Create account' };

export default function RegisterPage() {
  return (
    <GuestOnly>
      <Register />
    </GuestOnly>
  );
}
