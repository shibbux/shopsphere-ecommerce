import { createContext, useContext, useState } from 'react';
import { api } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('shopsphere_user'));
    } catch {
      return null;
    }
  });

  const persist = (data) => {
    localStorage.setItem('shopsphere_user', JSON.stringify(data));
    setUser(data);
  };

  const login = async (email, password) => {
    const data = await api.post('/auth/login', { email, password }, { auth: false });
    persist(data);
    return data;
  };

  const register = async (name, email, password) => {
    const data = await api.post('/auth/register', { name, email, password }, { auth: false });
    persist(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('shopsphere_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
