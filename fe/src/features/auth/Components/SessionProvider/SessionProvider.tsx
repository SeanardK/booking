'use client';

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { SessionContext, type SessionStatus, type SessionValue } from '../../hooks/useSession';
import { authApi } from '../../services/auth-api';
import type { SessionState, User } from '../../types';

export function SessionProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<SessionStatus>('loading');
  const [user, setUser] = useState<User | null>(null);

  const apply = useCallback((state: SessionState) => {
    setUser(state.user);
    setStatus('ready');
  }, []);

  const reload = useCallback(async () => {
    try {
      apply(await authApi.session());
    } catch {
      setStatus('failed');
    }
  }, [apply]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const value = useMemo<SessionValue>(
    () => ({
      status,
      user,
      reload,
      signIn: async (email, password) => apply(await authApi.login(email, password)),
      register: async (name, email, password) => apply(await authApi.register(name, email, password)),
      signOut: async () => apply(await authApi.logout()),
    }),
    [status, user, reload, apply],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
