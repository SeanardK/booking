import type { Metadata } from 'next';
import { RequireUser } from '@/features/auth';
import { Calendar } from '@/features/calendar';
import { AppHeader } from '@/features/shell/Sections/AppHeader';

export const metadata: Metadata = { title: 'Calendar' };

export default function HomePage() {
  return (
    <RequireUser>
      <AppHeader />
      <Calendar />
    </RequireUser>
  );
}
