import React, { createContext, useContext, useState } from 'react';
import { Role, Product, Client, Reseller, ResellerProduct, Order } from '../types';
import { 
  INITIAL_PRODUCTS, 
  INITIAL_CLIENTS, 
  INITIAL_RESELLERS, 
  INITIAL_RESELLER_PRODUCTS, 
  INITIAL_ORDERS 
} from '../data/mockData';

interface AppState {
  currentRole: Role;
  setCurrentRole: (role: Role) => void;
  products: Product[];
  addProduct: (product: Product) => void;
  clients: Client[];
  resellers: Reseller[];
  resellerProducts: ResellerProduct[];
  setResellerPrice: (productId: string, resellerId: string, customPrice: number) => void;
  orders: Order[];
  addOrder: (order: Order) => void;
}

const AppContext = createContext<AppState | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentRole, setCurrentRole] = useState<Role>('client');
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [clients, setClients] = useState<Client[]>(INITIAL_CLIENTS);
  const [resellers, setResellers] = useState<Reseller[]>(INITIAL_RESELLERS);
  const [resellerProducts, setResellerProducts] = useState<ResellerProduct[]>(INITIAL_RESELLER_PRODUCTS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);

  const addProduct = (product: Product) => setProducts(prev => [...prev, product]);
  
  const setResellerPrice = (productId: string, resellerId: string, customPrice: number) => {
    setResellerProducts(prev => {
      const existing = prev.find(rp => rp.productId === productId && rp.resellerId === resellerId);
      if (existing) {
        return prev.map(rp => rp.productId === productId && rp.resellerId === resellerId ? { ...rp, customPrice } : rp);
      }
      return [...prev, { productId, resellerId, customPrice }];
    });
  };

  const addOrder = (order: Order) => {
    setOrders(prev => [...prev, order]);
    const product = products.find(p => p.id === order.productId);
    if (product) {
      const margin = order.amountPaid - product.basePrice;
      
      // Update Client Earnings (Base Price)
      setClients(prev => prev.map(c => c.id === order.clientId ? { ...c, earnings: c.earnings + product.basePrice } : c));
      
      // Update Reseller Earnings (Margin)
      setResellers(prev => prev.map(r => r.id === order.resellerId ? { ...r, earnings: r.earnings + margin } : r));
    }
  };

  return (
    <AppContext.Provider value={{
      currentRole, setCurrentRole,
      products, addProduct,
      clients, resellers,
      resellerProducts, setResellerPrice,
      orders, addOrder
    }}>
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

