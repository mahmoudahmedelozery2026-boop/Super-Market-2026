import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { NeuCard } from '../components/ui/NeuComponents';
import { api } from '../services/api';
import { Stats } from '../types';
import { TrendingUp, DollarSign } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Navigate } from 'react-router-dom';

const Dashboard = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    if (user?.role === 'admin') {
      api.getStats().then(setStats);
    }
  }, [user]);

  if (user?.role !== 'admin') {
    return <Navigate to="/pos" replace />;
  }

  if (!stats) return <div className="p-8">Loading stats...</div>;

  return (
    <div className="space-y-8 p-6">
      <h1 className="text-3xl font-bold text-gray-700">{t('Dashboard')}</h1>
      
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <NeuCard className="flex items-center gap-4">
          <div className="p-4 bg-blue-100 rounded-full text-blue-600 neu-flat">
            <TrendingUp size={32} />
          </div>
          <div>
            <p className="text-gray-500 font-medium">{t('Daily Sales')}</p>
            <h2 className="text-4xl font-bold text-gray-700">${stats.daily.toFixed(2)}</h2>
          </div>
        </NeuCard>

        <NeuCard className="flex items-center gap-4">
          <div className="p-4 bg-emerald-100 rounded-full text-emerald-600 neu-flat">
            <DollarSign size={32} />
          </div>
          <div>
            <p className="text-gray-500 font-medium">{t('Monthly Sales')}</p>
            <h2 className="text-4xl font-bold text-gray-700">${stats.monthly.toFixed(2)}</h2>
          </div>
        </NeuCard>
      </div>

      {/* Chart */}
      <NeuCard className="h-96">
        <h3 className="text-xl font-bold text-gray-600 mb-6">Revenue Trend</h3>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={stats.chart}>
             <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e0e0e0" />
            <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#9ca3af'}} />
            <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af'}} />
            <Tooltip 
              contentStyle={{ backgroundColor: 'rgba(255,255,255,0.8)', borderRadius: '12px', border: 'none', backdropFilter: 'blur(4px)' }} 
            />
            <Bar dataKey="amount" fill="#60a5fa" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </NeuCard>
    </div>
  );
};

export default Dashboard;
