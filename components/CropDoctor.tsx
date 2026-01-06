import React, { useState, useRef } from 'react';
import { analyzePlantDisease } from '../services/geminiService';
import { DiseaseAnalysis } from '../types';
import { Camera, Upload, AlertTriangle, CheckCircle, Droplet, ShieldCheck, Loader2, X, Eye, ScanSearch, Sprout } from 'lucide-react';

const CropDoctor: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<DiseaseAnalysis | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        const base64Content = base64String.split(',')[1];
        setImage(base64String); 
        analyzeImage(base64Content);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeImage = async (base64Content: string) => {
    setAnalyzing(true);
    setResult(null);
    try {
      const analysis = await analyzePlantDisease(base64Content);
      setResult(analysis);
    } catch (error) {
      alert("Analysis failed. Please try again.");
    } finally {
      setAnalyzing(false);
    }
  };

  const reset = () => {
    setImage(null);
    setResult(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="pb-28 md:pb-8 pt-8 px-5 animate-slide-up min-h-full bg-white dark:bg-slate-900 md:bg-transparent">
      
      {!image && (
        <div className="flex flex-col h-full justify-center items-center text-center space-y-8 mt-10 md:mt-20">
          <div className="relative">
             <div className="absolute inset-0 bg-green-500 blur-[60px] opacity-20 rounded-full"></div>
             <div className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] shadow-xl relative">
                <Sprout size={64} className="text-green-500" />
             </div>
          </div>
          
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Crop Doctor</h1>
            <p className="text-gray-500 dark:text-gray-400 max-w-xs mx-auto leading-relaxed">
              Instant disease diagnosis using AI vision. <br/> Just snap a photo.
            </p>
          </div>

          <button 
             onClick={() => fileInputRef.current?.click()}
             className="w-full max-w-xs bg-gray-900 dark:bg-white dark:text-black text-white rounded-2xl py-5 px-6 font-bold shadow-xl shadow-gray-200 dark:shadow-none active:scale-95 transition-transform flex items-center justify-center gap-3"
           >
             <Camera size={20} />
             <span>Scan Plant</span>
           </button>
           <input type="file" accept="image/*" capture="environment" ref={fileInputRef} className="hidden" onChange={handleFileChange} />
        </div>
      )}

      {image && (
        <div className="animate-fade-in space-y-6 md:space-y-0 md:grid md:grid-cols-2 md:gap-8 h-full">
          <div className="space-y-4">
            <div className="flex justify-between items-center mb-2 md:mb-0">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Analysis Result</h2>
              <button onClick={reset} className="p-2 bg-gray-100 dark:bg-slate-800 rounded-full hover:bg-gray-200 text-gray-600 dark:text-gray-300 transition-colors md:hidden"><X size={20}/></button>
            </div>

            <div className="relative rounded-3xl overflow-hidden shadow-lg aspect-video md:aspect-square bg-black group max-h-[50vh] md:max-h-none">
              <img src={image} alt="Crop" className="w-full h-full object-cover opacity-90" />
              
              {analyzing && (
                <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-white backdrop-blur-sm z-10">
                  <div className="relative">
                    <div className="absolute inset-0 bg-green-500 rounded-full blur-xl opacity-50 animate-pulse"></div>
                    <ScanSearch className="w-12 h-12 relative z-10 text-white" />
                  </div>
                  <p className="font-bold mt-4 animate-pulse tracking-wide">Scanning...</p>
                </div>
              )}
              <button onClick={reset} className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-black/70 rounded-full text-white backdrop-blur-md hidden md:block transition-colors"><X size={20}/></button>
            </div>
          </div>

          <div className="md:h-full md:overflow-y-auto md:pr-2">
            {result && (
              <div className="animate-slide-up space-y-6">
                <div className={`p-6 rounded-3xl border-2 ${result.diseaseName.toLowerCase().includes('healthy') ? 'bg-green-50 border-green-100 dark:bg-green-900/10 dark:border-green-900/30' : 'bg-red-50 border-red-100 dark:bg-red-900/10 dark:border-red-900/30'}`}>
                  <div className="flex items-center gap-4 mb-4">
                     <div className={`p-3 rounded-2xl ${result.diseaseName.toLowerCase().includes('healthy') ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                        {result.diseaseName.toLowerCase().includes('healthy') ? <CheckCircle size={24} /> : <AlertTriangle size={24} />}
                     </div>
                     <div>
                       <h3 className="text-xl font-bold text-gray-900 dark:text-white leading-none mb-1">{result.diseaseName}</h3>
                       <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{result.confidence}% Confidence</span>
                     </div>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-sm">{result.description}</p>
                </div>

                <div className="space-y-4">
                   <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-700">
                      <h4 className="flex items-center text-blue-600 font-bold mb-3 text-sm uppercase tracking-wide">
                        <Droplet className="w-4 h-4 mr-2" /> Recommended Dosage
                      </h4>
                      <p className="text-gray-900 dark:text-white font-medium">{result.dosage}</p>
                   </div>

                   <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-700">
                      <h4 className="flex items-center text-gray-900 dark:text-white font-bold mb-4 text-sm uppercase tracking-wide">
                        Treatment Plan
                      </h4>
                      <ul className="space-y-4">
                        {result.treatments.map((step, i) => (
                          <li key={i} className="flex gap-4 text-gray-600 dark:text-gray-300 text-sm">
                            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-gray-100 dark:bg-slate-700 text-gray-500 dark:text-gray-400 flex items-center justify-center text-xs font-bold">{i + 1}</span>
                            <span className="leading-relaxed">{step}</span>
                          </li>
                        ))}
                      </ul>
                   </div>
                </div>
              </div>
            )}
            {!result && !analyzing && (
              <div className="hidden md:flex items-center justify-center h-full text-gray-400 text-sm bg-gray-50 dark:bg-slate-800/50 rounded-3xl border border-dashed border-gray-200 dark:border-gray-700">
                <p>Scan result will appear here</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CropDoctor;