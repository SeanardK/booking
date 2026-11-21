import type { Resource } from '@/types/resource';

export type TakenWindow = {
  startsAt: string;
  endsAt: string;
  mine: boolean;
  bookingId?: number;
  bookedBy?: string;
};

export type Availability = {
  resource: Resource;
  timezone: string;
  windows: TakenWindow[];
};
