
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { 
  User, Product, Payment, Order, SystemConfig, AdminLog, Broadcast, Notification,
  UserRole, PaymentStatus, OrderStatus, Category, Tariff
} from '../types';
import { INITIAL_SYSTEM_CONFIG, MOCK_PRODUCTS } from '../constants';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

interface StoreContextType {
  user: User | null;
  users: User[];
  products: Product[];
  payments: Payment[];
  orders: Order[];
  config: SystemConfig;
  logs: AdminLog[];
  broadcasts: Broadcast[];
  notifications: Notification[];
  loading: boolean;
  dbConnected: boolean;
  
  login: (email: string, pass: string) => Promise<{success: boolean, message?: string}>;
  googleLogin: () => Promise<void>;
  logout: () => void;
  register: (email: string, nickname: string, pass: string) => Promise<{success: boolean, message?: string}>;
  
  updateConfig: (newConfig: SystemConfig) => void;
  addProduct: (product: Omit<Product, 'id'>) => Promise<void>;
  updateProduct: (id: string, product: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string, adminPass: string) => Promise<boolean>;
  seedProducts: () => Promise<void>;
  
  adminAddUser: (userData: any, pass: string) => Promise<void>;
  adminUpdateUser: (id: string, updates: Partial<User>) => Promise<void>;
  updateUserProfile: (id: string, updates: Partial<User>) => Promise<boolean>;
  deleteUser: (id: string, adminPass: string) => Promise<boolean>;
  
  deletePayment: (id: string, adminPass: string) => Promise<boolean>;
  deleteOrder: (id: string, adminPass: string) => Promise<boolean>;
  
  submitPayment: (amount: number, receiptFile: File) => Promise<void>;
  processPayment: (id: string, status: PaymentStatus, reason?: string) => Promise<void>;
  
  purchaseProduct: (productId: string, tariffId: string, nickname: string, contactInfo: string) => Promise<boolean>;
  processOrder: (id: string, status: OrderStatus) => Promise<void>;
  
  addBroadcast: (message: string, type: Broadcast['type']) => void;
  removeBroadcast: (id: string) => void;
  
