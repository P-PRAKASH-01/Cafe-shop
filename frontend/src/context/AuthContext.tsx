import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

interface Address {
  _id?: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  isDefault: boolean;
}

interface User {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'admin';
  phone: string;
  addresses: Address[];
  rewardPoints: number;
  referralCode: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, phone: string, referralCode?: string) => Promise<void>;
  googleLogin: (email: string, name: string, googleId: string) => Promise<void>;
  updateProfile: (name: string, phone: string, addresses: Address[]) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('brew_haven_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const response = await api.get('/auth/profile');
        // map _id to id if necessary
        const data = response.data;
        setUser({
          id: data._id || data.id,
          name: data.name,
          email: data.email,
          role: data.role,
          phone: data.phone,
          addresses: data.addresses || [],
          rewardPoints: data.rewardPoints || 0,
          referralCode: data.referralCode || '',
        });
      } catch (error) {
        console.error('Failed to load user profile', error);
        logout();
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [token]);

  const login = async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('brew_haven_token', res.data.token);
    setToken(res.data.token);
    setUser(res.data.user);
  };

  const register = async (name: string, email: string, password: string, phone: string, referralCode?: string) => {
    const res = await api.post('/auth/register', { name, email, password, phone, referralCode });
    localStorage.setItem('brew_haven_token', res.data.token);
    setToken(res.data.token);
    setUser(res.data.user);
  };

  const googleLogin = async (email: string, name: string, googleId: string) => {
    const res = await api.post('/auth/google', { email, name, googleId });
    localStorage.setItem('brew_haven_token', res.data.token);
    setToken(res.data.token);
    setUser(res.data.user);
  };

  const updateProfile = async (name: string, phone: string, addresses: Address[]) => {
    const res = await api.put('/auth/profile', { name, phone, addresses });
    setUser(res.data);
  };

  const logout = () => {
    localStorage.removeItem('brew_haven_token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, googleLogin, updateProfile, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
