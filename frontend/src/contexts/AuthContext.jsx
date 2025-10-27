import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const readUser = () => {
    try {
      const me = JSON.parse(localStorage.getItem('qp_user') || 'null');
      if (me) return me;
      const id = localStorage.getItem('qp_user_id');
      return id ? { id } : null;
    } catch {
      return null;
    }
  };

  const [user, setUser] = useState(readUser());

  useEffect(() => {
    const syncUser = () => {
      const updatedUser = readUser();
      setUser(updatedUser);
    };

    // Listen to storage events from other tabs
    window.addEventListener('storage', syncUser);
    
    // Listen to custom auth events from this tab
    window.addEventListener('qp-user-changed', syncUser);

    // Also check periodically as a fallback
    const interval = setInterval(syncUser, 1000);

    return () => {
      window.removeEventListener('storage', syncUser);
      window.removeEventListener('qp-user-changed', syncUser);
      clearInterval(interval);
    };
  }, []);

  const login = (userData) => {
    localStorage.setItem('qp_user', JSON.stringify(userData));
    localStorage.setItem('qp_user_id', userData.id);
    setUser(userData);
    window.dispatchEvent(new Event('qp-user-changed'));
  };

  const logout = () => {
    localStorage.removeItem('qp_user');
    localStorage.removeItem('qp_user_id');
    setUser(null);
    window.dispatchEvent(new Event('qp-user-changed'));
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
