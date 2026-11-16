'use client';

import { MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import type { ReactNode } from 'react';
import { SessionProvider } from '@/features/auth';
import { theme } from '@/lib/theme';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <MantineProvider theme={theme} forceColorScheme="dark">
      <Notifications position="bottom-right" />
      <SessionProvider>{children}</SessionProvider>
    </MantineProvider>
  );
}