  addNotification: (userId: string, title: string, message: string, type: Notification['type']) => void;
  markNotificationsAsRead: () => void;
  clearNotifications: () => void;
  deleteNotification: (id: string) => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [dbConnected, setDbConnected] = useState(isSupabaseConfigured);
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [config, setConfig] = useState<SystemConfig>(INITIAL_SYSTEM_CONFIG);
  const [logs, setLogs] = useState<AdminLog[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [broadcasts, setBroadcasts] = useState<Broadcast[]>([]);

  const fetchData = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setProducts(MOCK_PRODUCTS);
      setLoading(false);
      setDbConnected(false);
      return;
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      const { data: prodData } = await supabase.from('products').select('*').order('created_at', { ascending: false });
      if (prodData && prodData.length > 0) {
        setProducts(prodData.map(p => ({
          ...p,
          tariffs: typeof p.tariffs === 'string' ? JSON.parse(p.tariffs) : p.tariffs
        })));
      } else {
        setProducts(MOCK_PRODUCTS);
      }

      if (session?.user) {
        const { data: userData } = await supabase.from('users').select('*').eq('id', session.user.id).maybeSingle();

        if (userData) {
          setUser({ ...userData, createdAt: userData.created_at || userData.createdAt });
        } else {
          // Create profile if missing (auto-creation for Google login)
          const newUserProfile = {
            id: session.user.id,
            email: session.user.email || '',
            nickname: session.user.user_metadata?.nickname || 
                      session.user.user_metadata?.full_name?.split(' ')[0] || 
                      'Gamer' + Math.floor(Math.random() * 1000),
            balance: 0,
            role: UserRole.USER
          };
          const { error: insertError } = await supabase.from('users').insert([newUserProfile]);
          if (!insertError) setUser({ ...newUserProfile, createdAt: new Date().toISOString() } as any);
        }
      } else {
        setUser(null);
      }

      if (user?.role === UserRole.ADMIN) {
        const { data: uData } = await supabase.from('users').select('*');
        if (uData) setUsers(uData.map((u: any) => ({ ...u, createdAt: u.created_at })));

        const { data: pData } = await supabase.from('payments').select('*, users(email)');
        if (pData) setPayments(pData.map((p: any) => ({
          id: p.id, userId: p.user_id, userEmail: p.users?.email || 'User',
          amount: p.amount, receiptUrl: p.receipt_url, status: p.status, 
          rejectionReason: p.rejection_reason, createdAt: p.created_at
        })));

        const { data: oData } = await supabase.from('orders').select('*');
        if (oData) setOrders(oData.map((o: any) => ({
          id: o.id, userId: o.user_id, userNickname: o.user_nickname,
          contactInfo: o.contact_info, productName: o.product_name,
          tariffName: o.tariff_name, price: o.price, status: o.status,
          createdAt: o.created_at
        })));
      }
      
      setDbConnected(true);
    } catch (err: any) {
      console.warn("Fetch Notice:", err.message);
    } finally {
      setLoading(false);
    }
  }, [user?.role, dbConnected]);

  useEffect(() => {
    fetchData();
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => fetchData());
    return () => subscription.unsubscribe();
  }, [fetchData]);

  const googleLogin = async () => {
    if (!dbConnected) return;
    try {
      const { error } = await supabase.auth.signInWithOAuth({ 
        provider: 'google', 
        options: { 
          // redirectTo: window.location.origin, // Bu Vercelda ba'zan null qaytaradi
          redirectTo: `${window.location.protocol}//${window.location.host}`,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          }
        } 
      });
      if (error) throw error;
    } catch (err: any) {
      addBroadcast('Google Login xatosi: ' + err.message, 'error');
    }
  };

  const login = async (email: string, pass: string) => {
    if (!dbConnected) {
      if (email === 'q@a' && pass === 'qazzaq') {
        setUser({ id: 'admin', email, nickname: 'Admin', role: UserRole.ADMIN, balance: 999, createdAt: new Date().toISOString() });
        return { success: true };
      }
      return { success: false, message: 'Bazaga ulanish yo\'q.' };
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password: pass });
    if (error) return { success: false, message: error.message };
    await fetchData();
    return { success: true };
  };

  const register = async (email: string, nickname: string, pass: string) => {
    if (!dbConnected) return { success: false, message: 'Bazaga ulanish yo\'q.' };
    const { data, error: authError } = await supabase.auth.signUp({ 
      email, 
      password: pass, 
      options: { data: { nickname } } 
    });
    if (authError) return { success: false, message: authError.message };
    if (!data.user) return { success: false, message: 'User yaratilmadi.' };
    
    const { error: dbError } = await supabase.from('users').insert([{ 
      id: data.user.id, 
      email, 
      nickname, 
      balance: 0, 
      role: UserRole.USER 
    }]);
    
    if (dbError) return { success: false, message: dbError.message };
    await fetchData();
    return { success: true };
  };

  const logout = async () => {
    if (dbConnected) await supabase.auth.signOut();
    setUser(null);
  };

  const seedProducts = async () => {
    if (!dbConnected) return;
    try {
      await supabase.from('products').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      const productsToInsert = MOCK_PRODUCTS.map(({ id, ...rest }) => ({
        name: rest.name,
        description: rest.description,
        category: rest.category,
        image: rest.image,
        active: rest.active,
        tariffs: rest.tariffs
      }));
      const { error } = await supabase.from('products').insert(productsToInsert);
      if (error) throw error;
      addBroadcast('Baza muvaffaqiyatli to\'ldirildi!', 'success');
      await fetchData();
    } catch (err: any) {
      console.error("Seed Error:", err);
      addBroadcast('Xato: ' + (err.message || 'Bazaga yuklab bo\'lmadi'), 'error');
    }
  };

  const submitPayment = async (amount: number, receiptFile: File) => {
    if (!user || !dbConnected) return;
    try {
      const fileExt = receiptFile.name.split('.').pop();
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage.from('receipts').upload(fileName, receiptFile);
      if (uploadError) throw uploadError;
      const { data: { publicUrl } } = supabase.storage.from('receipts').getPublicUrl(fileName);
      await supabase.from('payments').insert([{ user_id: user.id, amount, receipt_url: publicUrl, status: PaymentStatus.PENDING }]);
      addBroadcast('Yuborildi!', 'success');
      await fetchData();
    } catch (err: any) {
      addBroadcast('Xato: ' + err.message, 'error');
    }
  };

  const processPayment = async (id: string, status: PaymentStatus, reason?: string) => {
    if (!dbConnected) return;
    const payment = payments.find(p => p.id === id);
    if (!payment) return;
    if (status === PaymentStatus.APPROVED) {
      const { data: currentUser } = await supabase.from('users').select('balance').eq('id', payment.userId).single();
      await supabase.from('users').update({ balance: (currentUser?.balance || 0) + payment.amount }).eq('id', payment.userId);
    }
    await supabase.from('payments').update({ status, rejection_reason: reason }).eq('id', id);
    await fetchData();
  };

  const purchaseProduct = async (productId: string, tariffId: string, nickname: string, contactInfo: string) => {
    const product = products.find(p => p.id === productId);
    const tariff = product?.tariffs.find(t => t.id === tariffId);
    if (!product || !tariff || !user || user.balance < tariff.price || !dbConnected) return false;

    const { error: balanceError } = await supabase.from('users').update({ balance: user.balance - tariff.price }).eq('id', user.id);
    if (balanceError) return false;
    
    const { error: orderError } = await supabase.from('orders').insert([{
      user_id: user.id, user_nickname: nickname, contact_info: contactInfo,
      product_name: product.name, tariff_name: tariff.name, price: tariff.price, status: OrderStatus.PENDING
    }]);
    
    await fetchData();
    return !orderError;
  };

  const processOrder = async (id: string, status: OrderStatus) => {
    if (dbConnected) {
      await supabase.from('orders').update({ status }).eq('id', id);
      await fetchData();
    }
  };

  const adminAddUser = async (userData: any, pass: string) => {
    if (dbConnected) {
      const { data } = await supabase.auth.signUp({ email: userData.email, password: pass });
      if (data.user) await supabase.from('users').insert([{ id: data.user.id, ...userData }]);
      await fetchData();
    }
  };

  const adminUpdateUser = async (id: string, updates: Partial<User>) => {
    if (dbConnected) {
      await supabase.from('users').update(updates).eq('id', id);
      await fetchData();
    }
  };

  const updateUserProfile = async (id: string, updates: Partial<User>) => {
    if (dbConnected) {
      const { error } = await supabase.from('users').update(updates).eq('id', id);
      await fetchData();
      return !error;
    }
    return false;
  };

  const deletePayment = async (id: string, adminPass: string) => {
    if (adminPass !== 'qazzaq' || !dbConnected) return false;
    const { error } = await supabase.from('payments').delete().eq('id', id);
    if (!error) await fetchData();
    return !error;
  };

  const deleteOrder = async (id: string, adminPass: string) => {
    if (adminPass !== 'qazzaq' || !dbConnected) return false;
    const { error } = await supabase.from('orders').delete().eq('id', id);
    if (!error) await fetchData();
    return !error;
  };

  const deleteUser = async (id: string, adminPass: string) => {
    if (adminPass !== 'qazzaq' || !dbConnected) return false;
    const { error } = await supabase.from('users').delete().eq('id', id);
    if (!error) await fetchData();
    return !error;
  };

  const addProduct = async (p: Omit<Product, 'id'>) => { 
    if (dbConnected) {
      await supabase.from('products').insert([p]); 
      await fetchData();
    }
  };

  const updateProduct = async (id: string, p: Partial<Product>) => { 
    if (dbConnected) {
      await supabase.from('products').update(p).eq('id', id); 
      await fetchData();
    }
  };

  const deleteProduct = async (id: string, adminPass: string) => {
    if (adminPass !== 'qazzaq' || !dbConnected) return false;
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (!error) await fetchData();
    return !error;
  };
  
  const addBroadcast = (message: string, type: Broadcast['type']) => setBroadcasts(prev => [{ id: Math.random().toString(), message, type, createdAt: new Date().toISOString() }, ...prev]);
  const removeBroadcast = (id: string) => setBroadcasts(prev => prev.filter(b => b.id !== id));
  const addNotification = (userId: string, title: string, message: string, type: Notification['type']) => setNotifications(prev => [{ id: Math.random().toString(), userId, title, message, type, isRead: false, createdAt: new Date().toISOString() }, ...prev]);
  const markNotificationsAsRead = () => setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  const clearNotifications = () => setNotifications([]);
  const deleteNotification = (id: string) => setNotifications(prev => prev.filter(n => n.id !== id));
  const updateConfig = (newConfig: SystemConfig) => setConfig(newConfig);

  return (
    <StoreContext.Provider value={{
      user, users, products, payments, orders, config, logs, broadcasts, notifications, loading, dbConnected,
      login, googleLogin, logout, register,
      updateConfig, addProduct, updateProduct, deleteProduct, seedProducts,
      adminAddUser, adminUpdateUser, updateUserProfile, deleteUser,
      deletePayment, deleteOrder,
      submitPayment, processPayment,
      purchaseProduct, processOrder,
      addBroadcast, removeBroadcast,
      addNotification, markNotificationsAsRead, clearNotifications, deleteNotification
    }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used within StoreProvider');
  return context;
};
