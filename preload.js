const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  login: (creds) => ipcRenderer.invoke('login', creds),
  getProducts: () => ipcRenderer.invoke('get-products'),
  addProduct: (product) => ipcRenderer.invoke('add-product', product),
  updateProduct: (product) => ipcRenderer.invoke('update-product', product),
  deleteProduct: (id) => ipcRenderer.invoke('delete-product', id),
  createSale: (sale) => ipcRenderer.invoke('create-sale', sale),
  getStats: () => ipcRenderer.invoke('get-stats'),
  // Suppliers
  getSuppliers: () => ipcRenderer.invoke('get-suppliers'),
  addSupplier: (supplier) => ipcRenderer.invoke('add-supplier', supplier),
  updateSupplier: (supplier) => ipcRenderer.invoke('update-supplier', supplier),
  deleteSupplier: (id) => ipcRenderer.invoke('delete-supplier', id),
  // Purchases
  getPurchases: (supplierId) => ipcRenderer.invoke('get-purchases', supplierId),
  addPurchase: (purchase) => ipcRenderer.invoke('add-purchase', purchase),
});