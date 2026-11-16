'use client';

import { Button, Group, Text } from '@mantine/core';
import { useSession } from '@/features/auth';
import { Brand } from '@/components/Brand';

export function AppHeader() {
  const { user, signOut } = useSession();
  return (
    <Group component="header" justify="space-between" px="md" h={56} wrap="nowrap" style={{ borderBottom: '1px solid var(--mantine-color-dark-4)' }}>
      <Brand />
      <Group gap="sm" wrap="nowrap">
        <Text fz="sm" c="dimmed" truncate maw={160}>
          {user?.name}
        </Text>
        <Button variant="default" size="xs" onClick={() => void signOut()}>
          Sign out
        </Button>
      </Group>
    </Group>
  );
}
