import { createContext, useState, useEffect, useContext } from 'react';
import axios from '../utils/axios';
import { getToken, clearToken } from '../utils/auth';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  const loadUser = async () => {
    const token = getToken();
    if (!token) {
      setUser(null);
      return;
    }
    try {
      const res = await axios.get('/auth/profile');
      setUser(res.data.user);
    } catch (e) {
      clearToken();
      setUser(null);
    }
  };

  useEffect(() => {
    loadUser();
  }, []);

  const logout = () => {
    clearToken();
    setUser(null);
    navigate('/login');
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loadUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
