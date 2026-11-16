export type Role = 'user' | 'admin';

export type User = {
  id: number;
  email: string;
  name: string;
  role: Role;
};

export type SessionState = {
  user: User | null;
  csrfToken: string;
};
