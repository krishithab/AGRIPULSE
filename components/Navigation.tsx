import React from 'react';
import { Home, ClipboardList, Stethoscope, TrendingUp, User, Sprout } from 'lucide-react';
import { AppView } from '../types';
import { translations } from '../constants';

interface NavigationProps {
  currentView: AppView;
  setView: (view: AppView) => void;
  language?: string;
}

const Navigation: React.FC<NavigationProps> = ({ currentView, setView, language = 'English' }) => {
  const t = translations[language] || translations['English'];

  const navItems = [
    { view: AppView.DASHBOARD, icon: Home, label: t.home },
    { view: AppView.TASKS, icon: ClipboardList, label: t.tasks },
    { view: AppView.DOCTOR, icon: Stethoscope, label: t.doctor },
    { view: AppView.MARKET, icon: TrendingUp, label: t.market },
    { view: AppView.PROFILE, icon: User, label: t.profile },
  ];

  return (
    <>
      {/* Mobile Bottom Navigation */}
      <div className="md:hidden absolute bottom-0 left-0 right-0 z-50 px-4 pb-4 pt-2 pointer-events-none">
        <div className="pointer-events-auto glass dark:bg-slate-800/90 rounded-2xl shadow-lg border border-white/20 dark:border-white/5 backdrop-blur-md">
          <div className="flex justify-around items-center h-16">
            {navItems.map((item) => {
              const isActive = currentView === item.view;
              return (
                <button
                  key={item.view}
                  onClick={() => setView(item.view)}
                  className="relative flex flex-col items-center justify-center w-full h-full group"
                >
                  <div className={`transition-all duration-300 p-1.5 rounded-xl ${
                    isActive 
                      ? 'bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400 translate-y-[-4px]' 
                      : 'text-gray-400 dark:text-slate-500 hover:text-gray-600 dark:hover:text-gray-300'
                  }`}>
                    <item.icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                  </div>
                  <span className={`text-[10px] font-semibold transition-all duration-300 absolute bottom-1 ${
                    isActive ? 'opacity-100 translate-y-0 text-green-700 dark:text-green-400' : 'opacity-0 translate-y-2'
                  }`}>
                    {item.label}
                  </span>
                  {isActive && (
                    <div className="absolute -bottom-1 w-1 h-1 bg-green-500 rounded-full" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Desktop Sidebar Navigation */}
      <div className="hidden md:flex flex-col w-64 h-full bg-white dark:bg-slate-900 border-r border-gray-200 dark:border-gray-800 p-6 z-50 relative">
        <div className="mb-10 pl-2">
           <h1 className="text-2xl font-bold text-green-600 tracking-tight flex items-center gap-3">
             <div className="w-8 h-8 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
               <Sprout size={20} className="fill-current" />
             </div>
             {t.appTitle}
           </h1>
           <p className="text-xs text-gray-400 font-medium pl-11 -mt-1">Farmer Companion</p>
        </div>
        
        <div className="space-y-2 flex-1">
           {navItems.map((item) => {
             const isActive = currentView === item.view;
             return (
               <button
                 key={item.view}
                 onClick={() => setView(item.view)}
                 className={`w-full flex items-center gap-4 p-3.5 rounded-xl transition-all duration-200 group relative overflow-hidden ${
                    isActive 
                      ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 shadow-sm' 
                      : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-800 hover:text-gray-700 dark:hover:text-gray-200'
                 }`}
               >
                 {isActive && <div className="absolute left-0 top-0 bottom-0 w-1 bg-green-500 rounded-full my-2"></div>}
                 <item.icon size={20} strokeWidth={isActive ? 2.5 : 2} className={`ml-1 ${isActive ? 'text-green-600 dark:text-green-400' : 'group-hover:text-gray-700 dark:group-hover:text-gray-300'}`} />
                 <span className="font-semibold text-sm">{item.label}</span>
               </button>
             )
           })}
        </div>
        
        <div className="mt-auto p-4 bg-gray-50 dark:bg-slate-800/50 rounded-2xl border border-gray-100 dark:border-gray-800">
           <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                 <User size={16} />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-900 dark:text-white">Pro Plan</p>
                <p className="text-[10px] text-gray-500 dark:text-gray-400">Active</p>
              </div>
           </div>
        </div>
      </div>
    </>
  );
};

export default Navigation;