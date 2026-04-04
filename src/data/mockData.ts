import { Product, Client, Reseller, ResellerProduct, Order } from '../types';

export const INITIAL_PRODUCTS: Product[] = [
  { 
    id: 'p1', 
    clientId: 'c1', 
    name: 'Premium Watch', 
    category: 'Accessories',
    basePrice: 249.00, 
    stock: 12, 
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=800',
    status: 'Active'
  },
  { 
    id: 'p2', 
    clientId: 'c1', 
    name: 'Wireless Headphones', 
    category: 'Electronics',
    basePrice: 185.00, 
    stock: 8, 
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=800',
    status: 'Active'
  },
  { 
    id: 'p3', 
    clientId: 'c1', 
    name: 'Designer Sunglasses', 
    category: 'Fashion',
    basePrice: 120.00, 
    stock: 45, 
    image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&q=80&w=800',
    status: 'Active'
  },
  { 
    id: 'p4', 
    clientId: 'c1', 
    name: 'Running Sneakers', 
    category: 'Footwear',
    basePrice: 160.00, 
    stock: 22, 
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=800',
    status: 'Active'
  },
];

export const INITIAL_CLIENTS: Client[] = [
  { 
    id: 'c1', 
    name: 'Lumina Fashion & Lifestyle', 
    logo: 'https://i.pravatar.cc/150?img=33', 
    status: 'Active', 
    earnings: 12450.00 
  }
];

export const INITIAL_RESELLERS: Reseller[] = [
  { id: 'r1', clientId: 'c1', name: 'Kofi Mensah', storefrontUrl: 'kofi-mensah', status: 'Active', earnings: 450.00 },
  { id: 'r2', clientId: 'c1', name: 'Ama Serwaa', storefrontUrl: 'ama-serwaa', status: 'Active', earnings: 320.00 },
  { id: 'r3', clientId: 'c1', name: 'John Doe', storefrontUrl: 'john-doe', status: 'Pending', earnings: 0.00 },
  { id: 'r4', clientId: 'c1', name: 'Sarah Smith', storefrontUrl: 'sarah-smith', status: 'Active', earnings: 1200.00 },
];

export const INITIAL_RESELLER_PRODUCTS: ResellerProduct[] = [
  { productId: 'p1', resellerId: 'r1', customPrice: 299.00 },
  { productId: 'p2', resellerId: 'r1', customPrice: 200.00 },
];

export const INITIAL_ORDERS: Order[] = [
  { 
    id: 'o1', 
    resellerId: 'r1', 
    clientId: 'c1', 
    productId: 'p1', 
    amountPaid: 299.00, 
    date: new Date().toISOString() 
  }
];

export const AUDIT_LOGS: any[] = [
  { time: '14:02:45', action: 'API_KEY_ROTATION', user: 'root_admin', status: 'SUCCESS' },
  { time: '13:58:12', action: 'PAYOUT_BATCH_GEN', user: 'system_worker', status: 'SUCCESS' },
  { time: '13:45:00', action: 'DISPUTE_ESCALATION', user: 'mod_4412', status: 'PENDING' },
];

export const SALES_DATA = [
  { name: 'Mon', sales: 400 },
  { name: 'Tue', sales: 300 },
  { name: 'Wed', sales: 600 },
  { name: 'Thu', sales: 800 },
  { name: 'Fri', sales: 500 },
  { name: 'Sat', sales: 900 },
  { name: 'Sun', sales: 700 },
];

