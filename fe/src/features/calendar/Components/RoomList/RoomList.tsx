import type { Resource } from '@/types/resource';
import classes from './RoomList.module.css';

type Props = {
  rooms: Resource[];
  selectedId: number | null;
  onSelect: (id: number) => void;
};

export function RoomList({ rooms, selectedId, onSelect }: Props) {
  return (
    <nav className={classes.rooms} aria-label="Rooms">
      <h2 className={classes.heading}>Rooms</h2>
      <ul className={classes.list}>
        {rooms.map((room) => (
          <li key={room.id}>
            <button
              type="button"
              className={classes.room}
              aria-pressed={room.id === selectedId}
              onClick={() => onSelect(room.id)}
            >
              <span className={classes.name}>{room.name}</span>
              <span className={classes.hours}>
                {room.opensAt} to {room.closesAt}
                {room.active ? '' : ', inactive'}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
