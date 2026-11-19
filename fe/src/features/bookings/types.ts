export type Draft = { day: string; start: string; end: string };

export type Hours = { opensAt: string; closesAt: string };

export type Interval = { startsAt: string; endsAt: string };

export type Booking = {
  id: number;
  resourceId: number;
  resourceName: string;
  startsAt: string;
  endsAt: string;
  status: 'confirmed' | 'cancelled';
  createdAt: string;
};
