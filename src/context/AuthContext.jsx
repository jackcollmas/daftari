import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { authApi } from '../lib/api.js';
import { readJSON, removeKey, writeJSON } from '../lib/storage.js';
import { HOME_ROUTE_BY_ROLE, ROLES, STORAGE_KEYS } from '../config/app.js';

const AuthContext = createContext(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready'

  // Restore a session on first paint.
  useEffect(() => {
    const session = readJSON(STORAGE_KEYS.session);
    if (session?.user?.id) setUser(session.user);
    setStatus('ready');
  }, []);

  const login = useCallback(async ({ username, password }) => {
    const { token, user: account } = await authApi.login({ username, password });
    writeJSON(STORAGE_KEYS.session, {
      token,
      user: account,
      issuedAt: Date.now(),
    });
    setUser(account);
    return account;
  }, []);

  const logout = useCallback(() => {
    removeKey(STORAGE_KEYS.session);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      status,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === ROLES.ADMIN,
      isSales: user?.role === ROLES.SALES,
      homeRoute: user ? HOME_ROUTE_BY_ROLE[user.role] : '/login',
      login,
      logout,
    }),
    [user, status, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
