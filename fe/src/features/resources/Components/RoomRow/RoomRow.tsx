import { Badge, Button, Group, Text } from '@mantine/core';
import type { Resource } from '@/types/resource';
import classes from './RoomRow.module.css';

type Props = {
  room: Resource;
  onEdit: (room: Resource) => void;
  onDelete: (room: Resource) => void;
};

export function RoomRow({ room, onEdit, onDelete }: Props) {
  return (
    <li className={classes.row}>
      <div>
        <Group gap="xs">
          <h2 className={classes.name}>{room.name}</h2>
          {room.active ? null : (
            <Badge color="gray" variant="light">
              Inactive
            </Badge>
          )}
        </Group>
        <Text c="dimmed" fz="sm">
          Open {room.opensAt} to {room.closesAt}
        </Text>
        {room.description ? <Text fz="sm">{room.description}</Text> : null}
      </div>
      <div className={classes.actions}>
        <Button variant="default" onClick={() => onEdit(room)} aria-label={`Edit ${room.name}`}>
          Edit
        </Button>
        <Button
          variant="default"
          className={classes.danger}
          onClick={() => onDelete(room)}
          aria-label={`Delete ${room.name}`}
        >
          Delete
        </Button>
      </div>
    </li>
  );
}
