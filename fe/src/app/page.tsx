import { Container, Text, Title } from '@mantine/core';
import { RequireUser } from '@/features/auth';
import { AppHeader } from '@/features/shell/Sections/AppHeader';

export default function HomePage() {
  return (
    <RequireUser>
      <AppHeader />
      <Container component="main" py="xl">
        <Title order={1}>Rooms</Title>
        <Text c="dimmed">The calendar arrives in the next change.</Text>
      </Container>
    </RequireUser>
  );
}
