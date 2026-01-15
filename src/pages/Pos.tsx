import React, { useEffect, useState, useRef } from 'react';
import { useCart } from '../contexts/CartContext';
import { api } from '../services/api';
import { Product } from '../types';
import { NeuCard, NeuButton, NeuInput } from '../components/ui/NeuComponents';
import { Search, Trash2, Printer, CreditCard, Banknote, Download } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useAuth } from '../contexts/AuthContext';

const POS = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { cart, addToCart, removeFromCart, updateQuantity, total, clearCart } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadProducts();
    searchRef.current?.focus();
  }, []);

  const loadProducts = async () => {
    const data = await api.getProducts();
    setProducts(data);
  };

  // Improved Barcode Scanner Logic
  // Listens for 'Enter' key in search input to trigger exact match add
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const exactMatch = products.find(p => p.barcode === searchTerm);
      if (exactMatch) {
        addToCart(exactMatch);
        setSearchTerm(''); // Clear for next scan
        // Keep focus
        e.preventDefault(); 
      }
    }
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.barcode.includes(searchTerm)
  );

  const generatePDF = (saleId: number, items: typeof cart, totalAmount: number) => {
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(20);
    doc.text("GlassPOS Store", 105, 15, { align: "center" });
    doc.setFontSize(10);
    doc.text("123 Neumorphism Way, Digital City", 105, 22, { align: "center" });
    
    // Info
    doc.text(`Invoice #: ${saleId}`, 15, 35);
    doc.text(`Date: ${new Date().toLocaleString()}`, 15, 40);
    doc.text(`Cashier: ${user?.name || 'Unknown'}`, 15, 45);

    // Table
    autoTable(doc, {
      startY: 55,
      head: [['Item', 'Qty', 'Price', 'Total']],
      body: items.map(item => [
        item.name,
        item.quantity,
        `$${item.price.toFixed(2)}`,
        `$${(item.price * item.quantity).toFixed(2)}`
      ]),
      theme: 'grid',
      styles: { fontSize: 10, cellPadding: 2 },
      headStyles: { fillColor: [66, 133, 244] } // Blue
    });

    // Totals
    const finalY = (doc as any).lastAutoTable.finalY + 10;
    doc.text(`Subtotal: $${totalAmount.toFixed(2)}`, 140, finalY);
    doc.text(`Tax (15%): $${(totalAmount * 0.15).toFixed(2)}`, 140, finalY + 5);
    doc.setFontSize(14);
    doc.text(`TOTAL: $${(totalAmount * 1.15).toFixed(2)}`, 140, finalY + 15);

    // Footer
    doc.setFontSize(10);
    doc.text("Thank you for your business!", 105, 280, { align: "center" });

    return doc;
  };

  const handleCheckout = async (method: 'cash' | 'card') => {
    if (cart.length === 0) return;
    
    const tax = total * 0.15;
    const finalTotal = total + tax;

    const saleData = {
      date: new Date().toISOString(),
      items: cart,
      total: finalTotal,
      tax: tax,
      discount: 0,
      payment_method: method,
      cashier_id: user?.id || 1
    };

    try {
      const saleId = await api.createSale(saleData);
      
      // Generate PDF
      const doc = generatePDF(saleId, cart, total);
      doc.save(`Invoice_${saleId}.pdf`); // Auto download

      // Optional: Open PDF in new tab for printing
      const pdfBlob = doc.output('bloburl');
      window.open(pdfBlob, '_blank');
      
      clearCart();
      setSearchTerm('');
      searchRef.current?.focus();
    } catch (error) {
      console.error("Checkout failed", error);
    }
  };

  return (
    <div className="flex h-[calc(100vh-2rem)] gap-6 p-2">
      {/* Left: Product Grid */}
      <div className="flex-1 flex flex-col gap-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <NeuInput 
            ref={searchRef}
            placeholder={t('Search Product') + " (Scan Barcode + Enter)"} 
            className="pl-12"
            value={searchTerm}
            onChange={handleSearch}
            onKeyDown={handleKeyDown}
          />
        </div>
        
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 overflow-y-auto pr-2 pb-2 content-start">
          {filteredProducts.map(product => (
            <NeuButton
              key={product.id}
              variant="flat"
              onClick={() => addToCart(product)}
              className="flex flex-col items-center p-4 h-auto space-y-2 !rounded-2xl bg-white/50 hover:bg-white/80 transition-colors"
            >
              <div className="w-20 h-20 bg-gray-100 rounded-xl mb-2 flex items-center justify-center text-xs text-gray-400 overflow-hidden shadow-inner">
                 {product.image ? <img src={product.image} className="w-full h-full object-cover"/> : <PackageIcon />}
              </div>
              <span className="font-bold text-gray-700 text-center line-clamp-1">{product.name}</span>
              <div className="flex justify-between w-full px-2">
                 <span className="text-gray-400 text-xs">{product.stock} in stock</span>
                 <span className="text-blue-500 font-bold">${product.price}</span>
              </div>
            </NeuButton>
          ))}
        </div>
      </div>

      {/* Right: Cart */}
      <NeuCard className="w-96 flex flex-col h-full bg-white/80 border-l border-white/50">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-700">{t('Checkout')}</h2>
          <button onClick={clearCart} className="text-red-400 hover:text-red-600 text-sm">{t('Clear')}</button>
        </div>
        
        <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-hide">
          {cart.length === 0 && (
             <div className="h-full flex flex-col items-center justify-center text-gray-400 opacity-50">
                <Search size={48} />
                <p className="mt-2">Scan or select items</p>
             </div>
          )}
          {cart.map(item => (
            <div key={item.id} className="flex justify-between items-center p-3 bg-white/40 rounded-xl shadow-sm border border-white/60">
              <div className="flex flex-col flex-1">
                <span className="font-bold text-gray-700 line-clamp-1">{item.name}</span>
                <span className="text-xs text-gray-500">${item.price.toFixed(2)} x {item.quantity}</span>
              </div>
              <div className="flex items-center gap-3 ml-2">
                <button onClick={() => updateQuantity(item.id!, item.quantity - 1)} className="w-7 h-7 rounded-lg bg-gray-200 hover:bg-red-100 hover:text-red-500 flex items-center justify-center font-bold">-</button>
                <span className="font-bold w-6 text-center">{item.quantity}</span>
                <button onClick={() => updateQuantity(item.id!, item.quantity + 1)} className="w-7 h-7 rounded-lg bg-gray-200 hover:bg-emerald-100 hover:text-emerald-500 flex items-center justify-center font-bold">+</button>
                <button onClick={() => removeFromCart(item.id!)} className="ml-1 text-gray-400 hover:text-red-500"><Trash2 size={16}/></button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t border-gray-200 space-y-4">
          <div className="space-y-1">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>${total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Tax (15%)</span>
              <span>${(total * 0.15).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-2xl font-bold text-gray-800 pt-2 border-t border-gray-200/50">
              <span>{t('Total')}</span>
              <span>${(total * 1.15).toFixed(2)}</span>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <NeuButton variant="success" onClick={() => handleCheckout('cash')} className="flex flex-col py-4 h-auto">
              <Banknote className="mb-1" /> Cash
            </NeuButton>
            <NeuButton variant="primary" onClick={() => handleCheckout('card')} className="flex flex-col py-4 h-auto bg-purple-500 hover:bg-purple-600">
              <CreditCard className="mb-1" /> Card
            </NeuButton>
          </div>
        </div>
      </NeuCard>
    </div>
  );
};

const PackageIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22v-9"/></svg>
)

export default POS;
