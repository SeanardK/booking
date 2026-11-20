'use client';

import { Button, Group, Text } from '@mantine/core';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from '@/features/auth';
import { Brand } from '@/components/Brand';
import classes from './AppHeader.module.css';

const links = [
  { href: '/', label: 'Calendar' },
  { href: '/bookings', label: 'My bookings' },
];

export function AppHeader() {
  const { user, signOut } = useSession();
  const pathname = usePathname();
  return (
    <header className={classes.header}>
      <Brand />
      <nav className={classes.nav} aria-label="Main">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={classes.link}
            aria-current={pathname === link.href ? 'page' : undefined}
          >
            {link.label}
          </Link>
        ))}
      </nav>
      <Group gap="sm" wrap="nowrap" className={classes.who}>
        <Text fz="sm" c="dimmed" truncate maw={160}>
          {user?.name}
        </Text>
        <Button variant="default" size="xs" onClick={() => void signOut()}>
          Sign out
        </Button>
      </Group>
    </header>
  );
}
