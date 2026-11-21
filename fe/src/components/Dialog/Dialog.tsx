import { Group, Modal, Stack } from '@mantine/core';
import type { ReactNode } from 'react';

type Props = {
  opened: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
};

export function Dialog({ opened, title, onClose, children }: Props) {
  return (
    <Modal.Root opened={opened} onClose={onClose} centered>
      <Modal.Overlay />
      <Modal.Content>
        <Modal.Body pt="md">
          <Stack gap="md">
            <Group justify="space-between" wrap="nowrap" align="flex-start">
              <Modal.Title fw={700} fz="lg">
                {title}
              </Modal.Title>
              <Modal.CloseButton aria-label="Close dialog" />
            </Group>
            {children}
          </Stack>
        </Modal.Body>
      </Modal.Content>
    </Modal.Root>
  );
}
