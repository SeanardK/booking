import { Button, Group, Loader, Title } from '@mantine/core';

type Props = {
  title: string;
  busy?: boolean;
  onPrevious: () => void;
  onToday: () => void;
  onNext: () => void;
};

export function WeekToolbar({ title, busy = false, onPrevious, onToday, onNext }: Props) {
  return (
    <Group justify="space-between" mb="sm" gap="sm">
      <Group gap="sm">
        <Title order={1} fz={22} fw={800} style={{ letterSpacing: '-0.02em' }}>
          {title}
        </Title>
        {busy ? <Loader size="xs" role="status" aria-label="Loading bookings" /> : null}
      </Group>
      <Group gap={8}>
        <Button variant="default" onClick={onPrevious}>
          Previous
        </Button>
        <Button variant="default" onClick={onToday}>
          Today
        </Button>
        <Button variant="default" onClick={onNext}>
          Next
        </Button>
      </Group>
    </Group>
  );
}
