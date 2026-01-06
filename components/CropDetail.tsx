import React, { useState, useEffect } from 'react';
import { ArrowLeft, TrendingUp, AlertCircle, ThermometerSun, Leaf, Camera, Upload, Loader2, X, CheckCircle, Clock, Check, Bell, Droplet, DollarSign, Edit3, ChevronDown, AlertTriangle, CloudSun, MapPin, Wind, Trash2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { AppView, Crop } from '../types';
import { checkCropHealth } from '../services/geminiService';

interface CropDetailProps {
  crop: Crop;
  onBack: () => void;
  onUpdateCrop: (crop: Crop) => void;
  onDeleteCrop: (id: string) => void;
}

const CropDetail: React.FC<CropDetailProps> = ({ crop, onBack, onUpdateCrop, onDeleteCrop }) => {
  const [isStageMenuOpen, setIsStageMenuOpen] = useState(false);
  const [dismissedReminders, setDismissedReminders] = useState<number[]>([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  // Specific weather state for this crop
  const [farmWeather, setFarmWeather] = useState<any>(null);
  const [loadingWeather, setLoadingWeather] = useState(false);

  useEffect(() => {
    // If we have coordinates, fetch specific weather for this farm
    if (crop.coordinates) {
      const fetchFarmWeather = async () => {
        setLoadingWeather(true);
        try {
          const response = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${crop.coordinates!.lat}&longitude=${crop.coordinates!.lng}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code&timezone=auto`
          );
          const data = await response.json();
          setFarmWeather(data);
        } catch (e) {
          console.error("Failed to fetch farm weather");
        } finally {
          setLoadingWeather(false);
        }
      };
      fetchFarmWeather();
    }
  }, [crop.coordinates]);

  const data = [
    { day: 'Mon', price: 20000 },
    { day: 'Tue', price: 21500 },
    { day: 'Wed', price: 22000 },
    { day: 'Thu', price: 22800 },
    { day: 'Fri', price: 23500 },
    { day: 'Sat', price: 24000 },
  ];

  const handleStageChange = (newStage: string) => {
    onUpdateCrop({ ...crop, stage: newStage });
    setIsStageMenuOpen(false);
  };

  const getSmartAlerts = (stage: string) => {
    const alerts = [];
    
    // Add weather specific alerts if we have data
    if (farmWeather) {
       const temp = farmWeather.current?.temperature_2m;
       const precip = farmWeather.current?.precipitation;
       
       if (precip > 0.5) {
         alerts.push({ id: 901, title: 'Rain at Farm', msg: `It's raining (${precip}mm) at ${crop.locationName || 'the farm'}. Pause irrigation.`, type: 'action', icon: CloudSun });
       }
       if (temp > 35) {
         alerts.push({ id: 902, title: 'High Heat', msg: `Temp is ${temp}°C. Watch for wilt.`, type: 'warning', icon: ThermometerSun });
       }
    }

    if (stage === 'Seeding') {
      alerts.push({ id: 101, title: 'Check Germination', msg: 'It has been 5 days. Check for sprouts.', type: 'action', icon: Leaf });
    } else if (stage === 'Growing') {
      alerts.push({ id: 201, title: 'Fertilizer Due', msg: 'Nitrogen top-up recommended.', type: 'action', icon: CheckCircle });
    } else if (stage === 'Harvest Stage') {
      alerts.push({ id: 301, title: 'Market Peak!', msg: 'Prices high today. Sell now?', type: 'action', icon: DollarSign });
    }
    return alerts.filter(a => !dismissedReminders.includes(a.id));
  };

  const getStrategyContent = (stage: string) => {
    if (stage === 'Seeding') {
      return {
        title: 'Focus on Roots',
        description: 'Ensure soil pH is balanced. Early root development determines final yield.',
        action: 'Test Soil pH'
      };
    } else if (stage === 'Growing') {
      return {
        title: 'Optimize Growth',
        description: 'Vegetative phase active. Monitor for pests and ensure nutrient delivery.',
        action: 'Scout Field'
      };
    } else if (stage === 'Harvest Stage') {
      return {
        title: 'Better to Wait',
        description: 'Market models predict a price surge. Waiting 4 days could increase returns by 12%.',
        action: 'Hold Harvest'
      };
    }
    return { title: 'General Care', description: 'Monitor daily.', action: 'Check' };
  };

  const alerts = getSmartAlerts(crop.stage);
  const strategy = getStrategyContent(crop.stage);

  return (
    <div className="bg-gray-50 dark:bg-slate-950 min-h-screen pb-20 relative">
      {/* Sticky Header */}
      <div className="px-4 py-4 sticky top-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md z-20 flex items-center shadow-sm border-b border-gray-100 dark:border-gray-800">
        <button 
          onClick={onBack}
          className="p-2 -ml-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full transition-colors"
        >
          <ArrowLeft size={24} />
        </button>
        <div className="ml-2">
           <h1 className="text-lg font-bold text-gray-900 dark:text-white capitalize leading-none">{crop.name}</h1>
           <div className="flex items-center gap-1 mt-0.5">
             <MapPin size={10} className="text-gray-400" />
             <span className="text-[10px] text-gray-500 dark:text-gray-400 font-medium">{crop.locationName || 'Main Farm'}</span>
           </div>
        </div>
        <div className="ml-auto flex gap-2">
           <button 
             onClick={() => setShowDeleteConfirm(true)}
             className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors"
           >
             <Trash2 size={20} />
           </button>
           <div className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-3 py-1.5 rounded-full text-xs font-bold flex items-center">
              On Track
           </div>
        </div>
      </div>

      <div className="p-5 space-y-6">
        
        {/* Farm Specific Weather Card */}
        {crop.coordinates && (
          <div className="bg-gradient-to-r from-blue-500 to-cyan-500 rounded-3xl p-5 text-white shadow-lg relative overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10 blur-2xl"></div>
             
             <div className="flex justify-between items-center relative z-10">
                <div>
                   <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded">Live at {crop.locationName?.split(',')[0]}</span>
                   {loadingWeather ? (
                     <div className="flex items-center gap-2 mt-2 h-10">
                        <Loader2 className="animate-spin opacity-70" size={16} />
                        <span className="text-xs opacity-70">Updating...</span>
                     </div>
                   ) : (
                     <div className="mt-2">
                        <div className="flex items-end gap-2">
                           <span className="text-4xl font-bold">{farmWeather?.current?.temperature_2m}°</span>
                           <span className="text-sm font-medium mb-1 opacity-90">Clear</span>
                        </div>
                     </div>
                   )}
                </div>
                <div className="text-right">
                   <CloudSun size={40} className="text-yellow-300 drop-shadow-md mb-1" />
                </div>
             </div>
             
             {!loadingWeather && farmWeather && (
               <div className="flex gap-4 mt-4 pt-3 border-t border-white/20">
                  <div className="flex items-center gap-1.5">
                     <Droplet size={14} className="opacity-70" />
                     <span className="text-xs font-bold">{farmWeather.current?.relative_humidity_2m}%</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                     <AlertCircle size={14} className="opacity-70" />
                     <span className="text-xs font-bold">{farmWeather.current?.precipitation}mm</span>
                  </div>
               </div>
             )}
          </div>
        )}

        {/* Stage Selector */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-800 relative">
             <div className="flex justify-between items-center mb-2">
                 <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Current Stage</p>
                 <button onClick={() => setIsStageMenuOpen(!isStageMenuOpen)} className="text-blue-600 dark:text-blue-400 text-xs font-bold">Change</button>
             </div>
             <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{crop.stage}</h2>
             
             {/* Simple Progress Bar */}
             <div className="h-2 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-green-500 w-2/3 rounded-full"></div>
             </div>

             {/* Dropdown */}
             {isStageMenuOpen && (
                <div className="absolute top-16 right-4 w-48 bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-gray-100 dark:border-gray-700 z-30 animate-fade-in py-1">
                  {['Seeding', 'Growing', 'Flowering', 'Harvest Stage', 'Harvested'].map((s) => (
                    <button
                      key={s}
                      onClick={() => handleStageChange(s)}
                      className={`w-full text-left px-4 py-3 text-sm font-medium hover:bg-gray-50 dark:hover:bg-slate-700 ${crop.stage === s ? 'text-green-600' : 'text-gray-700 dark:text-gray-200'}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
             )}
        </div>

        {/* AI Strategy Card - Dark Theme Accent */}
        <div className="bg-gray-900 dark:bg-slate-800 text-white rounded-3xl p-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-green-500 rounded-full blur-[80px] opacity-20"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-3">
               <span className="text-[10px] font-bold bg-white/20 px-2 py-0.5 rounded text-white uppercase tracking-wider">AI Strategy</span>
            </div>
            
            <h3 className="text-xl font-bold mb-2">{strategy.title}</h3>
            <p className="text-gray-400 leading-relaxed mb-4 text-sm font-medium">
              {strategy.description}
            </p>

            <button className="w-full bg-white text-gray-900 font-bold py-3 rounded-xl text-sm hover:bg-gray-100 transition-colors">
              {strategy.action}
            </button>
          </div>
        </div>

        {/* Smart Actions */}
        {alerts.length > 0 && (
          <div className="space-y-3">
             <h3 className="font-bold text-gray-800 dark:text-white flex items-center gap-2 text-sm uppercase tracking-wide opacity-60">
               Action Items
             </h3>
             {alerts.map((alert) => (
               <div key={alert.id} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col gap-3">
                  <div className="flex items-start gap-3">
                     <div className={`p-2.5 rounded-xl ${alert.type === 'warning' ? 'bg-red-50 text-red-500 dark:bg-red-900/20' : 'bg-blue-50 text-blue-500 dark:bg-blue-900/20'}`}>
                        <alert.icon size={20} />
                     </div>
                     <div className="flex-1">
                        <h4 className="font-bold text-gray-900 dark:text-white text-sm">{alert.title}</h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">{alert.msg}</p>
                     </div>
                     <button onClick={() => setDismissedReminders(prev => [...prev, alert.id])} className="text-gray-300 hover:text-gray-500"><X size={16} /></button>
                  </div>
               </div>
             ))}
          </div>
        )}

        {/* Market Chart */}
        {(crop.stage === 'Harvest Stage' || crop.stage === 'Flowering') && (
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-sm border border-gray-100 dark:border-gray-800">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-gray-900 dark:text-white">Price Trend</h3>
              <span className="flex items-center text-green-600 text-sm font-bold bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded-lg">
                <TrendingUp size={14} className="mr-1" /> +12%
              </span>
            </div>
            
            <div className="h-40 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} />
                  <YAxis hide domain={['dataMin - 1000', 'dataMax + 1000']} />
                  <Tooltip 
                    contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}}
                    formatter={(value: number) => [`₹${value}`, 'Price']}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="price" 
                    stroke="#16a34a" 
                    strokeWidth={3} 
                    fillOpacity={1} 
                    fill="url(#colorPrice)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-3xl p-6 shadow-2xl border border-gray-100 dark:border-gray-800 transform transition-all scale-100">
             <div className="w-12 h-12 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center text-red-600 mb-4 mx-auto">
               <AlertTriangle size={24} />
             </div>
             <h3 className="text-xl font-bold text-center text-gray-900 dark:text-white mb-2">Delete {crop.name}?</h3>
             <p className="text-center text-gray-500 text-sm mb-6">
               Are you sure? This will remove all history and tracking data for this crop.
             </p>
             <div className="flex gap-3">
               <button 
                 onClick={() => setShowDeleteConfirm(false)}
                 className="flex-1 py-3.5 rounded-xl font-bold text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
               >
                 Cancel
               </button>
               <button 
                 onClick={() => onDeleteCrop(crop.id)}
                 className="flex-1 py-3.5 rounded-xl font-bold text-white bg-red-500 hover:bg-red-600 shadow-lg shadow-red-500/30 transition-colors"
               >
                 Yes, Delete
               </button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CropDetail;