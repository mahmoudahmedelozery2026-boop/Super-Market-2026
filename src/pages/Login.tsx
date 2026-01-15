import React, { useState } from 'react';
import { api } from '../services/api';
import { NeuCard, NeuInput, NeuButton } from '../components/ui/NeuComponents';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const user = await api.login({ username, password });
      login(user);
      navigate(user.role === 'admin' ? '/' : '/pos');
    } catch (err) {
      setError('Invalid credentials');
    }
  };

  return (
    <div className="h-screen w-screen bg-[#eef2f6] flex items-center justify-center overflow-hidden relative">
      <div className="absolute top-0 left-0 w-full h-full">
         <div className="absolute top-[10%] left-[20%] w-96 h-96 bg-blue-300/20 rounded-full blur-3xl animate-pulse" />
         <div className="absolute bottom-[10%] right-[20%] w-96 h-96 bg-purple-300/20 rounded-full blur-3xl animate-pulse" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <NeuCard className="w-96 flex flex-col gap-6 p-8 border-t border-white/50">
          <div className="text-center mb-4">
            <h1 className="text-3xl font-bold text-gray-700 tracking-tight">GlassPOS</h1>
            <p className="text-gray-400 text-sm mt-2">Sign in to continue</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 uppercase ml-2">Username</label>
              <NeuInput 
                value={username} 
                onChange={(e) => setUsername(e.target.value)} 
                placeholder="admin"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 uppercase ml-2">Password</label>
              <NeuInput 
                type="password"
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                placeholder="password"
              />
            </div>

            {error && <p className="text-red-500 text-sm text-center">{error}</p>}

            <NeuButton type="submit" className="w-full py-4 text-lg">
              Login
            </NeuButton>
          </form>
        </NeuCard>
      </motion.div>
    </div>
  );
};

export default Login;
