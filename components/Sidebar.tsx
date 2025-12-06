import React from 'react';
import { LayoutDashboard, Database, Server, Settings, Activity, Sparkles, Image } from 'lucide-react';
import { ViewState } from '../types';

interface SidebarProps {
  currentView: ViewState;
  onNavigate: (view: ViewState) => void;
  primaryColor: string;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, onNavigate, primaryColor }) => {
  const navItems = [
    { id: ViewState.DASHBOARD, icon: LayoutDashboard, label: 'Dashboard' },
    { id: ViewState.CREATIVE, icon: Image, label: 'Creative Studio' },
    { id: ViewState.CONNECTORS, icon: Database, label: 'Data Sources' },
    { id: ViewState.ARCHITECTURE, icon: Server, label: 'System Architecture' },
    { id: ViewState.SETTINGS, icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="w-64 bg-slate-900 text-slate-300 flex flex-col h-full border-r border-slate-800">
      <div className="p-6 flex items-center space-x-3">
        <div 
          className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold"
          style={{ backgroundColor: primaryColor }}
        >
          E
        </div>
        <span className="text-white font-semibold text-lg tracking-tight">EditStudio Hub</span>
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4">
        {navItems.map((item) => {
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              style={isActive ? { backgroundColor: primaryColor } : {}}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors duration-200 ${
                isActive 
                  ? 'text-white shadow-lg shadow-black/20' 
                  : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              <item.icon size={20} />
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <div className="bg-slate-800/50 rounded-xl p-4 flex items-center space-x-3">
            <Activity className="text-green-400" size={16} />
            <div className="text-xs">
                <p className="text-slate-400">Pipeline Status</p>
                <p className="text-green-400 font-semibold">Operational</p>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;