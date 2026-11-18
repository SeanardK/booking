export type Resource = {
  id: number;
  name: string;
  description: string;
  opensAt: string;
  closesAt: string;
  active: boolean;
};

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
