import React, { useState } from 'react';
import { getCropRecommendations } from '../services/geminiService';
import { Crop, CropRecommendation, Coordinates } from '../types';
import { Loader2, Leaf, MapPin, Calendar, Ruler, Globe, LocateFixed, Database, TrendingUp, FlaskConical, ChevronDown, Check, Plus, X } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface CropPlannerProps {
  onAddCrop: (crop: Crop) => void;
}

const CropPlanner: React.FC<CropPlannerProps> = ({ onAddCrop }) => {
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState<string>('');
  const [recommendations, setRecommendations] = useState<CropRecommendation[]>([]);
  
  // State to hold resolved coordinates for the current plan
  const [resolvedCoords, setResolvedCoords] = useState<Coordinates | null>(null);

  // Manual Add State
  const [showManualModal, setShowManualModal] = useState(false);
  const [manualCropName, setManualCropName] = useState('');
  const [manualCropStage, setManualCropStage] = useState('Seeding');
  const [manualLocationName, setManualLocationName] = useState('');

  const [formData, setFormData] = useState({
    soil: 'Black Soil (Regur)',
    location: '',
    season: 'Kharif (Monsoon)',
    size: '5 Acres',
  });

  const resolveLocation = async (locName: string): Promise<Coordinates | null> => {
    try {
      // Check if input is already lat,lon
      if (locName.includes(',')) {
        const parts = locName.split(',').map(s => parseFloat(s.trim()));
        if (!isNaN(parts[0]) && !isNaN(parts[1])) {
          return { lat: parts[0], lng: parts[1] };
        }
      }

      // Use Open-Meteo Geocoding API
      const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(locName)}&count=1&limit=1`);
      const data = await response.json();
      
      if (data.results && data.results.length > 0) {
        return { lat: data.results[0].latitude, lng: data.results[0].longitude };
      }
      return null;
    } catch (e) {
      console.error("Geocoding failed", e);
      return null;
    }
  };

  const handleGetLocation = () => {
    if (navigator.geolocation) {
       setLoadingStep("GPS...");
       navigator.geolocation.getCurrentPosition(
         (position) => {
           const lat = position.coords.latitude;
           const lng = position.coords.longitude;
           const coordsString = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
           setFormData(prev => ({...prev, location: coordsString}));
           setResolvedCoords({ lat, lng });
           setLoadingStep("");
         },
         (error) => {
           alert("Could not fetch location.");
           setLoadingStep("");
         },
         { enableHighAccuracy: true, timeout: 10000 }
       );
    }
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.location) return;
    setLoading(true);
    
    setLoadingStep('Locating...');
    // Attempt to resolve coordinates first
    let coords = resolvedCoords;
    if (!coords) {
      coords = await resolveLocation(formData.location);
      setResolvedCoords(coords);
    }
    
    const steps = ['Analyzing Soil...', 'Checking Market...', 'Generating Plan...'];
    for (const step of steps) {
      setLoadingStep(step);
      await new Promise(r => setTimeout(r, 500));
    }

    try {
      const results = await getCropRecommendations(formData.soil, formData.location, formData.season, formData.size);
      setRecommendations(results);
    } catch (err) {
      alert('Analysis failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddRecommended = (rec: CropRecommendation) => {
    const newCrop: Crop = {
      id: Date.now().toString(),
      name: rec.cropName,
      stage: 'Seeding', // Default starting stage
      image: rec.emoji || '🌱',
      health: 'Good',
      locationName: formData.location,
      coordinates: resolvedCoords || undefined
    };
    onAddCrop(newCrop);
  };

  const handleManualAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if(!manualCropName) return;

    let coords = resolvedCoords;
    // If user provided a specific manual location, try to resolve it
    if (manualLocationName && manualLocationName !== formData.location) {
       coords = await resolveLocation(manualLocationName);
    } else if (!coords && formData.location) {
       // Fallback to form location if resolved
       coords = await resolveLocation(formData.location);
    }

    const newCrop: Crop = {
      id: Date.now().toString(),
      name: manualCropName,
      stage: manualCropStage,
      image: '🌱',
      health: 'Good',
      locationName: manualLocationName || formData.location || 'Main Farm',
      coordinates: coords || undefined
    };
    onAddCrop(newCrop);
    setManualCropName('');
    setManualLocationName('');
    setShowManualModal(false);
  };

  const COLORS = ['#22c55e', '#84cc16', '#eab308'];

  return (
    <div className="pb-28 pt-8 px-5 animate-slide-up relative">
      <div className="mb-6 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Leaf className="text-green-600 fill-current" />
            Crop Planner
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            AI-driven recommendations.
          </p>
        </div>
        <button 
          onClick={() => {
            // Pre-fill manual location with current form location if available
            setManualLocationName(formData.location);
            setShowManualModal(true);
          }}
          className="text-xs font-bold text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-3 py-2 rounded-lg hover:bg-green-100 transition-colors"
        >
          + Custom Crop
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-800 mb-8">
        <form onSubmit={handleAnalyze} className="space-y-5">
          {/* Location */}
          <div className="group">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5 block">Location</label>
              <div className="flex gap-2 relative">
                <div className="absolute left-3 top-3.5 text-gray-400"><MapPin size={18} /></div>
                <input
                  type="text"
                  required
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-green-500/50 transition-all dark:text-white font-medium text-sm"
                  placeholder="e.g. Pune, MH"
                  value={formData.location}
                  onChange={(e) => {
                    setFormData({ ...formData, location: e.target.value });
                    setResolvedCoords(null); // Reset coords if user types new location
                  }}
                />
                <button 
                  type="button"
                  onClick={handleGetLocation}
                  disabled={loadingStep === "GPS..."}
                  className="bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-blue-400 p-3 rounded-xl hover:bg-blue-100 transition-colors disabled:opacity-50"
                >
                  {loadingStep === "GPS..." ? <Loader2 className="animate-spin" size={20} /> : <LocateFixed size={20} />}
                </button>
              </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5 block">Size</label>
              <div className="relative">
                <div className="absolute left-3 top-3.5 text-gray-400"><Ruler size={18} /></div>
                <input
                  type="text"
                  className="w-full pl-10 pr-3 py-3 bg-gray-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-green-500/50 transition-all dark:text-white font-medium text-sm"
                  placeholder="5 Acres"
                  value={formData.size}
                  onChange={(e) => setFormData({ ...formData, size: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5 block">Season</label>
              <div className="relative">
                 <div className="absolute left-3 top-3.5 text-gray-400"><Calendar size={18} /></div>
                 <select
                  className="w-full pl-10 pr-8 py-3 bg-gray-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-green-500/50 appearance-none dark:text-white font-medium text-sm"
                  value={formData.season}
                  onChange={(e) => setFormData({ ...formData, season: e.target.value })}
                >
                  <option>Kharif</option>
                  <option>Rabi</option>
                  <option>Zaid</option>
                </select>
                <ChevronDown className="absolute right-3 top-3.5 text-gray-400 pointer-events-none" size={16} />
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5 block">Soil Type</label>
            <div className="relative">
               <div className="absolute left-3 top-3.5 text-gray-400"><Database size={18} /></div>
               <select
                className="w-full pl-10 pr-8 py-3 bg-gray-50 dark:bg-slate-800 border-none rounded-xl focus:ring-2 focus:ring-green-500/50 appearance-none dark:text-white font-medium text-sm"
                value={formData.soil}
                onChange={(e) => setFormData({ ...formData, soil: e.target.value })}
              >
                <option value="Black Soil (Regur)">Black Soil (Regur)</option>
                <option value="Alluvial">Alluvial (Loamy)</option>
                <option value="Red Soil">Red Soil</option>
                <option value="Laterite">Laterite</option>
                <option value="Sandy">Sandy</option>
                <option value="Clay">Clay</option>
              </select>
              <ChevronDown className="absolute right-3 top-3.5 text-gray-400 pointer-events-none" size={16} />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-green-600/30 transition-all flex items-center justify-center disabled:opacity-80 active:scale-[0.98]"
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <Loader2 className="animate-spin" /> 
                <span>{loadingStep}</span>
              </div>
            ) : (
              'Run Analysis'
            )}
          </button>
        </form>
      </div>

      {recommendations.length > 0 && (
        <div className="space-y-6 animate-fade-in">
           {/* Chart */}
           <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-800 h-64">
            <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Globe size={16} className="text-blue-500" />
              Suitability Score
            </h3>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={recommendations} layout="vertical" margin={{ top: 0, right: 30, left: 10, bottom: 0 }} barCategoryGap={10}>
                <XAxis type="number" domain={[0, 100]} hide />
                <YAxis type="category" dataKey="cropName" tick={{fontSize: 12, fill: '#64748b', fontWeight: 600}} width={70} axisLine={false} tickLine={false} />
                <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                <Bar dataKey="suitabilityScore" radius={[0, 6, 6, 0]} barSize={24} background={{ fill: '#f1f5f9', radius: [0,6,6,0] }}>
                  {recommendations.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Cards */}
          <div className="space-y-4">
            {recommendations.map((crop, idx) => (
              <div key={idx} className="bg-white dark:bg-slate-900 p-5 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-800">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-2">
                     <span className="text-2xl">{crop.emoji}</span>
                     <div>
                       <h3 className="text-lg font-bold text-gray-900 dark:text-white">{crop.cropName}</h3>
                       <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                         crop.suitabilityScore > 85 ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                       }`}>
                         {crop.suitabilityScore}% Match
                       </span>
                     </div>
                  </div>
                  <button 
                    onClick={() => handleAddRecommended(crop)}
                    className="p-2 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-xl hover:bg-green-100 transition-colors"
                    title="Add to My Crops"
                  >
                    <Plus size={20} />
                  </button>
                </div>
                <p className="text-gray-600 dark:text-gray-400 text-xs mb-4 leading-relaxed">{crop.reasoning}</p>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-gray-50 dark:bg-slate-800 p-3 rounded-xl border border-gray-100 dark:border-gray-700">
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">Est. Yield</p>
                    <p className="text-gray-900 dark:text-white font-bold text-xs">{crop.estimatedYield}</p>
                  </div>
                  <div className="bg-gray-50 dark:bg-slate-800 p-3 rounded-xl border border-gray-100 dark:border-gray-700">
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">Profit</p>
                    <p className="text-gray-900 dark:text-white font-bold text-xs">{crop.profitPotential}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Manual Add Modal */}
      {showManualModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-black/40 backdrop-blur-sm animate-fade-in">
           <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-3xl p-6 shadow-2xl relative">
              <button 
                onClick={() => setShowManualModal(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                <X size={20} />
              </button>
              
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">Add Custom Crop</h2>
              <p className="text-xs text-gray-500 mb-6">Manually add a crop with a specific location.</p>
              
              <form onSubmit={handleManualAdd} className="space-y-4">
                 <div>
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1.5">Crop Name</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. Sugarcane"
                      className="w-full p-3 bg-gray-50 dark:bg-slate-800 rounded-xl font-bold text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 outline-none"
                      value={manualCropName}
                      onChange={(e) => setManualCropName(e.target.value)}
                    />
                 </div>
                 
                 <div>
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1.5">Starting Stage</label>
                    <select 
                      className="w-full p-3 bg-gray-50 dark:bg-slate-800 rounded-xl font-medium text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 outline-none appearance-none"
                      value={manualCropStage}
                      onChange={(e) => setManualCropStage(e.target.value)}
                    >
                       <option>Seeding</option>
                       <option>Growing</option>
                       <option>Flowering</option>
                       <option>Harvest Stage</option>
                    </select>
                 </div>

                 <div>
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1.5">Location</label>
                    <div className="relative">
                      <div className="absolute left-3 top-3.5 text-gray-400"><MapPin size={16} /></div>
                      <input 
                        type="text" 
                        placeholder="e.g. North Field"
                        className="w-full pl-9 pr-3 py-3 bg-gray-50 dark:bg-slate-800 rounded-xl font-bold text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 outline-none text-sm"
                        value={manualLocationName}
                        onChange={(e) => setManualLocationName(e.target.value)}
                      />
                    </div>
                    <p className="text-[10px] text-gray-400 mt-1 ml-1">If different from main plan</p>
                 </div>

                 <button 
                   type="submit"
                   className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-green-600/20 active:scale-95 transition-all"
                 >
                    Add Crop
                 </button>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default CropPlanner;