
import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { useNavigate } from 'react-router-dom';
import { LogIn, UserPlus, Mail, Lock, ShieldCheck, Eye, EyeOff, User, ExternalLink, CheckSquare, Square, AlertCircle, HelpCircle, X } from 'lucide-react';

export const Login: React.FC = () => {
  const { login, register, googleLogin, addBroadcast, user } = useStore();
  const [email, setEmail] = useState('');
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showGoogleHelp, setShowGoogleHelp] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  const handleGoogleAuth = async () => {
    try {
      setLoading(true);
      setErrorMsg(null);
      await googleLogin();
      // Supabase OAuth performs a redirect, so the remaining logic 
      // is handled via the onAuthStateChange in StoreContext.
    } catch (err: any) {
      setErrorMsg('Google Login xatoligi: ' + err.message);
      if (err.message.includes('403')) {
        setShowGoogleHelp(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!agreed && !isLogin) {
      setErrorMsg('Iltimos, offerta shartlariga rozilik bildiring!');
      return;
    }
    
    setLoading(true);
    
    if (isLogin) {
      const res = await login(email, password);
      if (res.success) {
        addBroadcast('Xush kelibsiz!', 'success');
        navigate('/');
      } else {
        setErrorMsg(res.message || 'Email yoki parol xato.');
      }
    } else {
      if (password !== confirmPassword) {
        setErrorMsg('Parollar mos kelmadi!');
        setLoading(false);
        return;
      }
      const res = await register(email, nickname, password);
      if (res.success) {
        addBroadcast("Muvaffaqiyatli ro'yxatdan o'tdingiz!", 'success');
        setIsLogin(true);
      } else {
        setErrorMsg(res.message || "Ro'yxatdan o'tishda xatolik yuz berdi.");
      }
    }
    setLoading(false);
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8 bg-slate-900 border border-slate-800 p-10 rounded-[3rem] shadow-2xl relative overflow-hidden animate-scale-in">
        <div className="absolute -top-20 -right-20 w-48 h-48 bg-emerald-500/10 blur-[80px] rounded-full" />
        
        <div className="text-center">
          <div className="w-20 h-20 bg-emerald-500 rounded-3xl flex items-center justify-center mx-auto mb-6 emerald-glow transform hover:rotate-6 transition-transform">
            <ShieldCheck size={40} className="text-white" />
          </div>
          <h2 className="text-4xl font-minecraft text-emerald-400 tracking-widest uppercase">SUNLITE.GG</h2>
          <p className="text-slate-500 mt-2 uppercase text-[10px] font-bold tracking-[0.3em]">{isLogin ? 'Xush kelibsiz!' : 'Yangi Gamer yaratish'}</p>
        </div>

        {errorMsg && (
          <div className="bg-rose-500/10 border border-rose-500/20 p-4 rounded-2xl flex items-start space-x-3 animate-shake">
            <AlertCircle className="text-rose-500 shrink-0" size={18} />
            <div className="space-y-1">
              <p className="text-[10px] text-rose-200 font-bold uppercase tracking-wider">{errorMsg}</p>
              {showGoogleHelp && (
                <button 
                  onClick={() => setShowGoogleHelp(true)} 
                  className="text-[9px] text-emerald-400 underline uppercase font-bold"
                >
                  403 xatoligini tuzatish bo'yicha yordam
                </button>
              )}
            </div>
          </div>
        )}

        {showGoogleHelp && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 p-5 rounded-2xl space-y-3 animate-fade-in relative">
            <button onClick={() => setShowGoogleHelp(false)} className="absolute top-2 right-2 text-slate-500"><X size={14}/></button>
            <div className="flex items-center space-x-2 text-emerald-400">
               <HelpCircle size={16} />
               <p className="text-[10px] font-bold uppercase">Google 403 xatoligini tuzatish:</p>
            </div>
            <ol className="text-[9px] text-slate-400 space-y-1 list-decimal pl-4 uppercase font-bold tracking-tight">
               <li>Google Cloud Console -> OAuth Consent Screen bo'limiga o'ting.</li>
               <li>"Test users" qismiga o'zingizning Google emailingizni qo'shing.</li>
               <li>Yoki loyihani "Production" holatiga o'tkazing (Publish App).</li>
               <li>Redirect URI: https://wkehzoueixczadffhttm.supabase.co/auth/v1/callback ekanligini tekshiring.</li>
            </ol>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-4">
            {!isLogin && (
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-500 transition-colors" size={20} />
                <input 
                  type="text" required value={nickname} onChange={(e) => setNickname(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 pl-12 pr-4 py-4 rounded-2xl focus:outline-none focus:border-emerald-500 transition-all font-bold text-emerald-400 font-minecraft text-xl tracking-widest"
                  placeholder="Nickname"
                />
              </div>
            )}
            
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-500 transition-colors" size={20} />
              <input 
                type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 pl-12 pr-4 py-4 rounded-2xl focus:outline-none focus:border-emerald-500 transition-all font-bold text-slate-300"
                placeholder="Email manzilingiz"
              />
            </div>

            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-500 transition-colors" size={20} />
              <input 
                type={showPass ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 pl-12 pr-12 py-4 rounded-2xl focus:outline-none focus:border-emerald-500 transition-all font-bold text-slate-300 tracking-widest"
                placeholder="Parolingiz"
              />
              <button 
                type="button" onClick={() => setShowPass(!showPass)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 hover:text-emerald-500"
              >
                {showPass ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            {!isLogin && (
              <div className="relative group animate-fade-in">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-500 transition-colors" size={20} />
                <input 
                  type={showPass ? "text" : "password"} required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 pl-12 pr-4 py-4 rounded-2xl focus:outline-none focus:border-emerald-500 transition-all font-bold text-slate-300 tracking-widest"
                  placeholder="Tasdiqlash"
                />
              </div>
            )}
          </div>

          {!isLogin && (
            <div className="flex items-start space-x-3 p-2 group cursor-pointer" onClick={() => setAgreed(!agreed)}>
               {agreed ? <CheckSquare className="text-emerald-500 shrink-0" size={20}/> : <Square className="text-slate-700 shrink-0" size={20}/>}
               <p className="text-[10px] text-slate-500 font-bold uppercase leading-relaxed tracking-wider">
                 Men saytning <a href="https://docs.google.com/document/d/1-JjU97WU0KJ1wRVgFjrhHSfd4pyO8cHT_27XibObra0/edit?usp=sharing" target="_blank" className="text-emerald-500 hover:underline inline-flex items-center">foydalanish shartlari va ommaviy offertasiga <ExternalLink size={10} className="ml-1"/></a> roziman.
               </p>
            </div>
          )}

          <button 
            type="submit" disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 text-white py-5 rounded-2xl font-bold transition-all emerald-glow flex items-center justify-center space-x-3 uppercase tracking-[0.2em] text-sm"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                {isLogin ? <LogIn size={20} /> : <UserPlus size={20} />}
                <span>{isLogin ? 'TIZIMGA KIRISH' : "RO'YXATDAN O'TISH"}</span>
              </>
            )}
          </button>
        </form>

        <div className="relative py-4">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-800/50"></div>
          </div>
          <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-[0.4em]">
            <span className="bg-slate-900 px-6 text-slate-600">YOKI</span>
          </div>
        </div>

        <div className="space-y-4">
          <button 
            onClick={handleGoogleAuth}
            disabled={loading}
            className="w-full bg-white text-slate-900 hover:bg-slate-100 py-3 rounded-full font-bold flex items-center justify-center space-x-3 transition-all shadow-lg"
          >
            <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
            <span className="text-sm">Google orqali davom etish</span>
          </button>
        </div>

        <div className="text-center pt-2">
          <button 
            onClick={() => {
              setIsLogin(!isLogin);
              setEmail(''); setPassword(''); setConfirmPassword(''); setNickname('');
              setErrorMsg(null);
              setShowGoogleHelp(false);
            }}
            className="text-emerald-50 text-[10px] font-bold uppercase tracking-[0.2em] hover:text-emerald-400 transition-colors bg-slate-800/50 px-4 py-2 rounded-full"
          >
            {isLogin ? "Hali hisobingiz yo'qmi? Ro'yxatdan o'ting" : "Hisobingiz bormi? Tizimga kiring"}
          </button>
        </div>
      </div>
    </div>
  );
};
