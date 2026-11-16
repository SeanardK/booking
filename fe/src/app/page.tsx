import { Container, Title, Text } from '@mantine/core';

export default function HomePage() {
  return (
    <main>
      <Container py="xl">
        <Title order={1}>Slotwise</Title>
        <Text c="dimmed">Room booking.</Text>
      </Container>
    </main>
  );
}
