import { Box, Paper, Stack, Text, Title } from '@mantine/core';
import type { ReactNode } from 'react';
import { Brand } from '@/components/Brand';

type Props = { title: string; subtitle: string; children: ReactNode };

export function AuthCard({ title, subtitle, children }: Props) {
  return (
    <Box component="main" mih="100dvh" display="grid" p="md" style={{ placeItems: 'center' }}>
      <Paper withBorder p="lg" radius="md" w="100%" maw={380}>
        <Stack gap="md">
          <Brand />
          <div>
            <Title order={1} fz="xl">
              {title}
            </Title>
            <Text c="dimmed" fz="sm">
              {subtitle}
            </Text>
          </div>
          {children}
        </Stack>
      </Paper>
    </Box>
  );
}
