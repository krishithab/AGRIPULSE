import React, { useState, useEffect } from 'react';
import { Plus, AlertTriangle, CloudSun, Database, Globe, Eye, Map, Bell, ShieldAlert, Wind, Droplets, X, Loader2, ThermometerSun, MoreHorizontal } from 'lucide-react';
import { AppView, Crop, Notification } from '../types';
import { translations } from '../constants';

interface DashboardProps {
  setView: (view: AppView) => void;
  onSelectCrop: (crop: Crop) => void;
  crops: Crop[];
  language?: string;
}

const Dashboard: React.FC<DashboardProps> = ({ setView, onSelectCrop, crops, language = 'English' }) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [weather, setWeather] = useState<any>(null);
  const [loadingWeather, setLoadingWeather] = useState(true);
  const t = translations[language] || translations['English'];

  // Fetch Real Weather Data
  useEffect(() => {
    const fetchRealData = async () => {
      setLoadingWeather(true);
      try {
        let lat = 21.1458;
        let lon = 79.0882;

        if (navigator.geolocation) {
          try {
            const position = await new Promise<GeolocationPosition>((resolve, reject) => {
               navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
            });
            lat = position.coords.latitude;
            lon = position.coords.longitude;
          } catch (e) {
            console.log("Using default location");
          }
        }

        const response = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation,weather_code&daily=precipitation_probability_max&timezone=auto`
        );
        const data = await response.json();
        setWeather(data);

        const newNotifications: Notification[] = [];
        const precipProb = data.daily?.precipitation_probability_max?.[0] || 0;
        const currentTemp = data.current?.temperature_2m;

        if (precipProb > 60) {
          newNotifications.push({
            id: 'weather-1',
            time: 'Now',
            title: 'Rain Alert',
            message: `High chance of rain (${precipProb}%) today. Delay spraying.`,
            type: 'weather'
          });
        }
        
        if (currentTemp > 35) {
           newNotifications.push({
            id: 'weather-2',
            time: 'Now',
            title: 'Heat Stress',
            message: `Temperature is ${currentTemp}°C. Ensure irrigation.`,
            type: 'weather'
          });
        }

        newNotifications.push({
          id: 'market-1',
          time: '09:30 AM',
          title: 'Market Update',
          message: 'Mandi prices updated. Check Market Advisor.',
          type: 'market'
        });

        setNotifications(newNotifications);

      } catch (error) {
        console.error("Failed to fetch real data", error);
      } finally {
        setLoadingWeather(false);
      }
    };

    fetchRealData();
  }, []);

  const getRiskData = () => {
    if (!weather) return [
      { type: 'Pest', name: 'Loading...', level: 0, trend: 'stable' }
    ];

    const humidity = weather.current?.relative_humidity_2m || 50;
    const temp = weather.current?.temperature_2m || 25;

    const fungalRisk = (humidity > 70 && temp > 20 && temp < 30) ? 85 : 30;
    const pestRisk = (temp > 30) ? 75 : 40;

    return [
      { type: 'Fungal', name: 'Blight / Rust', level: fungalRisk, trend: fungalRisk > 50 ? 'rising' : 'stable' },
      { type: 'Pest', name: 'Bollworm', level: pestRisk, trend: pestRisk > 50 ? 'rising' : 'stable' },
    ];
  };

  const regionalRisks = getRiskData();

  return (
    <div className="space-y-6 pb-28 md:pb-8 px-5 pt-8 bg-gray-50/50 dark:bg-slate-900 min-h-full">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}
          </p>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">{t.appTitle}</h1>
        </div>
        <button 
             onClick={() => setShowNotifications(!showNotifications)}
             className="p-3 rounded-full bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 shadow-sm border border-gray-100 dark:border-gray-700 hover:scale-105 transition-transform relative"
           >
             <Bell size={22} />
             {notifications.length > 0 && <span className="absolute top-2 right-2.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white dark:border-slate-800 animate-pulse"></span>}
        </button>
      </div>

      {/* Notifications Dropdown */}
      {showNotifications && (
        <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)}>
          <div className="absolute top-24 right-5 md:right-10 lg:right-20 w-80 glass dark:bg-slate-800/95 rounded-2xl shadow-2xl border border-white/40 dark:border-gray-700 overflow-hidden animate-fade-in" onClick={e => e.stopPropagation()}>
             <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-white/50 dark:bg-slate-800/50">
               <h3 className="font-bold text-gray-800 dark:text-white">{t.notifications}</h3>
               <button onClick={() => setShowNotifications(false)}><X size={18} className="text-gray-400" /></button>
             </div>
             <div className="max-h-72 overflow-y-auto">
               {notifications.length === 0 ? (
                 <div className="p-6 text-center text-sm text-gray-400">All clear! No alerts.</div>
               ) : (
                 notifications.map(n => (
                   <div key={n.id} className="p-4 border-b border-gray-50 dark:border-gray-700 hover:bg-gray-50/80 dark:hover:bg-slate-700/50 transition-colors">
                      <div className="flex justify-between items-start mb-1.5">
                        <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full tracking-wide ${
                          n.type === 'weather' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300' : 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300'
                        }`}>{n.type.toUpperCase()}</span>
                        <span className="text-[10px] font-medium text-gray-400">{n.time}</span>
                      </div>
                      <h4 className="text-sm font-bold text-gray-800 dark:text-gray-200">{n.title}</h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">{n.message}</p>
                   </div>
                 ))
               )}
             </div>
          </div>
        </div>
      )}

      {/* Desktop Grid Layout for Weather & Risk */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weather Card - Gradient */}
        <div className="lg:col-span-2 relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-500 via-purple-600 to-indigo-700 text-white shadow-xl shadow-indigo-500/20">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full -translate-y-32 translate-x-16 blur-3xl"></div>
          <div className="relative p-6 h-full flex flex-col justify-between">
            {loadingWeather ? (
              <div className="flex flex-col items-center justify-center py-8 gap-3 h-full">
                 <Loader2 className="animate-spin text-white/70" size={24} />
                 <span className="text-xs font-medium text-white/70">Connecting to Satellite...</span>
              </div>
            ) : (
              <>
                <div className="flex justify-between items-start mb-6">
                  <div>
                     <div className="flex items-center gap-2 mb-1">
                        <span className="bg-white/20 backdrop-blur-md px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase">Live Now</span>
                        <span className="text-[10px] text-white/80 font-medium flex items-center gap-1"><Map size={10} /> Local Field</span>
                     </div>
                     <h2 className="text-4xl lg:text-5xl font-bold tracking-tighter">{weather?.current?.temperature_2m}°</h2>
                     <p className="text-indigo-100 text-sm font-medium">Clear Sky</p>
                  </div>
                  <CloudSun size={48} className="text-yellow-300 drop-shadow-lg lg:w-20 lg:h-20" />
                </div>
                
                <div className="grid grid-cols-3 gap-2 bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/10">
                   <div className="text-center">
                      <Droplets size={18} className="mx-auto mb-1 text-blue-200" />
                      <p className="text-[10px] text-indigo-100 mb-0.5">Humidity</p>
                      <p className="font-bold text-sm">{weather?.current?.relative_humidity_2m}%</p>
                   </div>
                   <div className="text-center border-l border-white/10">
                      <Wind size={18} className="mx-auto mb-1 text-teal-200" />
                      <p className="text-[10px] text-indigo-100 mb-0.5">Wind</p>
                      <p className="font-bold text-sm">{weather?.current?.wind_speed_10m} <span className="text-[10px] font-normal">km/h</span></p>
                   </div>
                   <div className="text-center border-l border-white/10">
                      <ThermometerSun size={18} className="mx-auto mb-1 text-orange-200" />
                      <p className="text-[10px] text-indigo-100 mb-0.5">Precip</p>
                      <p className="font-bold text-sm">{weather?.daily?.precipitation_probability_max?.[0]}%</p>
                   </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Risk Radar */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 flex flex-col justify-center">
          <div className="flex justify-between items-center mb-6">
             <div className="flex items-center gap-3">
                <div className="p-2 bg-red-50 dark:bg-red-900/20 rounded-xl text-red-500">
                  <ShieldAlert size={20} />
                </div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">{t.riskRadar}</h2>
             </div>
             <span className="flex items-center gap-1.5 text-[10px] font-bold text-red-500 bg-red-50 dark:bg-red-900/20 px-2.5 py-1 rounded-full animate-pulse">
               <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span> LIVE
             </span>
          </div>

          {/* Improved Gauge */}
          <div className="mb-6">
            <div className="h-3 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden relative">
               <div 
                 className="absolute top-0 left-0 h-full bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-500 rounded-full transition-all duration-1000 ease-out"
                 style={{ width: `${Math.max(...regionalRisks.map(r => r.level))}%` }}
               ></div>
            </div>
            <div className="flex justify-between mt-2 text-[10px] font-bold text-gray-400 tracking-wider">
               <span>{t.safe}</span>
               <span>{t.caution}</span>
               <span>{t.critical}</span>
            </div>
          </div>

          <div className="space-y-3">
            {regionalRisks.map((risk, i) => (
               <div key={i} className="flex justify-between items-center p-3 rounded-2xl bg-gray-50 dark:bg-slate-700/30 border border-gray-100 dark:border-gray-700/50">
                  <div className="flex items-center gap-3">
                     <div className={`w-2 h-10 rounded-full ${risk.level > 70 ? 'bg-red-500' : 'bg-amber-400'}`}></div>
                     <div>
                        <h4 className="font-bold text-gray-900 dark:text-white text-sm">{risk.name}</h4>
                        <p className="text-[11px] text-gray-500 dark:text-gray-400">{risk.type} {t.risk}</p>
                     </div>
                  </div>
                  <div className="text-right">
                     <span className="text-sm font-bold text-gray-900 dark:text-white">{risk.level}%</span>
                     <p className={`text-[10px] font-medium ${risk.trend === 'rising' ? 'text-red-500' : 'text-gray-400'}`}>
                       {risk.trend === 'rising' ? `↗ ${t.rising}` : `→ ${t.stable}`}
                     </p>
                  </div>
               </div>
            ))}
          </div>
        </div>
      </div>

      {/* Crops Grid */}
      <div>
        <div className="flex justify-between items-center mb-4 px-1">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">{t.activeCrops}</h2>
          <button className="text-green-600 dark:text-green-400 text-xs font-bold hover:underline">{t.viewAll}</button>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          <button 
            onClick={() => setView(AppView.PLANNER)}
            className="aspect-[4/5] rounded-3xl border-2 border-dashed border-gray-200 dark:border-gray-700 flex flex-col items-center justify-center hover:bg-green-50/50 dark:hover:bg-slate-800 hover:border-green-400 transition-all group bg-white dark:bg-transparent"
          >
            <div className="w-12 h-12 rounded-full bg-green-50 dark:bg-green-900/20 flex items-center justify-center text-green-600 dark:text-green-400 mb-3 group-hover:scale-110 transition-transform">
              <Plus size={24} />
            </div>
            <span className="text-sm font-bold text-gray-600 dark:text-gray-400">{t.addCrop}</span>
          </button>

          {crops.map((crop) => (
            <button
              key={crop.id}
              onClick={() => onSelectCrop(crop)}
              className="aspect-[4/5] bg-white dark:bg-slate-800 rounded-3xl p-5 shadow-sm border border-gray-100 dark:border-gray-800 relative group overflow-hidden text-left hover:shadow-md transition-all flex flex-col"
            >
              {crop.health === 'Risk' && (
                 <div className="absolute top-4 right-4 w-2 h-2 bg-red-500 rounded-full animate-ping"></div>
              )}
              <div className="text-5xl mb-auto group-hover:scale-110 transition-transform duration-300 origin-top-left pt-2">
                {crop.image}
              </div>
              
              <div className="relative z-10 mt-auto">
                <h3 className="font-bold text-gray-900 dark:text-white text-lg leading-tight mb-1 line-clamp-1">{crop.name}</h3>
                <span className="inline-block px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-[10px] font-semibold uppercase tracking-wide">
                  {crop.stage}
                </span>
              </div>
              
              {/* Decorative gradient blob */}
              <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-gradient-to-br from-green-500/10 to-blue-500/10 rounded-full blur-xl group-hover:bg-green-500/20 transition-colors"></div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;