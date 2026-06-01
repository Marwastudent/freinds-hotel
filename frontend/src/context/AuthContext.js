import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import http from '../api/http';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('hotel_user');
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('hotel_token')));

  useEffect(() => {
    if (!localStorage.getItem('hotel_token')) {
      setLoading(false);
      return;
    }

    http.get('/auth/me')
      .then((response) => {
        setUser(response.data.data);
        localStorage.setItem('hotel_user', JSON.stringify(response.data.data));
      })
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    roles: user?.roles?.length ? user.roles.map((role) => role.slug) : (user ? ['client'] : []),
    hasRole(role) {
      const userRoles = user?.roles?.length ? user.roles.map((item) => item.slug) : (user ? ['client'] : []);
      return userRoles.includes('administrateur') || userRoles.includes(role);
    },
    setCurrentUser(nextUser) {
      localStorage.setItem('hotel_user', JSON.stringify(nextUser));
      setUser(nextUser);
    },
    async login(payload) {
      const response = await http.post('/auth/login', payload);
      localStorage.setItem('hotel_token', response.data.token);
      localStorage.setItem('hotel_user', JSON.stringify(response.data.user));
      setUser(response.data.user);
    },
    async register(payload) {
      const response = await http.post('/auth/register', payload);
      localStorage.setItem('hotel_token', response.data.token);
      localStorage.setItem('hotel_user', JSON.stringify(response.data.user));
      setUser(response.data.user);
    },
    async logout() {
      try {
        await http.post('/auth/logout');
      } finally {
        localStorage.removeItem('hotel_token');
        localStorage.removeItem('hotel_user');
        setUser(null);
      }
    },
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
