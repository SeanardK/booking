import { Group, Text } from '@mantine/core';

export function Brand() {
  return (
    <Group gap={8} wrap="nowrap">
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
        <rect x="0" y="0" width="8" height="8" rx="2" fill="var(--mantine-color-teal-4)" />
        <rect x="10" y="0" width="8" height="8" rx="2" fill="var(--mantine-color-dark-3)" />
        <rect x="0" y="10" width="8" height="8" rx="2" fill="var(--mantine-color-dark-3)" />
        <rect x="10" y="10" width="8" height="8" rx="2" fill="var(--mantine-color-teal-4)" />
      </svg>
      <Text fw={700} fz="md" component="span">
        Slotwise
      </Text>
    </Group>
  );
}
