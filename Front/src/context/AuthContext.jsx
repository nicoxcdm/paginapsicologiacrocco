import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('crocco_token');
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get('/auth/me')
      .then((res) => setUser(res.data.user))
      .catch(() => {
        localStorage.removeItem('crocco_token');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  async function register(payload) {
    const res = await api.post('/auth/register', payload);
    return res.data;
  }

  async function verifyEmail(email, code) {
    const res = await api.post('/auth/verify-email', { email, code });
    localStorage.setItem('crocco_token', res.data.token);
    setUser(res.data.user);
    return res.data.user;
  }

  async function login(email, password) {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('crocco_token', res.data.token);
    setUser(res.data.user);
    return res.data.user;
  }

  function logout() {
    localStorage.removeItem('crocco_token');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, register, verifyEmail, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
