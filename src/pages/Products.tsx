import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Product } from '../types';
import { NeuCard, NeuButton, NeuInput } from '../components/ui/NeuComponents';
import { Edit2, Trash, Plus, Save, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';

const Products = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<Product | null>(null);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    const data = await api.getProducts();
    setProducts(data);
  };

  const handleEdit = (product: Product) => {
    setCurrentProduct(product);
    setIsEditing(true);
  };

  const handleAdd = () => {
    setCurrentProduct({ barcode: '', name: '', price: 0, cost: 0, stock: 0, category: '' });
    setIsEditing(true);
  };

  const handleSave = async () => {
    if (!currentProduct) return;
    if (currentProduct.id) {
      await api.updateProduct(currentProduct);
    } else {
      await api.addProduct(currentProduct);
    }
    setIsEditing(false);
    setCurrentProduct(null);
    loadProducts();
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure?')) {
      await api.deleteProduct(id);
      loadProducts();
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-700">{t('Products')}</h1>
        <NeuButton variant="success" onClick={handleAdd}>
          <Plus size={20} /> {t('Add')}
        </NeuButton>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((p) => (
          <NeuCard key={p.id} className="flex justify-between items-start group hover:bg-white/70 transition">
            <div>
              <h3 className="font-bold text-lg text-gray-800">{p.name}</h3>
              <p className="text-sm text-gray-500">#{p.barcode}</p>
              <div className="mt-2 text-sm">
                <span className="block">Price: <span className="font-bold text-blue-600">${p.price}</span></span>
                <span className="block">Stock: <span className={p.stock < 10 ? "text-red-500 font-bold" : "text-gray-600"}>{p.stock}</span></span>
              </div>
            </div>
            <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => handleEdit(p)} className="p-2 text-blue-500 hover:bg-blue-100 rounded-lg"><Edit2 size={18} /></button>
              {user?.role === 'admin' && (
                <button onClick={() => handleDelete(p.id!)} className="p-2 text-red-500 hover:bg-red-100 rounded-lg"><Trash size={18} /></button>
              )}
            </div>
          </NeuCard>
        ))}
      </div>

      {/* Edit Modal Overlay */}
      {isEditing && currentProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm p-4">
          <motion.div initial={{opacity:0, scale:0.9}} animate={{opacity:1, scale:1}} className="w-full max-w-lg">
            <NeuCard className="bg-white/90">
              <h2 className="text-2xl font-bold mb-6">{currentProduct.id ? t('Edit') : t('Add')} Product</h2>
              
              <div className="space-y-4">
                <NeuInput 
                  placeholder={t('Name')} 
                  value={currentProduct.name} 
                  onChange={e => setCurrentProduct({...currentProduct, name: e.target.value})} 
                />
                <div className="grid grid-cols-2 gap-4">
                  <NeuInput 
                    placeholder={t('Barcode')} 
                    value={currentProduct.barcode} 
                    onChange={e => setCurrentProduct({...currentProduct, barcode: e.target.value})} 
                  />
                   <NeuInput 
                    placeholder={t('Category')} 
                    value={currentProduct.category} 
                    onChange={e => setCurrentProduct({...currentProduct, category: e.target.value})} 
                  />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <NeuInput 
                    type="number" placeholder={t('Price')} 
                    value={currentProduct.price} 
                    onChange={e => setCurrentProduct({...currentProduct, price: parseFloat(e.target.value)})} 
                  />
                  <NeuInput 
                    type="number" placeholder={t('Cost')} 
                    value={currentProduct.cost} 
                    onChange={e => setCurrentProduct({...currentProduct, cost: parseFloat(e.target.value)})} 
                  />
                  <NeuInput 
                    type="number" placeholder={t('Stock')} 
                    value={currentProduct.stock} 
                    onChange={e => setCurrentProduct({...currentProduct, stock: parseInt(e.target.value)})} 
                  />
                </div>
              </div>

              <div className="flex justify-end gap-4 mt-8">
                <NeuButton variant="flat" onClick={() => setIsEditing(false)}>
                  <X size={18} /> {t('Cancel')}
                </NeuButton>
                <NeuButton variant="primary" onClick={handleSave}>
                  <Save size={18} /> {t('Save')}
                </NeuButton>
              </div>
            </NeuCard>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Products;
