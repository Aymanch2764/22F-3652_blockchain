import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [walletId, setWalletId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in
    const storedWalletId = localStorage.getItem('wallet_id');
    const storedUser = localStorage.getItem('user');
    
    if (storedWalletId && storedUser) {
      setWalletId(storedWalletId);
      setUser(JSON.parse(storedUser));
    }
    
    setLoading(false);
  }, []);

  const login = (userData, wallet) => {
    setUser(userData);
    setWalletId(wallet);
    localStorage.setItem('wallet_id', wallet);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    setWalletId(null);
    localStorage.removeItem('wallet_id');
    localStorage.removeItem('user');
    localStorage.removeItem('private_key');
    localStorage.removeItem('public_key');
  };

  const value = {
    user,
    walletId,
    loading,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};