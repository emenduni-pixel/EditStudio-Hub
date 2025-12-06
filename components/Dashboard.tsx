import React, { useState, useEffect, useMemo } from 'react';
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend 
} from 'recharts';
import { ArrowUpRight, ArrowDownRight, DollarSign, ShoppingCart, Users, Sparkles, Search, Loader2 } from 'lucide-react';
import { generateDataInsight } from '../services/geminiService';
import { Client, AggregatedData } from '../types';
import { COLORS } from '../constants';

// Mock data generator for visualization
const generateMockData = (clientId: string): AggregatedData => {
  const isLargeClient = clientId === 'c1';
  const multiplier = isLargeClient ? 10 : 1;
  
  const dailyTrend = Array.from({ length: 14 }).map((_, i) => {
    const day = new Date();
    day.setDate(day.getDate() - (13 - i));
    return {
      date: day.toISOString().split('T')[0].slice(5),
      spend: Math.floor((Math.random() * 500 + 200) * multiplier),
      revenue: Math.floor((Math.random() * 1500 + 500) * multiplier)
    };
  });

  const totalSpend = dailyTrend.reduce((acc, cur) => acc + cur.spend, 0);
  const totalRevenue = dailyTrend.reduce((acc, cur) => acc + cur.revenue, 0);

  return {
    totalSpend,
    totalRevenue,
    totalConversions: Math.floor(totalRevenue / 50),
    roas: totalRevenue / totalSpend,
    dailyTrend,
    channelBreakdown: [
      { name: 'Meta Ads', value: 45 * multiplier, fill: COLORS.charts[0] },
      { name: 'Google Ads', value: 30 * multiplier, fill: COLORS.charts[1] },
      { name: 'TikTok', value: 15 * multiplier, fill: COLORS.charts[2] },
      { name: 'Email', value: 10 * multiplier, fill: COLORS.charts[3] }
    ]
  };
};

interface DashboardProps {
  client: Client;
}

const Dashboard: React.FC<DashboardProps> = ({ client }) => {
  const [insight, setInsight] = useState<string | null>(null);
  const [loadingInsight, setLoadingInsight] = useState(false);
  const [customPrompt, setCustomPrompt] = useState('');
  
  const data = useMemo(() => generateMockData(client.id), [client.id]);

  const handleGenerateInsight = async () => {
    setLoadingInsight(true);
    const result = await generateDataInsight(data, client.name, customPrompt);
    setInsight(result);
    setLoadingInsight(false);
  };

  useEffect(() => {
    setInsight(null); // Reset insight on client switch
    setCustomPrompt(''); // Reset prompt
  }, [client]);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Performance Overview</h1>
          <p className="text-slate-500">Last 14 days • {client.name}</p>
        </div>
        <div className="flex items-center space-x-3">
            <button className="hidden md:block px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50">
                Export Report
            </button>
            
            {/* AI Assistant Input Group */}
            <div className="flex items-center bg-white border border-slate-300 rounded-lg p-1 shadow-sm focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-transparent transition-all">
                <Search size={16} className="text-slate-400 ml-2" />
                <input 
                    type="text"
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleGenerateInsight()}
                    placeholder="Ask AI (e.g. 'Why is ROAS low?')"
                    className="border-none focus:ring-0 text-sm w-48 lg:w-64 placeholder:text-slate-400 outline-none px-2"
                />
                <button 
                    onClick={handleGenerateInsight}
                    disabled={loadingInsight}
                    className="flex items-center px-3 py-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-md text-xs font-medium hover:shadow-md transition-all disabled:opacity-70 whitespace-nowrap"
                >
                    {loadingInsight ? <Loader2 className="animate-spin" size={14} /> : <Sparkles size={14} />}
                    <span className="ml-1 hidden sm:inline">{customPrompt ? 'Ask' : 'Analyze'}</span>
                </button>
            </div>
        </div>
      </div>

      {/* AI Insight Box */}
      {insight && (
        <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-6 animate-fade-in relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
              <Sparkles size={100} className="text-indigo-600" />
          </div>
          <div className="flex items-start space-x-4 relative z-10">
            <div className="p-2 bg-indigo-100 rounded-lg shrink-0">
              <Sparkles className="text-indigo-600" size={20} />
            </div>
            <div>
              <h3 className="font-semibold text-indigo-900">
                {customPrompt ? `Answer: "${customPrompt}"` : 'AI Strategic Insight'}
              </h3>
              <p className="mt-1 text-indigo-800 leading-relaxed text-sm md:text-base">{insight}</p>
            </div>
          </div>
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard 
          title="Total Revenue" 
          value={`$${data.totalRevenue.toLocaleString()}`} 
          trend="+12.5%" 
          isPositive={true}
          icon={DollarSign}
        />
        <KPICard 
          title="Total Spend" 
          value={`$${data.totalSpend.toLocaleString()}`} 
          trend="+5.2%" 
          isPositive={false} // Spend going up can be negative contextually
          icon={ShoppingCart}
        />
        <KPICard 
          title="ROAS" 
          value={`${data.roas.toFixed(2)}x`} 
          trend="+8.1%" 
          isPositive={true}
          icon={ArrowUpRight}
        />
        <KPICard 
          title="Conversions" 
          value={data.totalConversions.toLocaleString()} 
          trend="-2.4%" 
          isPositive={false}
          icon={Users}
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800 mb-6">Revenue vs Spend Trend</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.dailyTrend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} tickFormatter={(value) => `$${value}`} />
                <Tooltip 
                  contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} 
                  formatter={(value: number) => [`$${value.toLocaleString()}`, '']}
                />
                <Legend />
                <Line type="monotone" dataKey="revenue" stroke={COLORS.primary} strokeWidth={3} dot={false} activeDot={{r: 6}} name="Revenue" />
                <Line type="monotone" dataKey="spend" stroke={COLORS.secondary} strokeWidth={3} dot={false} name="Ad Spend" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800 mb-6">Channel Mix</h3>
          <div className="h-80 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.channelBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {data.channelBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => `${value}%`} />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

const KPICard = ({ title, value, trend, isPositive, icon: Icon }: any) => (
  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
    <div className="flex justify-between items-start mb-4">
      <div className="p-2 bg-slate-50 rounded-lg text-slate-600">
        <Icon size={20} />
      </div>
      <span className={`text-xs font-semibold px-2 py-1 rounded-full flex items-center ${isPositive ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
        {isPositive ? <ArrowUpRight size={12} className="mr-1"/> : <ArrowDownRight size={12} className="mr-1"/>}
        {trend}
      </span>
    </div>
    <p className="text-slate-500 text-sm">{title}</p>
    <h3 className="text-2xl font-bold text-slate-900 mt-1">{value}</h3>
  </div>
);

export default Dashboard;