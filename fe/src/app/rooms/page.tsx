import type { Metadata } from 'next';
import { RequireUser } from '@/features/auth';
import { RoomsAdmin } from '@/features/resources';
import { AppHeader } from '@/features/shell/Sections/AppHeader';

export const metadata: Metadata = { title: 'Rooms' };

export default function RoomsPage() {
  return (
    <RequireUser>
      <AppHeader />
      <RoomsAdmin />
    </RequireUser>
  );
}
