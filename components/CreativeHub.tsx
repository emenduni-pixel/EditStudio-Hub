import React, { useState, useMemo } from 'react';
import { Creative } from '../types';
import { analyzeCreativePerformance } from '../services/geminiService';
import { 
  Play, Pause, AlertTriangle, Zap, Search, Filter, 
  TrendingUp, TrendingDown, Eye, Loader2, BrainCircuit, Sparkles
} from 'lucide-react';

// Mock Creative Data
const MOCK_CREATIVES: Creative[] = [
  { id: '1', name: 'UGC_Hook_A_v3', platform: 'TikTok', format: 'Video', thumbnailUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&q=80', status: 'ACTIVE', spend: 1250, revenue: 4500, roas: 3.6, ctr: 2.1 },
  { id: '2', name: 'Static_Lifestyle_Blue', platform: 'Meta', format: 'Image', thumbnailUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80', status: 'ACTIVE', spend: 800, revenue: 600, roas: 0.75, ctr: 0.8 },
  { id: '3', name: 'Carousel_Collection_Q1', platform: 'Meta', format: 'Carousel', thumbnailUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80', status: 'ACTIVE', spend: 3200, revenue: 7000, roas: 2.18, ctr: 1.4 },
  { id: '4', name: 'Reels_Founder_Story', platform: 'Meta', format: 'Video', thumbnailUrl: 'https://images.unsplash.com/photo-1531297461136-82lw85023961?w=400&q=80', status: 'PAUSED', spend: 150, revenue: 0, roas: 0, ctr: 0.3 },
  { id: '5', name: 'TikTok_Trend_Remix', platform: 'TikTok', format: 'Video', thumbnailUrl: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=400&q=80', status: 'ACTIVE', spend: 500, revenue: 1600, roas: 3.2, ctr: 2.5 },
  { id: '6', name: 'Promo_Discount_Flash', platform: 'Google', format: 'Image', thumbnailUrl: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=400&q=80', status: 'ACTIVE', spend: 2000, revenue: 1800, roas: 0.9, ctr: 0.5 },
];

const CreativeHub: React.FC = () => {
  const [creatives, setCreatives] = useState<Creative[]>(MOCK_CREATIVES);
  const [autoOptimize, setAutoOptimize] = useState(false);
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);
  const [aiInsights, setAiInsights] = useState<Record<string, string>>({});

  // Thresholds for "Bad" Performance
  const ROAS_THRESHOLD = 1.0;
  
  // Handle Auto-Disable Toggle
  const toggleAutoOptimize = () => {
    const newState = !autoOptimize;
    setAutoOptimize(newState);
    
    if (newState) {
      // Simulate API call to pause ads
      setCreatives(prev => prev.map(c => {
        if (c.status === 'ACTIVE' && c.roas < ROAS_THRESHOLD && c.spend > 100) {
          return { ...c, status: 'AUTO_PAUSED' };
        }
        return c;
      }));
    } else {
      // Restore (optional logic, usually manual restore is safer)
    }
  };

  const handleAnalyze = async (creative: Creative) => {
    setAnalyzingId(creative.id);
    const result = await analyzeCreativePerformance(creative);
    setAiInsights(prev => ({ ...prev, [creative.id]: result }));
    setAnalyzingId(null);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-fade-in">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center">
            Creative Studio <span className="ml-3 px-2 py-0.5 bg-indigo-100 text-indigo-700 text-xs rounded-full font-semibold">Beta</span>
          </h1>
          <p className="text-slate-500 mt-1">Manage assets, visualize performance, and automate optimization.</p>
        </div>

        <div className="flex items-center space-x-4 bg-slate-50 p-2 rounded-xl border border-slate-200">
           <div className="text-right mr-2 hidden md:block">
              <p className="text-xs font-semibold text-slate-700">AI Auto-Pilot Protection</p>
              <p className="text-[10px] text-slate-400">Auto-pause if ROAS &lt; 1.0</p>
           </div>
           <button 
             onClick={toggleAutoOptimize}
             className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
               autoOptimize ? 'bg-indigo-600' : 'bg-slate-200'
             }`}
           >
             <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition duration-200 ease-in-out ${
               autoOptimize ? 'translate-x-6' : 'translate-x-1'
             }`} />
           </button>
        </div>
      </div>

      {/* Grid of Creatives */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {creatives.map((creative) => (
          <div key={creative.id} className={`group bg-white rounded-xl border transition-all duration-300 overflow-hidden hover:shadow-lg ${
            creative.status === 'AUTO_PAUSED' ? 'border-red-200 bg-red-50/30' : 'border-slate-200'
          }`}>
            
            {/* Thumbnail Header */}
            <div className="relative h-48 w-full overflow-hidden bg-slate-100">
              <img src={creative.thumbnailUrl} alt={creative.name} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
              
              <div className="absolute top-3 left-3 flex space-x-2">
                 <span className={`px-2 py-1 text-[10px] font-bold uppercase tracking-wide rounded-md backdrop-blur-md text-white ${
                    creative.platform === 'Meta' ? 'bg-blue-600/90' : 
                    creative.platform === 'TikTok' ? 'bg-black/80' : 'bg-green-600/90'
                 }`}>
                   {creative.platform}
                 </span>
                 <span className="px-2 py-1 text-[10px] font-bold uppercase tracking-wide rounded-md bg-white/90 backdrop-blur-md text-slate-700">
                   {creative.format}
                 </span>
              </div>

              <div className="absolute top-3 right-3">
                 {creative.status === 'ACTIVE' && (
                   <span className="px-2 py-1 text-[10px] font-bold bg-green-500 text-white rounded-md shadow-sm flex items-center">
                     <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse mr-1.5"></div> ACTIVE
                   </span>
                 )}
                 {creative.status === 'PAUSED' && (
                   <span className="px-2 py-1 text-[10px] font-bold bg-slate-500 text-white rounded-md shadow-sm">PAUSED</span>
                 )}
                 {creative.status === 'AUTO_PAUSED' && (
                   <span className="px-2 py-1 text-[10px] font-bold bg-red-500 text-white rounded-md shadow-sm flex items-center">
                     <AlertTriangle size={10} className="mr-1" /> AUTO-KILLED
                   </span>
                 )}
              </div>
            </div>

            {/* Metrics Body */}
            <div className="p-5">
              <div className="flex justify-between items-start mb-4">
                 <h3 className="font-semibold text-slate-800 text-sm truncate pr-2" title={creative.name}>{creative.name}</h3>
                 <button className="text-slate-400 hover:text-blue-600">
                    <Eye size={16} />
                 </button>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                 <div className="p-3 bg-slate-50 rounded-lg">
                    <p className="text-xs text-slate-500 mb-1">ROAS</p>
                    <p className={`text-lg font-bold ${
                       creative.roas >= 2.0 ? 'text-green-600' : 
                       creative.roas < 1.0 ? 'text-red-600' : 'text-slate-700'
                    }`}>
                       {creative.roas.toFixed(2)}x
                    </p>
                 </div>
                 <div className="p-3 bg-slate-50 rounded-lg">
                    <p className="text-xs text-slate-500 mb-1">CTR</p>
                    <div className="flex items-center">
                       <p className="text-lg font-bold text-slate-700">{creative.ctr}%</p>
                       {creative.ctr > 1.5 ? 
                          <TrendingUp size={14} className="text-green-500 ml-2"/> : 
                          <TrendingDown size={14} className="text-red-400 ml-2"/>
                       }
                    </div>
                 </div>
              </div>

              <div className="flex justify-between text-xs text-slate-500 border-t border-slate-100 pt-3 mb-4">
                 <span>Spend: <span className="font-medium text-slate-700">${creative.spend}</span></span>
                 <span>Rev: <span className="font-medium text-slate-700">${creative.revenue}</span></span>
              </div>

              {/* AI Analysis Section */}
              {aiInsights[creative.id] ? (
                <div className="bg-indigo-50 p-3 rounded-lg border border-indigo-100 mb-3 animate-fade-in">
                   <div className="flex items-start">
                      <BrainCircuit size={14} className="text-indigo-600 mt-0.5 mr-2 shrink-0"/>
                      <p className="text-xs text-indigo-800 italic leading-snug">"{aiInsights[creative.id]}"</p>
                   </div>
                </div>
              ) : null}

              <button 
                onClick={() => handleAnalyze(creative)}
                disabled={!!analyzingId || !!aiInsights[creative.id]}
                className="w-full py-2 bg-white border border-indigo-200 text-indigo-600 hover:bg-indigo-50 hover:border-indigo-300 rounded-lg text-xs font-semibold transition-all flex items-center justify-center"
              >
                {analyzingId === creative.id ? (
                  <Loader2 size={14} className="animate-spin mr-2" />
                ) : (
                  <Sparkles size={14} className="mr-2" />
                )}
                {aiInsights[creative.id] ? 'Analysis Complete' : 'Analyze Performance'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CreativeHub;