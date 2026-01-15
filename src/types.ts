export interface Product {
  id?: number;
  barcode: string;
  name: string;
  price: number;
  cost: number;
  stock: number;
  image?: string;
  category: string;
}

export interface User {
  id: number;
  username: string;
  role: 'admin' | 'cashier';
  name: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Sale {
  id?: number;
  date: string;
  items: CartItem[];
  total: number;
  tax: number;
  discount: number;
  payment_method: 'cash' | 'card' | 'mixed';
  cashier_id: number;
}

export interface Supplier {
  id?: number;
  name: string;
  contact: string;
  balance: number;
}

export interface Purchase {
  id?: number;
  supplier_id: number;
  date: string;
  amount: number;
  details: string;
}

export interface Stats {
  daily: number;
  monthly: number;
  chart: { date: string; amount: number }[];
}

export interface DashboardContextType {
  stats: Stats;
  refreshStats: () => void;
}
