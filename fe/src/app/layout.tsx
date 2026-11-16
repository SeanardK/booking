import { ColorSchemeScript } from '@mantine/core';
import '@fontsource/plus-jakarta-sans/latin-400.css';
import '@fontsource/plus-jakarta-sans/latin-600.css';
import '@fontsource/plus-jakarta-sans/latin-700.css';
import '@mantine/core/styles.css';
import '@mantine/dates/styles.css';
import '@mantine/notifications/styles.css';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Providers } from '@/shared/theme/Providers';

export const metadata: Metadata = {
  title: { default: 'Slotwise', template: '%s | Slotwise' },
  description: 'Book rooms by the half hour without double bookings.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ColorSchemeScript forceColorScheme="dark" />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
