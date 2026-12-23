import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import api, { setSignedOutHandler } from './api';
import { closeSocket } from './realtime';
import { clearSession, readSession, saveSession } from './session';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const client = useQueryClient();
  const [user, setUser] = useState(readSession);

  const logout = useCallback(async () => {
    closeSocket();
    await clearSession();
    setUser(null);
    client.clear();
  }, [client]);

  useEffect(() => {
    setSignedOutHandler(logout);
    // Ends a session the server no longer accepts. Being offline does not.
    if (readSession()) api.get('/auth/verify').catch(() => {});
    return () => setSignedOutHandler(() => {});
  }, [logout]);

  const value = useMemo(() => {
    const start = async (path, body) => {
      const { data } = await api.post(path, body);
      client.clear();
      saveSession(data);
      setUser(data.user);
    };
    return {
      user,
      logout,
      login: (email, password) => start('/auth/login', { email, password }),
      loginAsDemo: (role) => start('/auth/demo', { role }),
      updateUser: (changes) => {
        const updated = { ...user, ...changes };
        saveSession({ user: updated });
        setUser(updated);
      },
    };
  }, [client, logout, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
