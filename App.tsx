import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ArchitectureViewer from './components/ArchitectureViewer';
import Settings from './components/Settings';
import Connectors from './components/Connectors';
import CreativeHub from './components/CreativeHub';
import { CLIENTS } from './constants';
import { ViewState, ThemeSettings } from './types';
import { ChevronDown, Bell, Plus } from 'lucide-react';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.DASHBOARD);
  const [selectedClient, setSelectedClient] = useState(CLIENTS[0]);
  const [isClientMenuOpen, setIsClientMenuOpen] = useState(false);
  
  // Theme State
  const [theme, setTheme] = useState<ThemeSettings>({
    primaryColor: '#3b82f6', // Default blue
    fontFamily: 'Inter, sans-serif',
    agencyLogoUrl: '',
    clientLogoUrl: '',
    subdomain: 'demo'
  });

  // Apply font family to body
  useEffect(() => {
    document.body.style.fontFamily = theme.fontFamily;
  }, [theme.fontFamily]);

  const renderContent = () => {
    switch (currentView) {
      case ViewState.DASHBOARD:
        return <Dashboard client={selectedClient} />;
      case ViewState.CREATIVE:
        return <CreativeHub />;
      case ViewState.ARCHITECTURE:
        return <ArchitectureViewer />;
      case ViewState.CONNECTORS:
        return <Connectors />;
      case ViewState.SETTINGS:
        return <Settings settings={theme} onUpdate={setTheme} />;
      default:
        return <Dashboard client={selectedClient} />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar 
        currentView={currentView} 
        onNavigate={setCurrentView} 
        primaryColor={theme.primaryColor}
      />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Navigation Bar */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 z-10">
          <div className="relative">
            <button 
              onClick={() => setIsClientMenuOpen(!isClientMenuOpen)}
              className="flex items-center space-x-2 text-slate-700 hover:text-slate-900 focus:outline-none"
            >
              {theme.clientLogoUrl ? (
                <img src={theme.clientLogoUrl} alt="Client Logo" className="w-8 h-8 rounded-full object-cover border border-slate-200" />
              ) : (
                <span className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-500 text-xs border border-slate-200">
                  {selectedClient.logo}
                </span>
              )}
              <span className="font-medium">{selectedClient.name}</span>
              <ChevronDown size={16} className="text-slate-400" />
            </button>

            {isClientMenuOpen && (
              <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-lg shadow-xl border border-slate-100 py-1 z-50">
                <div className="px-4 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Select Client
                </div>
                {CLIENTS.map(client => (
                  <button
                    key={client.id}
                    onClick={() => {
                      setSelectedClient(client);
                      setIsClientMenuOpen(false);
                      if(currentView !== ViewState.DASHBOARD) setCurrentView(ViewState.DASHBOARD);
                    }}
                    className={`w-full text-left px-4 py-3 flex items-center space-x-3 hover:bg-slate-50 ${selectedClient.id === client.id ? 'text-blue-600 bg-blue-50' : 'text-slate-700'}`}
                  >
                     <span className="w-6 h-6 rounded bg-slate-200 flex items-center justify-center font-bold text-slate-500 text-[10px]">
                        {client.logo}
                     </span>
                    <span>{client.name}</span>
                  </button>
                ))}
                <div className="border-t border-slate-100 mt-1 pt-1">
                    <button className="w-full text-left px-4 py-3 text-sm text-blue-600 hover:bg-slate-50 font-medium flex items-center">
                        <Plus size={14} className="mr-2"/> Add New Client
                    </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center space-x-4">
            {theme.subdomain && (
              <span className="hidden md:block text-xs text-slate-400 bg-slate-100 px-2 py-1 rounded">
                {theme.subdomain}.editstudio.agency
              </span>
            )}
            <button className="p-2 text-slate-400 hover:text-slate-600 relative">
              <Bell size={20} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <div 
              className="w-8 h-8 rounded-full border-2 border-white shadow-sm cursor-pointer flex items-center justify-center text-white text-xs font-bold"
              style={{ backgroundColor: theme.primaryColor }}
            >
              AD
            </div>
          </div>
        </header>

        {/* Main Content Scroll Area */}
        <main className="flex-1 overflow-y-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default App;