'use client';

import React, { createContext, useContext, useState } from 'react';
import { Role, Product, Client, Reseller, ResellerProduct, Order } from '@/types';

interface AppState {
  currentRole: Role;
  setCurrentRole: (role: Role) => void;
}

const AppContext = createContext<AppState | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentRole, setCurrentRole] = useState<Role>('client');

  return (
    <AppContext.Provider value={{ currentRole, setCurrentRole }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
