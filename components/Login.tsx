import React, { useState } from 'react';
import { Sprout, Loader2, ArrowRight } from 'lucide-react';
import { translations } from '../constants';

interface LoginProps {
  onLogin: (user: { name: string; email: string; avatar: string }) => void;
  language?: string;
}

const Login: React.FC<LoginProps> = ({ onLogin, language = 'English' }) => {
  const [loading, setLoading] = useState(false);
  const t = translations[language] || translations['English'];

  const handleEnter = () => {
    setLoading(true);
    setTimeout(() => {
      onLogin({
        name: 'Farmer',
        email: 'farmer@agri-nexus.local',
        avatar: '' 
      });
      setLoading(false);
    }, 800);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 dark:bg-slate-950 px-4 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-64 h-64 bg-green-500/10 rounded-full blur-[80px] -translate-x-1/2 -translate-y-1/2"></div>
      <div className="absolute bottom-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-[80px] translate-x-1/2 translate-y-1/2"></div>

      <div className="w-full max-w-sm bg-white dark:bg-slate-900 p-8 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-800 relative z-10 text-center animate-slide-up">
        <div className="w-20 h-20 bg-green-100 dark:bg-green-900/20 rounded-3xl flex items-center justify-center mx-auto mb-6 text-green-600 dark:text-green-400 shadow-lg shadow-green-500/20">
           <Sprout size={40} />
        </div>
        
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{t.welcome}</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-10 leading-relaxed">
          {t.subtitle}
        </p>

        <button 
          onClick={handleEnter}
          disabled={loading}
          className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-6 rounded-2xl transition-all flex items-center justify-center gap-3 shadow-xl shadow-green-600/30 active:scale-95 group"
        >
          {loading ? (
            <Loader2 className="animate-spin" size={20} />
          ) : (
            <>
              <span className="text-lg">{t.enter}</span>
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </button>

        <p className="mt-8 text-xs text-gray-400">
          v1.4 • AgriPulse Local
        </p>
      </div>
    </div>
  );
};

export default Login;