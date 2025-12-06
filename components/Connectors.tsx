import React from 'react';
import { Plus, Check, Mail, ShoppingBag, Megaphone, Link as LinkIcon } from 'lucide-react';

const Connectors: React.FC = () => {
  const categories = [
    {
      title: 'E-Commerce',
      icon: ShoppingBag,
      sources: ['Shopify', 'WooCommerce', 'Magento']
    },
    {
      title: 'Advertising',
      icon: Megaphone,
      sources: ['Meta Ads', 'TikTok Ads', 'Google Ads', 'Pinterest Ads']
    },
    {
      title: 'Email & CRM',
      icon: Mail,
      sources: ['Klaviyo', 'Omnisend', 'Mailchimp', 'ActiveCampaign']
    }
  ];

  const connected = ['Shopify', 'Meta Ads', 'TikTok Ads'];

  return (
    <div className="p-8 max-w-6xl mx-auto animate-fade-in">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-900">Data Sources</h2>
        <p className="text-slate-500">Manage your data pipelines and API connections.</p>
      </div>

      <div className="space-y-8">
        {categories.map((cat) => (
          <div key={cat.title}>
            <div className="flex items-center space-x-2 mb-4">
              <div className="p-2 bg-slate-100 rounded-lg text-slate-600">
                <cat.icon size={18} />
              </div>
              <h3 className="text-lg font-semibold text-slate-800">{cat.title}</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {cat.sources.map((source) => {
                const isConnected = connected.includes(source);
                return (
                  <div 
                    key={source} 
                    className={`group relative p-5 border rounded-xl transition-all duration-200 ${
                      isConnected 
                        ? 'bg-blue-50 border-blue-200 shadow-sm' 
                        : 'bg-white border-slate-200 hover:border-blue-400 hover:shadow-md'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm ${
                        isConnected ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {source.substring(0, 2).toUpperCase()}
                      </div>
                      {isConnected ? (
                        <span className="flex items-center text-xs font-medium text-blue-700 bg-blue-100 px-2 py-1 rounded-full">
                          <Check size={10} className="mr-1" /> Active
                        </span>
                      ) : (
                        <div className="w-2 h-2 rounded-full bg-slate-300 group-hover:bg-green-400" />
                      )}
                    </div>
                    
                    <h4 className="font-medium text-slate-900 mb-1">{source}</h4>
                    <p className="text-xs text-slate-500 mb-4">
                      {isConnected ? 'Last synced 2h ago' : 'Not connected'}
                    </p>

                    <button 
                      className={`w-full py-2 px-3 rounded-lg text-xs font-medium flex items-center justify-center transition-colors ${
                        isConnected
                          ? 'bg-white border border-blue-200 text-blue-700 hover:bg-blue-50'
                          : 'bg-slate-900 text-white hover:bg-slate-800'
                      }`}
                    >
                      {isConnected ? (
                        <>Configure <LinkIcon size={12} className="ml-2" /></>
                      ) : (
                        <>Connect <Plus size={12} className="ml-2" /></>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Connectors;