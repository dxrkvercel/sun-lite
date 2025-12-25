
import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import { StoreProvider, useStore } from './context/StoreContext';
import { Layout } from './components/Layout';
import { LoadingScreen } from './components/LoadingScreen';
import { Home } from './pages/Home';
import { Store } from './pages/Store';
import { Balance } from './pages/Balance';
import { Login } from './pages/Login';
import { Profile } from './pages/Profile';
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminPayments } from './pages/admin/AdminPayments';
import { AdminSettings } from './pages/admin/AdminSettings';
import { AdminProducts } from './pages/admin/AdminProducts';
import { AdminLogs } from './pages/admin/AdminLogs';
import { AdminOrders } from './pages/admin/AdminOrders';
import { AdminUsers } from './pages/admin/AdminUsers';
import { ShoppingBag } from 'lucide-react';

const AdminDashboard = () => {
  const { users, products, payments, orders } = useStore();
  const totalSales = orders.filter(o => o.status === 'COMPLETED').reduce((sum, o) => sum + o.price, 0);

  return (
    <div className="space-y-10 animate-fade-in">
       <h2 className="text-3xl font-minecraft text-emerald-400 tracking-wider">BOSHQARUV PANELI</h2>
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: 'Foydalanuvchilar', val: users.length, color: 'text-blue-500' },
            { label: 'Mahsulotlar', val: products.length, color: 'text-purple-500' },
            { label: 'Jami Savdo', val: totalSales.toLocaleString() + ' UZS', color: 'text-emerald-500' },
            { label: 'To\'lovlar', val: payments.length, color: 'text-amber-500' },
          ].map(s => (
            <div key={s.label} className="bg-slate-950 p-8 rounded-[2rem] border border-slate-800 hover:border-emerald-500/20 transition-all group">
               <p className="text-[10px] text-slate-500 uppercase font-bold mb-2 tracking-widest">{s.label}</p>
               <p className={`text-3xl font-minecraft ${s.color} group-hover:scale-105 transition-transform origin-left`}>{s.val}</p>
            </div>
          ))}
       </div>
    </div>
  );
};

const AdminBroadcast = () => {
  const { addBroadcast } = useStore();
  const [msg, setMsg] = React.useState('');
  const [type, setType] = React.useState<'info' | 'success' | 'warning'>('info');

  return (
    <div className="space-y-8 animate-fade-in">
      <h2 className="text-2xl font-minecraft text-emerald-400 uppercase tracking-widest">Global E'lonlar</h2>
      <div className="bg-slate-950 border border-slate-800 p-10 rounded-[2.5rem] space-y-6">
        <textarea 
          className="w-full bg-slate-900 border border-slate-800 p-6 rounded-2xl min-h-[180px] focus:border-emerald-500 outline-none transition-all text-sm leading-relaxed" 
          placeholder="Barcha foydalanuvchilar ekranida ko'rinadigan xabarni yozing..."
          value={msg}
          onChange={(e) => setMsg(e.target.value)}
        />
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <select 
            value={type}
            onChange={(e: any) => setType(e.target.value)}
            className="w-full sm:w-auto bg-slate-900 border border-slate-800 px-6 py-4 rounded-2xl outline-none font-bold text-xs"
          >
            <option value="info">INFO (BLUE)</option>
            <option value="success">SUCCESS (GREEN)</option>
            <option value="warning">WARNING (AMBER)</option>
          </select>
          <button 
            onClick={() => { 
              if (!msg) return;
              addBroadcast(msg, type); 
              setMsg(''); 
            }}
            className="w-full sm:flex-grow bg-emerald-600 hover:bg-emerald-500 px-8 py-4 rounded-2xl font-bold transition-all emerald-glow"
          >
            Yuborish
          </button>
        </div>
      </div>
    </div>
  );
};

const MainContent: React.FC = () => {
  const { loading } = useStore();
  
  if (loading) return <LoadingScreen />;

  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/store" element={<Store />} />
          <Route path="/balance" element={<Balance />} />
          <Route path="/login" element={<Login />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="payments" element={<AdminPayments />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="broadcast" element={<AdminBroadcast />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="logs" element={<AdminLogs />} />
          </Route>
        </Routes>
      </Layout>
    </Router>
  );
};

const App: React.FC = () => {
  return (
    <StoreProvider>
      <MainContent />
    </StoreProvider>
  );
};

export default App;
