
import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { Category, Product, Tariff } from '../types';
import { ShoppingCart, Clock, Crown, Coins, Package, Gavel, AlertTriangle, SearchX, X } from 'lucide-react';

export const Store: React.FC = () => {
  const { products, user, purchaseProduct, addBroadcast } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<Category | 'ALL'>('ALL');
  const [buyingId, setBuyingId] = useState<string | null>(null);
  const [nickname, setNickname] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedTariff, setSelectedTariff] = useState<Tariff | null>(null);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (showModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [showModal]);

  const filteredProducts = products.filter(p => 
    p.active && (selectedCategory === 'ALL' || p.category === selectedCategory)
  );

  const getCategoryTheme = (category: Category) => {
    switch (category) {
      case Category.RANKS:
        return { 
          icon: <Crown size={48} />, 
          color: 'text-emerald-400', 
          bg: 'bg-emerald-500/10',
          border: 'group-hover:border-emerald-500/50'
        };
      case Category.COINS:
        return { 
          icon: <Coins size={48} />, 
          color: 'text-amber-400', 
          bg: 'bg-amber-500/10',
          border: 'group-hover:border-amber-500/50'
        };
      case Category.KEYS:
        return { 
          icon: <Package size={48} />, 
          color: 'text-blue-400', 
          bg: 'bg-blue-500/10',
          border: 'group-hover:border-blue-500/50'
        };
      case Category.UNBAN:
        return { 
          icon: <Gavel size={48} />, 
          color: 'text-rose-500', 
          bg: 'bg-rose-500/10',
          border: 'group-hover:border-rose-500/50'
        };
      default:
        return { 
          icon: <Crown size={48} />, 
          color: 'text-slate-400', 
          bg: 'bg-slate-500/10',
          border: 'group-hover:border-slate-500/50'
        };
    }
  };

  const handlePurchaseClick = (product: Product) => {
    if (!user) {
      addBroadcast('Xarid qilish uchun tizimga kiring!', 'warning');
      return;
    }
    setSelectedProduct(product);
    setSelectedTariff(product.tariffs[0] || null);
    setNickname(user.nickname);
    setShowModal(true);
  };

  const confirmPurchase = async () => {
    if (!selectedProduct || !selectedTariff || !nickname || !contactInfo) {
      addBroadcast('Iltimos, barcha maydonlarni to\'ldiring!', 'warning');
      return;
    }
    
    if (user!.balance < selectedTariff.price) {
      addBroadcast('Balansingiz yetarli emas!', 'warning');
      return;
    }

    setBuyingId(selectedProduct.id);
    const success = await purchaseProduct(selectedProduct.id, selectedTariff.id, nickname, contactInfo);
    setBuyingId(null);
    
    if (success) {
      addBroadcast('Buyurtma qabul qilindi! Admin tasdig\'ini kiting.', 'success');
      setContactInfo('');
      setShowModal(false);
    } else {
      addBroadcast('Xatolik yuz berdi.', 'warning');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-16 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-16 gap-8">
        <div>
          <h1 className="text-5xl font-minecraft text-emerald-400 mb-2 tracking-wide uppercase">DO'KON</h1>
          <p className="text-slate-500 font-medium uppercase text-[10px] tracking-[0.2em]">Server imkoniyatlarini kengaytiring</p>
        </div>
        
        <div className="flex flex-wrap gap-2">
          {['ALL', ...Object.values(Category)].map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat as any)}
              className={`px-8 py-3 rounded-2xl font-bold transition-all uppercase text-xs tracking-widest ${
                selectedCategory === cat 
                ? 'bg-emerald-600 text-white emerald-glow' 
                : 'bg-slate-900 text-slate-400 border border-slate-800 hover:border-emerald-500/50'
              }`}
            >
              {cat === 'ALL' ? 'Barchasi' : cat}
            </button>
          ))}
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="text-center py-32 bg-slate-900/30 rounded-[3rem] border border-slate-800 border-dashed">
           <SearchX className="mx-auto text-slate-700 mb-6" size={80} />
           <h3 className="text-2xl font-minecraft text-slate-400 uppercase tracking-widest">Mahsulotlar topilmadi</h3>
           <p className="text-slate-600 text-sm mt-2">Hozircha ushbu kategoriyada mahsulotlar mavjud emas.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map(product => {
            const theme = getCategoryTheme(product.category);
            const minPrice = Math.min(...product.tariffs.map(t => t.price));
            return (
              <div key={product.id} className={`group bg-slate-900/50 border border-slate-800 rounded-[2.5rem] overflow-hidden ${theme.border} transition-all flex flex-col`}>
                <div className={`relative h-48 bg-slate-950 flex items-center justify-center overflow-hidden`}>
                  <div className={`absolute inset-0 ${theme.bg} opacity-20 blur-2xl group-hover:scale-150 transition-transform duration-700`}></div>
                  <div className={`transform group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 z-10 ${theme.color}`}>
                     {theme.icon}
                  </div>
                </div>
                <div className="p-8 flex-grow flex flex-col">
                  <div className="flex items-center justify-between mb-3">
                     <h3 className="text-2xl font-bold font-minecraft tracking-wide group-hover:text-emerald-400 transition-colors uppercase">{product.name}</h3>
                     <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full border border-slate-800 uppercase tracking-widest text-slate-500`}>{product.category}</span>
                  </div>
                  <p className="text-slate-400 text-xs mb-8 line-clamp-2 leading-relaxed">{product.description}</p>
                  <div className="mt-auto pt-6 border-t border-slate-800 flex items-center justify-between">
                    <div>
                      <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mb-1">Narxi:</p>
                      <p className="text-xl font-bold text-emerald-400">{minPrice.toLocaleString()} <span className="text-[10px]">UZS</span></p>
                    </div>
                    <button onClick={() => handlePurchaseClick(product)} className="bg-emerald-600 hover:bg-emerald-500 p-4 rounded-2xl transition-all emerald-glow">
                      <ShoppingCart size={20} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal - Fully Responsive & Fixed Center */}
      {showModal && selectedProduct && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/95 backdrop-blur-md transition-opacity" onClick={() => setShowModal(false)}></div>
          
          <div className="relative bg-slate-900 border border-slate-800 w-full max-w-lg rounded-[2.5rem] sm:rounded-[3rem] shadow-2xl animate-scale-in transition-all flex flex-col max-h-[90vh] overflow-hidden">
            
            <div className="absolute top-6 right-6 z-20">
              <button onClick={() => setShowModal(false)} className="p-2 text-slate-500 hover:text-white transition-colors bg-slate-950/50 rounded-full">
                <X size={24} />
              </button>
            </div>

            <div className="p-6 sm:p-10 overflow-y-auto custom-scrollbar flex-grow">
              <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-2xl mb-8 flex items-start space-x-3">
                 <AlertTriangle className="text-amber-500 shrink-0 mt-1" size={18} />
                 <p className="text-[10px] text-amber-200 font-bold uppercase leading-relaxed tracking-wider">
                   DIQQAT: Nicknameni 100% to'g'ri yozganingizga ishonch hosil qiling. Xato bo'lsa, mahsulot boshqa gamerga o'tib ketadi!
                 </p>
              </div>

              <h2 className="text-3xl font-minecraft text-emerald-400 mb-2 uppercase tracking-widest">HARID QILISH</h2>
              <p className="text-slate-400 mb-8 uppercase text-[10px] font-bold tracking-widest">Mahsulot: <span className="text-white">{selectedProduct.name}</span></p>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">O'yindagi Nickname</label>
                  <input 
                    type="text" value={nickname} onChange={(e) => setNickname(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 p-4 rounded-2xl focus:border-emerald-500 outline-none transition-all font-bold text-emerald-400 font-minecraft text-xl tracking-widest"
                    placeholder="Gamer_Name"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Aloqa uchun (Telegram / Tel)</label>
                  <input 
                    type="text" value={contactInfo} onChange={(e) => setContactInfo(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 p-4 rounded-2xl focus:border-emerald-500 outline-none transition-all font-bold text-white text-sm"
                    placeholder="@username yoki +998..."
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Tarifni tanlang</label>
                  <div className="space-y-3">
                    {selectedProduct.tariffs.map(t => (
                      <button
                        key={t.id} onClick={() => setSelectedTariff(t)}
                        className={`w-full flex items-center justify-between p-4 rounded-2xl border-2 transition-all ${
                          selectedTariff?.id === t.id ? 'bg-emerald-500/10 border-emerald-500' : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center space-x-3 text-left">
                          <Clock size={16} className={selectedTariff?.id === t.id ? 'text-emerald-400' : 'text-slate-500'} />
                          <div>
                            <p className="font-bold text-xs uppercase">{t.name}</p>
                            <p className="text-[9px] text-slate-500 uppercase">{t.duration}</p>
                          </div>
                        </div>
                        <p className="font-bold text-emerald-400 font-minecraft text-lg">{t.price.toLocaleString()} UZS</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-10 border-t border-slate-800/50 bg-slate-900/80 backdrop-blur-md">
              <div className="flex gap-4">
                <button onClick={() => setShowModal(false)} className="flex-1 py-4 rounded-2xl font-bold border border-slate-800 hover:bg-slate-800 transition-colors uppercase text-[10px] tracking-widest">Bekor qilish</button>
                <button onClick={confirmPurchase} disabled={!nickname || !contactInfo || !selectedTariff || !!buyingId} className="flex-[1.5] bg-emerald-600 hover:bg-emerald-500 py-4 rounded-2xl font-bold transition-all emerald-glow disabled:opacity-50 flex items-center justify-center space-x-2 uppercase text-[10px] tracking-widest">
                  {buyingId ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><ShoppingCart size={18} /><span>Tasdiqlash</span></>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
