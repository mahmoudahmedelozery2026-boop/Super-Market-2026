import React from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { LayoutDashboard, ShoppingCart, Package, LogOut, Truck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import './i18n/config';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import POS from './pages/Pos';
import Products from './pages/Products';
import Suppliers from './pages/Suppliers';

import { CartProvider } from './contexts/CartContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';

// Types
import { User } from './types';

function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <AppRoutes />
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}

const AppRoutes = () => {
  const { user } = useAuth();
  
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route 
        path="/*" 
        element={user ? <MainLayout /> : <Navigate to="/login" replace />} 
      />
    </Routes>
  );
}

const MainLayout = () => {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const { user, logout } = useAuth();

  const toggleLang = () => {
    i18n.changeLanguage(i18n.language === 'en' ? 'ar' : 'en');
    document.dir = i18n.language === 'ar' ? 'rtl' : 'ltr';
  };

  const navItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard', allowed: user?.role === 'admin' },
    { path: '/pos', icon: ShoppingCart, label: 'POS', allowed: true },
    { path: '/products', icon: Package, label: 'Products', allowed: true },
    { path: '/suppliers', icon: Truck, label: 'Suppliers', allowed: user?.role === 'admin' },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-[#eef2f6] text-gray-700 font-sans">
      {/* Sidebar */}
      <aside className="w-24 m-4 rounded-3xl glass-panel flex flex-col items-center py-8 gap-8 z-20">
        <div className="w-12 h-12 bg-blue-500 rounded-xl shadow-lg flex items-center justify-center text-white font-bold text-xl">
          GP
        </div>
        
        <nav className="flex-1 flex flex-col gap-4 w-full px-2">
          {navItems.filter(i => i.allowed).map((item) => {
            const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
            return (
              <Link to={item.path} key={item.path}>
                <div className={`relative flex flex-col items-center justify-center p-3 rounded-xl transition-all duration-300 ${isActive ? 'bg-white shadow-[inset_4px_4px_8px_#d1d5db,inset_-4px_-4px_8px_#ffffff] text-blue-500 translate-y-[1px]' : 'hover:bg-white/40'}`}>
                  <item.icon size={24} strokeWidth={isActive ? 2.5 : 2} />
                  <span className="text-[10px] mt-1 font-medium">{t(item.label)}</span>
                  {isActive && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-blue-500 rounded-r-md" />}
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="flex flex-col gap-4 w-full px-2">
           <button onClick={toggleLang} className="p-3 rounded-xl neu-flat hover:text-blue-600 font-bold text-xs uppercase">
            {i18n.language}
           </button>
           <button onClick={logout} className="p-3 rounded-xl text-red-400 hover:bg-red-50 hover:text-red-500 transition">
             <LogOut size={24} />
           </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 m-4 ml-0 rounded-3xl glass-panel relative overflow-hidden flex flex-col">
        {/* Decorative Background Blob */}
        <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] bg-blue-200/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] bg-purple-200/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex-1 overflow-auto">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/pos" element={<POS />} />
            <Route path="/products" element={<Products />} />
            <Route path="/suppliers" element={<Suppliers />} />
          </Routes>
        </div>
      </main>
    </div>
  );
};

export default App;
