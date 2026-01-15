import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Supplier, Purchase } from '../types';
import { NeuCard, NeuButton, NeuInput } from '../components/ui/NeuComponents';
import { Edit2, Trash, Plus, Save, X, History, DollarSign } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';

const Suppliers = () => {
  const { t } = useTranslation();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [isViewHistory, setIsViewHistory] = useState(false);
  const [currentSupplier, setCurrentSupplier] = useState<Supplier | null>(null);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [newPurchase, setNewPurchase] = useState<Partial<Purchase>>({ amount: 0, details: '' });

  useEffect(() => {
    loadSuppliers();
  }, []);

  const loadSuppliers = async () => {
    const data = await api.getSuppliers();
    setSuppliers(data);
  };

  const handleEdit = (supplier: Supplier) => {
    setCurrentSupplier(supplier);
    setIsEditing(true);
  };

  const handleAdd = () => {
    setCurrentSupplier({ name: '', contact: '', balance: 0 });
    setIsEditing(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm(t('Are you sure?'))) {
      await api.deleteSupplier(id);
      loadSuppliers();
    }
  };

  const handleSave = async () => {
    if (!currentSupplier) return;
    if (currentSupplier.id) {
      await api.updateSupplier(currentSupplier);
    } else {
      await api.addSupplier(currentSupplier);
    }
    setIsEditing(false);
    setCurrentSupplier(null);
    loadSuppliers();
  };

  const handleHistory = async (supplier: Supplier) => {
    setCurrentSupplier(supplier);
    const history = await api.getPurchases(supplier.id!);
    setPurchases(history);
    setIsViewHistory(true);
  };

  const handleAddPurchase = async () => {
    if (!currentSupplier || !newPurchase.amount) return;
    await api.addPurchase({
      supplier_id: currentSupplier.id!,
      date: new Date().toISOString(),
      amount: newPurchase.amount!,
      details: newPurchase.details || 'Purchase',
    } as Purchase);
    
    // Refresh
    const history = await api.getPurchases(currentSupplier.id!);
    setPurchases(history);
    setNewPurchase({ amount: 0, details: '' });
    loadSuppliers(); // Update balance in background
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-700">{t('Suppliers')}</h1>
        <NeuButton variant="success" onClick={handleAdd}>
          <Plus size={20} /> {t('Add')}
        </NeuButton>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {suppliers.map((s) => (
          <NeuCard key={s.id} className="group hover:bg-white/70 transition relative">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-bold text-lg text-gray-800">{s.name}</h3>
                <p className="text-sm text-gray-500">{s.contact}</p>
                <div className="mt-4 p-2 bg-blue-50 rounded-lg inline-block">
                  <span className="text-xs text-gray-400 uppercase">{t('Balance')}</span>
                  <div className="font-bold text-blue-600 text-xl">${s.balance.toFixed(2)}</div>
                </div>
              </div>
              <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => handleEdit(s)} className="p-2 text-blue-500 hover:bg-blue-100 rounded-lg"><Edit2 size={18} /></button>
                <button onClick={() => handleHistory(s)} className="p-2 text-emerald-500 hover:bg-emerald-100 rounded-lg"><History size={18} /></button>
                <button onClick={() => handleDelete(s.id!)} className="p-2 text-red-500 hover:bg-red-100 rounded-lg"><Trash size={18} /></button>
              </div>
            </div>
          </NeuCard>
        ))}
      </div>

      {/* Edit Modal */}
      {isEditing && currentSupplier && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm p-4">
          <motion.div initial={{opacity:0, scale:0.9}} animate={{opacity:1, scale:1}} className="w-full max-w-lg">
            <NeuCard className="bg-white/90">
              <h2 className="text-2xl font-bold mb-6">{currentSupplier.id ? t('Edit') : t('Add')} {t('Suppliers')}</h2>
              <div className="space-y-4">
                <NeuInput placeholder={t('Name')} value={currentSupplier.name} onChange={e => setCurrentSupplier({...currentSupplier, name: e.target.value})} />
                <NeuInput placeholder={t('Contact')} value={currentSupplier.contact} onChange={e => setCurrentSupplier({...currentSupplier, contact: e.target.value})} />
              </div>
              <div className="flex justify-end gap-4 mt-8">
                <NeuButton variant="flat" onClick={() => setIsEditing(false)}><X size={18} /> {t('Cancel')}</NeuButton>
                <NeuButton variant="primary" onClick={handleSave}><Save size={18} /> {t('Save')}</NeuButton>
              </div>
            </NeuCard>
          </motion.div>
        </div>
      )}

      {/* History Modal */}
      {isViewHistory && currentSupplier && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm p-4">
           <motion.div initial={{opacity:0, scale:0.9}} animate={{opacity:1, scale:1}} className="w-full max-w-2xl h-[80vh] flex flex-col">
            <NeuCard className="bg-white/90 flex flex-col h-full">
               <div className="flex justify-between items-center mb-4">
                 <h2 className="text-xl font-bold">{currentSupplier.name} - {t('Purchases')}</h2>
                 <button onClick={() => setIsViewHistory(false)} className="p-2 hover:bg-gray-100 rounded-full"><X size={20}/></button>
               </div>
               
               {/* Add Purchase Form */}
               <div className="flex gap-2 mb-4 p-4 bg-gray-50 rounded-xl">
                 <NeuInput type="number" placeholder={t('Amount')} value={newPurchase.amount || ''} onChange={e => setNewPurchase({...newPurchase, amount: parseFloat(e.target.value)})} className="w-32" />
                 <NeuInput placeholder={t('Details')} value={newPurchase.details} onChange={e => setNewPurchase({...newPurchase, details: e.target.value})} className="flex-1" />
                 <NeuButton variant="success" onClick={handleAddPurchase}><Plus size={18}/></NeuButton>
               </div>

               <div className="flex-1 overflow-auto">
                 <table className="w-full text-left">
                   <thead className="text-gray-500 border-b">
                     <tr>
                       <th className="p-3">{t('Date')}</th>
                       <th className="p-3">{t('Details')}</th>
                       <th className="p-3">{t('Amount')}</th>
                     </tr>
                   </thead>
                   <tbody>
                     {purchases.map(p => (
                       <tr key={p.id} className="border-b border-gray-100 hover:bg-white/50">
                         <td className="p-3">{new Date(p.date).toLocaleDateString()}</td>
                         <td className="p-3">{p.details}</td>
                         <td className="p-3 font-bold">${p.amount.toFixed(2)}</td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
               </div>
            </NeuCard>
           </motion.div>
        </div>
      )}
    </div>
  );
};

export default Suppliers;
