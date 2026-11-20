import type { Metadata } from 'next';
import { RequireUser } from '@/features/auth';
import { MyBookings } from '@/features/bookings';
import { AppHeader } from '@/features/shell/Sections/AppHeader';

export const metadata: Metadata = { title: 'My bookings' };

export default function BookingsPage() {
  return (
    <RequireUser>
      <AppHeader />
      <MyBookings />
    </RequireUser>
  );
}
