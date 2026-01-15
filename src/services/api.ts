import { Product, Sale, User, Stats, Supplier, Purchase } from '../types';

// Mock data for browser mode
const MOCK_PRODUCTS: Product[] = [
  { id: 1, barcode: '123', name: 'Cola 330ml', price: 5, cost: 3, stock: 100, category: 'Drinks' },
  { id: 2, barcode: '456', name: 'Chips L', price: 10, cost: 6, stock: 50, category: 'Snacks' },
];

let MOCK_SUPPLIERS: Supplier[] = [
  { id: 1, name: 'Best Supply Co', contact: 'john@bestsupply.com', balance: 500 }
];

const isElectron = 'api' in window;

export const api = {
  login: async (creds: { username: string; password: string }): Promise<User> => {
    if (isElectron) return (window as any).api.login(creds);
    if (creds.username === 'admin' && creds.password === 'password') {
      return { id: 1, username: 'admin', role: 'admin', name: 'Admin User' };
    }
    if (creds.username === 'cashier' && creds.password === 'password') {
      return { id: 2, username: 'cashier', role: 'cashier', name: 'Cashier User' };
    }
    throw new Error('Invalid credentials (Try admin/password or cashier/password)');
  },

  getProducts: async (): Promise<Product[]> => {
    if (isElectron) return (window as any).api.getProducts();
    return Promise.resolve(MOCK_PRODUCTS);
  },

  addProduct: async (product: Product) => {
    if (isElectron) return (window as any).api.addProduct(product);
    MOCK_PRODUCTS.push({ ...product, id: Date.now() });
    return Promise.resolve();
  },

  updateProduct: async (product: Product) => {
    if (isElectron) return (window as any).api.updateProduct(product);
    const idx = MOCK_PRODUCTS.findIndex(p => p.id === product.id);
    if (idx !== -1) MOCK_PRODUCTS[idx] = product;
    return Promise.resolve();
  },

  deleteProduct: async (id: number) => {
    if (isElectron) return (window as any).api.deleteProduct(id);
    const idx = MOCK_PRODUCTS.findIndex(p => p.id === id);
    if (idx !== -1) MOCK_PRODUCTS.splice(idx, 1);
    return Promise.resolve();
  },

  createSale: async (sale: Sale) => {
    if (isElectron) return (window as any).api.createSale(sale);
    console.log('Sale created (Browser Mode):', sale);
    return Promise.resolve(101); // Return mock Sale ID
  },

  getStats: async (): Promise<Stats> => {
    if (isElectron) return (window as any).api.getStats();
    return {
      daily: 1500,
      monthly: 45000,
      chart: [
        { date: '2023-10-01', amount: 400 },
        { date: '2023-10-02', amount: 300 },
        { date: '2023-10-03', amount: 600 },
        { date: '2023-10-04', amount: 200 },
      ]
    };
  },

  getSuppliers: async (): Promise<Supplier[]> => {
    if (isElectron) return (window as any).api.getSuppliers();
    return Promise.resolve(MOCK_SUPPLIERS);
  },

  addSupplier: async (supplier: Supplier) => {
    if (isElectron) return (window as any).api.addSupplier(supplier);
    MOCK_SUPPLIERS.push({ ...supplier, id: Date.now() });
    return Promise.resolve();
  },

  updateSupplier: async (supplier: Supplier) => {
    if (isElectron) return (window as any).api.updateSupplier(supplier);
    const idx = MOCK_SUPPLIERS.findIndex(s => s.id === supplier.id);
    if (idx !== -1) MOCK_SUPPLIERS[idx] = supplier;
    return Promise.resolve();
  },

  deleteSupplier: async (id: number) => {
    if (isElectron) return (window as any).api.deleteSupplier(id);
    MOCK_SUPPLIERS = MOCK_SUPPLIERS.filter(s => s.id !== id);
    return Promise.resolve();
  },

  getPurchases: async (supplierId: number): Promise<Purchase[]> => {
    if (isElectron) return (window as any).api.getPurchases(supplierId);
    return Promise.resolve([]);
  },

  addPurchase: async (purchase: Purchase) => {
    if (isElectron) return (window as any).api.addPurchase(purchase);
    const s = MOCK_SUPPLIERS.find(s => s.id === purchase.supplier_id);
    if(s) s.balance += purchase.amount;
    return Promise.resolve();
  }
};
