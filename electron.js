import { app, BrowserWindow, ipcMain } from 'electron';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Initialize Database
const dbPath = process.env.NODE_ENV === 'development' ? 'pos_database.db' : join(app.getPath('userData'), 'pos_database.db');
const db = new Database(dbPath, { verbose: console.log });

// Database Schema & Seeding
function initDB() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE,
      password TEXT,
      role TEXT,
      name TEXT
    );
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      barcode TEXT UNIQUE,
      name TEXT,
      price REAL,
      cost REAL,
      stock INTEGER,
      image TEXT,
      category TEXT
    );
    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      phone TEXT,
      email TEXT
    );
    CREATE TABLE IF NOT EXISTS suppliers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      contact TEXT,
      balance REAL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS purchases (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      supplier_id INTEGER,
      date TEXT,
      amount REAL,
      details TEXT,
      FOREIGN KEY(supplier_id) REFERENCES suppliers(id)
    );
    CREATE TABLE IF NOT EXISTS sales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT,
      total REAL,
      tax REAL,
      discount REAL,
      payment_method TEXT,
      cashier_id INTEGER,
      FOREIGN KEY(cashier_id) REFERENCES users(id)
    );
    CREATE TABLE IF NOT EXISTS sale_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sale_id INTEGER,
      product_id INTEGER,
      quantity INTEGER,
      price REAL,
      FOREIGN KEY(sale_id) REFERENCES sales(id),
      FOREIGN KEY(product_id) REFERENCES products(id)
    );
  `);

  // Seed Admin
  const adminCheck = db.prepare('SELECT * FROM users WHERE username = ?').get('admin');
  if (!adminCheck) {
    const hash = bcrypt.hashSync('password', 10);
    db.prepare('INSERT INTO users (username, password, role, name) VALUES (?, ?, ?, ?)').run('admin', hash, 'admin', 'Administrator');
  }
}

initDB();

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(join(__dirname, 'dist', 'index.html'));
  }
}

app.whenReady().then(() => {
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// --- IPC Handlers for Database Operations ---

// Auth
ipcMain.handle('login', async (_, { username, password }) => {
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  if (!user) throw new Error('User not found');
  const valid = bcrypt.compareSync(password, user.password);
  if (!valid) throw new Error('Invalid password');
  const { password: _, ...cleanUser } = user;
  return cleanUser;
});

// Products
ipcMain.handle('get-products', () => db.prepare('SELECT * FROM products').all());
ipcMain.handle('add-product', (_, product) => {
  const stmt = db.prepare('INSERT INTO products (barcode, name, price, cost, stock, image, category) VALUES (@barcode, @name, @price, @cost, @stock, @image, @category)');
  return stmt.run(product);
});
ipcMain.handle('update-product', (_, product) => {
  const stmt = db.prepare('UPDATE products SET barcode=@barcode, name=@name, price=@price, cost=@cost, stock=@stock, image=@image, category=@category WHERE id=@id');
  return stmt.run(product);
});
ipcMain.handle('delete-product', (_, id) => db.prepare('DELETE FROM products WHERE id = ?').run(id));

// Suppliers
ipcMain.handle('get-suppliers', () => db.prepare('SELECT * FROM suppliers').all());
ipcMain.handle('add-supplier', (_, supplier) => {
  const stmt = db.prepare('INSERT INTO suppliers (name, contact, balance) VALUES (@name, @contact, @balance)');
  return stmt.run(supplier);
});
ipcMain.handle('update-supplier', (_, supplier) => {
  const stmt = db.prepare('UPDATE suppliers SET name=@name, contact=@contact, balance=@balance WHERE id=@id');
  return stmt.run(supplier);
});
ipcMain.handle('delete-supplier', (_, id) => db.prepare('DELETE FROM suppliers WHERE id = ?').run(id));

// Purchases
ipcMain.handle('get-purchases', (_, supplierId) => db.prepare('SELECT * FROM purchases WHERE supplier_id = ? ORDER BY date DESC').all(supplierId));
ipcMain.handle('add-purchase', (_, purchase) => {
  const transaction = db.transaction((p) => {
    db.prepare('INSERT INTO purchases (supplier_id, date, amount, details) VALUES (@supplier_id, @date, @amount, @details)').run(p);
    db.prepare('UPDATE suppliers SET balance = balance + @amount WHERE id = @supplier_id').run({ amount: p.amount, supplier_id: p.supplier_id });
  });
  return transaction(purchase);
});

// Sales
ipcMain.handle('create-sale', (_, saleData) => {
  const createSale = db.transaction((sale) => {
    const { items, ...details } = sale;
    const info = db.prepare('INSERT INTO sales (date, total, tax, discount, payment_method, cashier_id) VALUES (@date, @total, @tax, @discount, @payment_method, @cashier_id)').run(details);
    const saleId = info.lastInsertRowid;
    
    const insertItem = db.prepare('INSERT INTO sale_items (sale_id, product_id, quantity, price) VALUES (@sale_id, @product_id, @quantity, @price)');
    const updateStock = db.prepare('UPDATE products SET stock = stock - @quantity WHERE id = @product_id');

    for (const item of items) {
      insertItem.run({ sale_id: saleId, product_id: item.id, quantity: item.quantity, price: item.price });
      updateStock.run({ quantity: item.quantity, product_id: item.id });
    }
    return saleId;
  });
  return createSale(saleData);
});

// Dashboard Stats
ipcMain.handle('get-stats', () => {
  const today = new Date().toISOString().split('T')[0];
  const dailySales = db.prepare('SELECT SUM(total) as total FROM sales WHERE date LIKE ?').get(`${today}%`);
  const monthlySales = db.prepare('SELECT SUM(total) as total FROM sales WHERE date LIKE ?').get(`${today.substring(0, 7)}%`);
  const chartData = db.prepare('SELECT date, sum(total) as amount FROM sales GROUP BY date ORDER BY date DESC LIMIT 7').all();
  return {
    daily: dailySales.total || 0,
    monthly: monthlySales.total || 0,
    chart: chartData.reverse()
  };
});
