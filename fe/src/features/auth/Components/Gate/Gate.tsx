'use client';

import { Center, Loader, Stack, Text, Button } from '@mantine/core';
import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { useSession } from '../../hooks/useSession';

function Waiting() {
  return (
    <Center mih="100dvh">
      <Loader size="sm" role="status" aria-label="Loading" />
    </Center>
  );
}

function Failed({ retry }: { retry: () => void }) {
  return (
    <Center mih="100dvh" p="md">
      <Stack align="center" gap="sm" role="alert">
        <Text>Cannot reach the server.</Text>
        <Button variant="default" onClick={retry}>
          Try again
        </Button>
      </Stack>
    </Center>
  );
}

export function RequireUser({ children }: { children: ReactNode }) {
  const { status, user, reload } = useSession();
  const router = useRouter();
  useEffect(() => {
    if (status === 'ready' && !user) router.replace('/sign-in');
  }, [status, user, router]);
  if (status === 'failed') return <Failed retry={() => void reload()} />;
  if (status !== 'ready' || !user) return <Waiting />;
  return <>{children}</>;
}

export function GuestOnly({ children }: { children: ReactNode }) {
  const { status, user, reload } = useSession();
  const router = useRouter();
  useEffect(() => {
    if (status === 'ready' && user) router.replace('/');
  }, [status, user, router]);
  if (status === 'failed') return <Failed retry={() => void reload()} />;
  if (status !== 'ready' || user) return <Waiting />;
  return <>{children}</>;
}
