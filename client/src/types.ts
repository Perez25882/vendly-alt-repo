export type Role = 'owner' | 'client' | 'reseller';
export type View = 'admin' | 'client' | 'reseller' | 'storefront' | 'onboarding' | 'customizer' | 'landing';

export interface Product {
  id: string;
  clientId: string;
  name: string;
  category: string;
  basePrice: number;
  image: string;
  stock: number;
  isNew?: boolean;
  status: 'Active' | 'Inactive' | 'Draft';
}

export interface Client {
  id: string;
  name: string;
  logo: string;
  status: 'Active' | 'Pending' | 'Suspended';
  earnings: number;
}

export interface Reseller {
  id: string;
  clientId: string;
  name: string;
  storefrontUrl: string;
  status: 'Active' | 'Pending';
  earnings: number;
}

export interface ResellerProduct {
  productId: string;
  resellerId: string;
  customPrice: number;
}

export interface Order {
  id: string;
  resellerId: string;
  clientId: string;
  productId: string;
  amountPaid: number;
  date: string;
}

export interface AuditLog {
  time: string;
  action: string;
  user: string;
  status: 'SUCCESS' | 'PENDING' | 'BLOCKED';
}

