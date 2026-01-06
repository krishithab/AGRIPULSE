import React, { useState } from 'react';
import { User, Camera, Loader2, Languages, Moon, Sun, Shield, ToggleLeft, ToggleRight, Mail, CloudSun, DollarSign } from 'lucide-react';
import { checkCropHealth } from '../services/geminiService';
import { translations } from '../constants';

interface ProfileProps {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  language: string;
  setLanguage: (lang: string) => void;
  user: { name: string; email: string; avatar: string } | null;
  onLogout: () => void; // Kept in interface but not used in UI
}

const Profile: React.FC<ProfileProps> = ({ theme, toggleTheme, language, setLanguage, user }) => {
  const [statusText, setStatusText] = useState('');
  const [statusImage, setStatusImage] = useState<string | null>(null); // Kept for future extension
  const [isChecking, setIsChecking] = useState(false);
  const [healthResult, setHealthResult] = useState<{ status: string; issue: string; advice: string } | null>(null);
  const t = translations[language] || translations['English'];
  
  // Notification State
  const [notifSettings, setNotifSettings] = useState({
    weather: true,
    market: true,
    disease: true
  });

  const toggleNotif = (key: keyof typeof notifSettings) => {
    setNotifSettings(prev => ({...prev, [key]: !prev[key]}));
  };

  const runHealthCheck = async () => {
    if (!statusText) return;
    setIsChecking(true);
    setHealthResult(null);
    try {
      const result = await checkCropHealth(statusText || "Visual check requested", null);
      setHealthResult(result);
    } catch (error) {
      console.error(error);
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <div className="pb-28 pt-6 px-5 animate-slide-up bg-gray-50/50 dark:bg-slate-900 min-h-full">
      
      {/* User Header */}
      <div className="flex flex-col items-center mb-8">
         <div className="relative">
            <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white dark:border-slate-800 shadow-xl mb-4">
              {user?.avatar ? (
                <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-white">
                  <User size={40} />
                </div>
              )}
            </div>
            <div className="absolute bottom-4 right-0 w-6 h-6 bg-green-500 border-2 border-white dark:border-slate-800 rounded-full"></div>
         </div>
         <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{user?.name || 'Farmer'}</h1>
         <p className="text-gray-500 dark:text-gray-400 text-sm font-medium flex items-center gap-1">
           <Mail size={12} /> {user?.email || 'local-user'}
         </p>
      </div>

      {/* Settings Groups */}
      <div className="space-y-6">
        
        {/* General Settings */}
        <section>
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 ml-2">{t.general}</h3>
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
            
            {/* Theme Toggle */}
            <div className="p-4 flex items-center justify-between border-b border-gray-50 dark:border-gray-700">
               <div className="flex items-center gap-3">
                  <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded-xl text-gray-600 dark:text-gray-300">
                    {theme === 'light' ? <Sun size={18} /> : <Moon size={18} />}
                  </div>
                  <span className="font-semibold text-gray-900 dark:text-white text-sm">{t.darkMode}</span>
               </div>
               <button 
                 onClick={toggleTheme}
                 className={`w-11 h-6 rounded-full p-1 transition-colors relative ${theme === 'light' ? 'bg-gray-200' : 'bg-green-500'}`}
               >
                 <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${theme === 'light' ? 'translate-x-0' : 'translate-x-5'}`} />
               </button>
            </div>

            {/* Language */}
            <div className="p-4 flex items-center justify-between">
               <div className="flex items-center gap-3">
                  <div className="bg-purple-50 dark:bg-purple-900/20 p-2 rounded-xl text-purple-600 dark:text-purple-400"><Languages size={18} /></div>
                  <span className="font-semibold text-gray-900 dark:text-white text-sm">{t.language}</span>
               </div>
               <select 
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="bg-transparent border-none text-sm text-gray-500 dark:text-gray-400 font-medium p-0 pr-8 text-right focus:ring-0 cursor-pointer outline-none"
               >
                  <option>English</option>
                  <option>Hindi</option>
                  <option>Marathi</option>
                  <option>Tamil</option>
                  <option>Telugu</option>
                  <option>Kannada</option>
                  <option>Malayalam</option>
               </select>
            </div>
          </div>
        </section>

        {/* Notification Settings */}
        <section>
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 ml-2">{t.notifications}</h3>
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
             
             {/* Weather Alerts */}
             <div className="p-4 flex items-center justify-between border-b border-gray-50 dark:border-gray-700">
                <div className="flex items-center gap-3">
                   <div className="bg-blue-50 dark:bg-blue-900/20 p-2 rounded-xl text-blue-600 dark:text-blue-400"><CloudSun size={18} /></div>
                   <div>
                     <p className="font-semibold text-gray-900 dark:text-white text-sm">{t.weatherAlerts}</p>
                   </div>
                </div>
                <button onClick={() => toggleNotif('weather')}>
                   {notifSettings.weather ? <ToggleRight size={28} className="text-green-500" /> : <ToggleLeft size={28} className="text-gray-300" />}
                </button>
             </div>

             {/* Market Updates */}
             <div className="p-4 flex items-center justify-between border-b border-gray-50 dark:border-gray-700">
                <div className="flex items-center gap-3">
                   <div className="bg-green-50 dark:bg-green-900/20 p-2 rounded-xl text-green-600 dark:text-green-400"><DollarSign size={18} /></div>
                   <div>
                     <p className="font-semibold text-gray-900 dark:text-white text-sm">{t.marketPrices}</p>
                   </div>
                </div>
                <button onClick={() => toggleNotif('market')}>
                   {notifSettings.market ? <ToggleRight size={28} className="text-green-500" /> : <ToggleLeft size={28} className="text-gray-300" />}
                </button>
             </div>

             {/* Disease Alerts */}
             <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                   <div className="bg-red-50 dark:bg-red-900/20 p-2 rounded-xl text-red-600 dark:text-red-400"><Shield size={18} /></div>
                   <div>
                     <p className="font-semibold text-gray-900 dark:text-white text-sm">{t.diseaseRisk}</p>
                   </div>
                </div>
                <button onClick={() => toggleNotif('disease')}>
                   {notifSettings.disease ? <ToggleRight size={28} className="text-green-500" /> : <ToggleLeft size={28} className="text-gray-300" />}
                </button>
             </div>
          </div>
        </section>
        
        {/* Quick Health Check (Compact) */}
        <section>
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 ml-2">{t.tools}</h3>
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl p-5 text-white shadow-lg shadow-blue-500/20">
              <div className="flex items-center gap-3 mb-2">
                <Camera size={20} />
                <h2 className="font-bold text-sm">{t.quickCheck}</h2>
              </div>
              <div className="flex gap-2">
                <input 
                  className="flex-1 bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-sm text-white placeholder-blue-200 focus:outline-none focus:bg-white/20"
                  placeholder="Describe issue..."
                  value={statusText}
                  onChange={(e) => setStatusText(e.target.value)}
                />
                <button 
                  onClick={runHealthCheck}
                  disabled={isChecking || !statusText}
                  className="bg-white text-blue-600 px-3 rounded-xl font-bold text-sm disabled:opacity-50"
                >
                  {isChecking ? <Loader2 className="animate-spin" size={16} /> : t.go}
                </button>
              </div>
              {healthResult && (
                <div className="mt-3 p-2 bg-black/20 rounded-lg backdrop-blur-sm border border-white/10 text-xs">
                    <span className="font-bold text-white">{healthResult.status}:</span> {healthResult.issue}
                </div>
              )}
          </div>
        </section>

        <div className="text-center pb-4 pt-4">
          <p className="text-xs text-gray-400 font-medium">AgriPulse v1.4</p>
        </div>

      </div>
    </div>
  );
};

export default Profile;